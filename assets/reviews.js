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
  let cache;
  const force=(node,list)=>Object.entries(list).forEach(([k,v])=>node.style.setProperty(k,v,'important'));
  const paintStar=(b,on)=>force(b,{background:'none',border:'0','box-shadow':'none',color:on?'#FFD400':'#6d6480','-webkit-text-fill-color':on?'#FFD400':'#6d6480','text-shadow':'none','font-size':'40px'});
  const published=()=>cache||(cache=rpc('review_public',{}).catch(()=>[]));
  const build=()=>{
    const box=document.createElement('div');box.className='rv-box';box.setAttribute('data-no-chunk','');
    el(box,'h3','','풀이가 어땠나요? 후기를 남겨 주세요');
    const stars=el(box,'div','rv-stars');let score=0;
    const buttons=[1,2,3,4,5].map(n=>{const b=el(stars,'button','','★');b.type='button';paintStar(b,false);b.setAttribute('aria-label','별 '+n+'개');b.onclick=()=>{score=n;buttons.forEach((x,i)=>{x.classList.toggle('on',i<n);paintStar(x,i<n);x.setAttribute('aria-pressed',String(i<n));});};return b;});
    const name=el(box,'input');name.maxLength=12;name.placeholder='별명 (안 적으면 손님)';name.setAttribute('aria-label','별명');
    const body=el(box,'textarea');body.maxLength=500;body.placeholder='어떤 점이 도움이 됐는지 적어 주세요';body.setAttribute('aria-label','후기 내용');
    const send=el(box,'button','rv-send','후기 남기기');send.type='button';force(send,{background:'#FFD400',color:'#2a1438','-webkit-text-fill-color':'#2a1438',border:'0','text-shadow':'none'});
    const note=el(box,'p','','확인 뒤에 별명과 후기가 사이트에 보일 수 있어요. 전화번호 같은 개인정보는 적지 마세요.');note.setAttribute('role','status');
    send.onclick=async()=>{
      if(!score){note.textContent='별을 눌러 주세요.';return;}
      if(body.value.trim().length<5){note.textContent='후기를 5글자 이상 적어 주세요.';return;}
      send.disabled=true;
      try{await rpc('review_submit',{p_stars:score,p_name:name.value.trim(),p_body:body.value.trim()});send.textContent='고맙습니다. 받았어요';note.textContent='확인 뒤에 사이트에 보여 드려요.';name.disabled=body.disabled=true;}
      catch{send.disabled=false;note.textContent='지금은 저장이 안 됐어요. 잠시 뒤에 다시 눌러 주세요.';}
    };
    published().then(rows=>{if(!rows?.length)return;el(box,'h3','','손님 후기').style.marginTop='18px';rows.forEach(x=>{const item=el(box,'div','rv-item');el(item,'b','','★'.repeat(x.stars)+' '+x.name);el(item,'p','',x.body);});});
    return box;
  };
  ['result','lum-summary'].forEach(id=>{const host=document.getElementById(id);if(host)host.append(build());});
})();
