// 타로 결과 끝 "내 고민 맞춤 답" (2026-12-29). 고민을 적으면 AI가 카드에 맞춰 짧게 답한다.
(()=>{
  // 서버의 AI 답변이 꺼져 있는 동안(12/29 비용 차단)은 칸을 숨긴다. 다시 켤 때 true 로 바꾼다.
  const DOSA_WORD_ON=false;
  if(!DOSA_WORD_ON)return;
  const config=window.SAJU_CONFIG,member=window.SAJU_MEMBER;
  if(!config?.apiBase||!member?.anonKey)return;
  const el=(parent,tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;parent.append(node);return node;};
  const force=(node,list)=>Object.entries(list).forEach(([k,v])=>node.style.setProperty(k,v,'important'));
  const style=el(document.head,'style');
  style.textContent='.dw-box{margin:24px auto 0;max-width:640px;padding:18px 14px;border:2px solid #FFD400;border-radius:16px;background:#2a1438;color:#fff;text-align:center;font-family:var(--sans,sans-serif);word-break:keep-all}.dw-box h3{margin:0 0 6px;font-size:28px;line-height:1.3;color:#FFD400}.dw-box p{margin:8px 0;font-size:15px;line-height:1.6;color:#fff}html body .dw-box textarea{width:100%;box-sizing:border-box;min-height:104px;margin-top:8px;padding:12px;border:1px solid #bba;border-radius:10px;background:#fff;color:#1b1430;-webkit-text-fill-color:#1b1430;font:17px/1.5 var(--sans,sans-serif)}html body .dw-box .dw-answer{margin-top:14px;padding:16px 14px;border-radius:12px;background:#fff;color:#1b1430;-webkit-text-fill-color:#1b1430;text-shadow:none;text-align:left;white-space:pre-wrap;font-size:19px;line-height:1.75}';
  // 지금 화면의 카드 풀이를 글로 모은다.
  const read=id=>(document.getElementById(id)?.textContent||'').trim();
  const context=host=>(host.id==='lum-summary'
    ?['lum-summary-positions','lum-summary-core','lum-summary-lead','lum-summary-flow'].map(read)
    :[read('name'),read('key'),read('daily-symbol'),read('daily-action')]).filter(Boolean).join('\n').slice(0,1800);
  const build=host=>{
    const box=document.createElement('div');box.className='dw-box';box.setAttribute('data-no-chunk','');
    el(box,'h3','','내 고민 맞춤 답');
    el(box,'p','','지금 고민을 적어 주세요. 뽑은 카드에 맞춰 답해 드려요.');
    const q=el(box,'textarea');q.maxLength=300;q.placeholder='예: 가게를 1년 했는데 손님이 줄었어요. 계속해야 할까요?';q.setAttribute('aria-label','지금 고민');
    const send=el(box,'button','','내 고민에 답 듣기');send.type='button';
    force(send,{display:'block',width:'100%','min-height':'54px','margin-top':'10px',border:'0','border-radius':'12px',background:'#FFD400',color:'#2a1438','-webkit-text-fill-color':'#2a1438','text-shadow':'none',font:'800 20px/1.3 var(--sans,sans-serif)',cursor:'pointer'});
    const note=el(box,'p','','AI가 쓰는 풀이예요. 적은 고민은 답을 만들기 위해 AI 회사(Anthropic, 미국)에 전달돼요. 이름·전화번호는 적지 마세요.');note.setAttribute('role','status');
    const answer=el(box,'div','dw-answer');answer.hidden=true;
    send.onclick=async()=>{
      const question=q.value.trim(),cards=context(host);
      if(question.length<5){note.textContent='고민을 5글자 이상 적어 주세요.';return;}
      if(!cards){note.textContent='카드를 먼저 뽑아 주세요.';return;}
      send.disabled=true;send.textContent='카드를 읽고 있어요…';
      try{
        const r=await fetch(config.apiBase+'/functions/v1/dosa-word',{method:'POST',headers:{apikey:member.anonKey,Authorization:'Bearer '+member.anonKey,'Content-Type':'application/json'},body:JSON.stringify({question,cards})});
        const data=await r.json().catch(()=>({}));
        if(data.crisis){answer.hidden=false;answer.textContent='많이 힘드신 것 같아요. 혼자 견디지 마시고 지금 자살예방 상담전화 109(24시간)에 꼭 이야기해 주세요. 급하면 119에 연락해 주세요.';send.textContent='내 고민에 답 듣기';send.disabled=false;return;}
        if(r.ok&&data.text){answer.hidden=false;answer.textContent=data.text;send.textContent='답을 드렸어요';q.disabled=true;answer.scrollIntoView({behavior:'smooth',block:'nearest'});return;}
        send.textContent='내 고민에 답 듣기';
        if(data.error==='person'){note.textContent='오늘은 세 번까지 들으셨어요. 내일 다시 와 주세요.';return;}
        if(data.error==='day'){note.textContent='오늘 준비한 답이 모두 나갔어요. 내일 다시 와 주세요.';return;}
        send.disabled=false;note.textContent='지금은 답을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.';
      }catch{send.textContent='내 고민에 답 듣기';send.disabled=false;note.textContent='연결이 안 됐어요. 잠시 뒤에 다시 눌러 주세요.';}
    };
    // 다른 카드를 뽑으면 칸을 비운다.
    let last=context(host);
    new MutationObserver(()=>{const now=context(host);if(now===last)return;last=now;answer.hidden=true;answer.textContent='';q.disabled=false;send.disabled=false;send.textContent='내 고민에 답 듣기';}).observe(host.querySelector(host.id==='result'?'#name':'#lum-summary-core')||box,{childList:true,characterData:true,subtree:true});
    return box;
  };
  ['result','lum-summary'].forEach(id=>{const host=document.getElementById(id);if(!host)return;host.insertBefore(build(host),host.querySelector(':scope > .rv-box'));});
})();
