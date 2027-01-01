// 타로 결과 아래 손님 후기 (2026-12-29). 우석님이 '보이기'를 누른 후기만 화면에 나온다.
(()=>{
  const config=window.SAJU_CONFIG,member=window.SAJU_MEMBER;
  if(!config?.apiBase||!member?.anonKey)return;
  const rpc=async(name,body)=>{
    const r=await fetch(config.apiBase+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:member.anonKey,Authorization:'Bearer '+member.anonKey,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok)throw Error(String(r.status));
    const text=await r.text();return text?JSON.parse(text):null;
  };
  const el=(parent,tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;parent.append(node);return node;};
  const style=el(document.head,'style');
  style.textContent='.rv-box{margin:26px auto 8px;max-width:640px;padding:18px 14px;border:2px solid #FFD400;border-radius:16px;background:#1c1230;color:#fff;text-align:center;font-family:var(--sans,sans-serif);word-break:keep-all}.rv-box h3{margin:0 0 10px;font-size:24px;line-height:1.35;color:#FFD400}.rv-box p{margin:8px 0;font-size:15px;line-height:1.6;color:#fff}.rv-stars{display:flex;justify-content:center;gap:4px}html body .rv-box .rv-stars button{min-width:48px;min-height:48px;padding:0;border:0;background:transparent;box-shadow:none;font-size:34px;line-height:1;color:#6d6480;-webkit-text-fill-color:#6d6480;cursor:pointer}html body .rv-box .rv-stars button.on{color:#FFD400;-webkit-text-fill-color:#FFD400}html body .rv-box input,html body .rv-box textarea{width:100%;box-sizing:border-box;margin-top:8px;padding:12px;border:1px solid #bba;border-radius:10px;background:#fff;color:#1b1430;-webkit-text-fill-color:#1b1430;font:16px/1.5 var(--sans,sans-serif)}html body .rv-box textarea{min-height:96px}html body .rv-box .rv-send{width:100%;min-height:52px;margin-top:10px;border:0;border-radius:12px;background:#FFD400;color:#2a1438;-webkit-text-fill-color:#2a1438;font:800 19px/1.3 var(--sans,sans-serif);cursor:pointer}.rv-item{margin:10px 0 0;padding:12px;border-radius:12px;background:#fff;text-align:left}html body .rv-box .rv-item p{margin:4px 0 0;color:#1b1430;white-space:pre-wrap}.rv-item b{color:#b37700}';
  // 타로 화면의 버튼 꾸밈이 !important 라서 같은 힘으로 덮는다.
  style.textContent+='html body .rv-box .rv-stars button{background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:#6d6480!important;-webkit-text-fill-color:#6d6480!important;font-size:38px!important;text-shadow:none!important}html body .rv-box .rv-stars button.on{color:#FFD400!important;-webkit-text-fill-color:#FFD400!important}html body .rv-box .rv-send{background:#FFD400!important;color:#2a1438!important;-webkit-text-fill-color:#2a1438!important;border:0!important;text-shadow:none!important}';
  /* 2027-01-01 우석님: 안내 글이 까매서 이미 쓴 글처럼 보였다 — 흐린 회색으로. 휴대폰에서는 보내기 단추가 늘 보이게 아래에 붙인다. */
  style.textContent+='html body .rv-box input::placeholder,html body .rv-box textarea::placeholder{color:#a79fb8!important;-webkit-text-fill-color:#a79fb8!important;opacity:1!important;font-weight:500!important}html body dialog.rv-exit{overflow:hidden!important;border-radius:32px!important}html body dialog.rv-exit .rv-box{max-height:calc(100dvh - 24px)!important;overflow-y:auto!important}html body dialog.rv-exit .rv-box .rv-send{position:sticky!important;bottom:0!important;z-index:3!important}';
  let cache;
  const force=(node,list)=>Object.entries(list).forEach(([k,v])=>node.style.setProperty(k,v,'important'));
  const paintStar=(b,on)=>force(b,{background:'none',border:'0','box-shadow':'none',color:on?'#ffb300':'#b9aed0','-webkit-text-fill-color':on?'#ffb300':'#b9aed0','text-shadow':on?'0 2px 8px rgba(255,170,0,.55)':'none','font-size':'48px','min-width':'52px'});
  const published=()=>cache||(cache=rpc('review_public',{}).catch(()=>[]));
  const build=()=>{
    const box=document.createElement('div');box.className='rv-box';box.setAttribute('data-no-chunk','');
    const head=el(box,'h3','','풀이가 어땠나요? 후기를 남겨 주세요');force(head,{color:'#FFD400','-webkit-text-fill-color':'#FFD400','text-shadow':'none','font-size':'21px'});
    const stars=el(box,'div','rv-stars');let score=0;
    const buttons=[1,2,3,4,5].map(n=>{const b=el(stars,'button','','★');b.type='button';paintStar(b,false);b.setAttribute('aria-label','별 '+n+'개');b.onclick=()=>{score=n;buttons.forEach((x,i)=>{x.classList.toggle('on',i<n);paintStar(x,i<n);x.setAttribute('aria-pressed',String(i<n));});};return b;});
    const name=el(box,'input');name.maxLength=12;name.placeholder='닉네임 (안 적어도 돼요)';name.setAttribute('aria-label','닉네임');
    const body=el(box,'textarea');body.maxLength=500;body.placeholder='한마디 (안 적어도 돼요)';body.setAttribute('aria-label','후기 내용');
    const send=el(box,'button','rv-send','후기 남기기');send.type='button';force(send,{background:'#FFD400',color:'#2a1438','-webkit-text-fill-color':'#2a1438',border:'0','text-shadow':'none'});
    const note=el(box,'p','','확인 뒤에 닉네임과 후기가 사이트에 보일 수 있어요. 전화번호 같은 개인정보는 적지 마세요.');note.setAttribute('role','status');force(note,{color:'#fff','-webkit-text-fill-color':'#fff','text-shadow':'none','font-size':'14px','font-weight':'500'});
    /* 2027-01-01 우석님: 별을 안 누르면 멈춘 것처럼 보였다 — 빠진 칸 바로 위에 빨간 글씨로 크게 알리고 그리로 데려간다. */
    const warn=document.createElement('p');warn.setAttribute('role','alert');
    const missing=(target,text)=>{warn.textContent=text;target.before(warn);force(warn,{display:'block',margin:'10px 0 4px',padding:'10px 12px','border-radius':'12px',background:'#ffe3e3',color:'#b00020','-webkit-text-fill-color':'#b00020','text-shadow':'none','font-size':'18px','font-weight':'800'});warn.scrollIntoView({block:'center'});};
    stars.addEventListener('click',()=>warn.remove());body.addEventListener('input',()=>warn.remove());
    send.onclick=async()=>{
      warn.remove();
      if(!score){missing(stars,'별을 먼저 눌러 주세요 ★');return;}
      send.disabled=true;send.textContent='보내는 중…';
      try{await rpc('review_submit',{p_stars:score,p_name:name.value.trim(),p_body:body.value.trim()});send.textContent=box.after_send?'고맙습니다. 잘 받았어요':'고맙습니다. 눌러서 나가기';note.textContent='확인 뒤에 사이트에 보여 드려요.';name.disabled=body.disabled=true;if(box.after_send)setTimeout(box.after_send,1500);else{send.disabled=false;send.onclick=leave;}}
      catch{send.disabled=false;send.textContent='후기 남기기';missing(send,'지금은 저장이 안 됐어요. 잠시 뒤에 다시 눌러 주세요.');}
    };
    return box;
  };
  /* 2026-12-30 우석님: 풀이 중간에 두지 않고, 나갈 때 한 번만 보여 준다. 안 남기면 바로 나간다. */
  /* 2026-12-30 우석님: 나가기를 누르면 정말 나간다. 창 닫기가 막히면 네이버로 보낸다. */
  const leave=()=>{
    if(/KAKAOTALK/i.test(navigator.userAgent)){location.href='kakaotalk://inappbrowser/close';return;}
    window.close();setTimeout(()=>location.replace('https://www.naver.com/'),400);
  };
  const css=(n,text)=>{n.style.cssText=text.split(';').filter(Boolean).map(x=>x+' !important').join(';');};
  const pretty=box=>{
    const q=x=>box.querySelector(x);
    css(box,'margin:0;box-sizing:border-box;padding:18px 20px 18px;border:3px solid #e9bd4b;border-radius:32px;background:#fff;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 5px rgba(233,189,75,.55),0 24px 60px rgba(0,0,0,.55);text-align:center;font-family:Pretendard,Malgun Gothic,sans-serif;word-break:keep-all');
    /* 2026-12-30 우석님: 잘라 붙인 하트 대신 시키가 말풍선으로 묻는다. 말풍선은 위, 꼬리는 짧게 입 쪽. 시키는 뿔부터 발끝까지. */
    const head=q('h3');head.textContent='오늘 풀이 어떠셨어요?';
    const bubble=document.createElement('div'),tail=document.createElement('span'),siki=document.createElement('img');
    siki.src='/assets/siki/siki-3d-price-clean.png';siki.alt='시키';
    bubble.append(head,tail);box.prepend(bubble,siki);
    css(bubble,'position:relative;width:fit-content;max-width:100%;margin:4px auto 16px;padding:12px 20px;border:2px solid #6b4bc4;border-radius:999px;background:#f4efff');
    css(tail,'position:absolute;left:50%;bottom:-9px;width:16px;height:16px;margin-left:-8px;border-right:2px solid #6b4bc4;border-bottom:2px solid #6b4bc4;background:#f4efff;transform:rotate(45deg)');
    css(head,'margin:0;font-size:22px;font-weight:900;line-height:1.3;color:#2f1760;-webkit-text-fill-color:#2f1760;text-shadow:none;background:none');
    css(siki,'display:block;width:auto;height:min(240px,22vh);max-width:100%;margin:0 auto;border:0;border-radius:0;box-shadow:none;background:#fff;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.05)');
    const sub=document.createElement('p');sub.textContent='별만 눌러도 돼요';siki.after(sub);css(sub,'margin:6px 0 2px;font-size:16px;font-weight:600;color:#7a6a93;-webkit-text-fill-color:#7a6a93;text-shadow:none');
    css(q('.rv-stars'),'display:flex;justify-content:center;gap:2px;margin:6px 0 8px');
    box.querySelectorAll('input,textarea').forEach(n=>css(n,'display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:14px 18px;border:2px solid #e3d9f5;border-radius:20px;background:#fff;color:#1b1430;-webkit-text-fill-color:#1b1430;font:600 16px/1.5 Pretendard,Malgun Gothic,sans-serif;box-shadow:inset 0 2px 6px rgba(90,60,160,.08)'+(n.tagName==='TEXTAREA'?';min-height:72px;resize:none':'')));
    /* 2026-12-30 우석님: 얼마나 길게 쓸 수 있는지 보이게 */
    const ta=q('textarea'),count=document.createElement('p');ta.after(count);
    const tally=()=>{count.textContent=ta.value.length+' / 500자';};ta.addEventListener('input',tally);tally();
    css(count,'margin:4px 8px 0;text-align:right;font-size:14px;font-weight:700;color:#6b4bc4;-webkit-text-fill-color:#6b4bc4;text-shadow:none');
    css(q('.rv-send'),'display:block;width:100%;min-height:60px;margin:16px 0 4px;border:2px solid #d8123c;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.62) 0,rgba(255,255,255,.52) 14%,rgba(255,255,255,.2) 50%,rgba(255,255,255,0) 50.5%),linear-gradient(90deg,#ff5b4f,#ec0036);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.42),0 10px 14px -4px rgba(120,0,40,.45);color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 1px 3px rgba(60,0,20,.65);font:800 20px/1.3 Pretendard,Malgun Gothic,sans-serif;cursor:pointer');
    css(q('[role=status]'),'margin:12px 0 4px;font-size:13px;font-weight:500;line-height:1.55;color:#8a7f9c;-webkit-text-fill-color:#8a7f9c;text-shadow:none');
  };
  /* 2026-12-30 우석님: 나가기를 눌러 온 인사 화면에서도 쓸 수 있게. 이미 창을 봤으면 다시 묻지 않는다. */
  const bye=document.getElementById('bye-review');
  if(bye&&!sessionStorage.getItem('sajudosa-review-asked')){const card=build();bye.append(card);pretty(card);}
  let asked=false;
  const shown=s=>{const n=document.querySelector(s);return !!n&&n.getClientRects().length>0;};
  const LEAVE='a[href]:not([href^="#"]):not([target="_blank"]),#site-exit,#site-exit-mid,#again,#topic-change,#lum-cancel';
  addEventListener('click',event=>{
    const node=event.target.closest&&event.target.closest(LEAVE);
    /* 2027-01-02 우석님: 사주로 넘어가는 단추는 한 번에 넘어가야 한다. 후기 창이 첫 누름을 가로채지 않는다. */
    if(node&&node.matches('a[href*="#teachers"],a[href*="saju.html"],a[href*="money/"]'))return;
    if(asked||!node||node.closest('.rv-exit')||!(shown('#reading')||shown('#lum-summary')))return;
    event.preventDefault();event.stopImmediatePropagation();asked=true;try{sessionStorage.setItem('sajudosa-review-asked','1')}catch{}
    const d=document.createElement('dialog');d.className='rv-exit';
    force(d,{border:'0',padding:'0',background:'transparent',width:'min(440px,calc(100% - 24px))','max-height':'calc(100dvh - 24px)'});
    const box=build();d.append(box);
    pretty(box);
    const row=el(box,'div','');css(row,'display:flex;justify-content:space-between;gap:10px;margin-top:8px');
    const plain=(text,run)=>{const b=el(row,'button','',text);b.type='button';b.onclick=run;css(b,'min-height:40px;width:auto;margin:0;padding:6px 4px;border:0;border-radius:0;background:none;box-shadow:none;color:#5d5270;-webkit-text-fill-color:#5d5270;text-shadow:none;font:600 15px/1.3 Pretendard,Malgun Gothic,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer');return b;};
    plain('풀이 더 볼게요',()=>{asked=false;d.close();});
    plain('안 남기고 나가기',()=>{d.close();node.click();});
    box.after_send=()=>{d.close();node.click();};
    d.addEventListener('close',()=>d.remove());
    d.addEventListener('cancel',()=>{asked=false;});
    document.body.append(d);d.showModal();
  },true);
})();
