/* 2026-12-26 다트 제작 · 10초 선택 설문. 개인정보·주문번호·계정은 보내지 않습니다. */
(()=>{'use strict';
 const START='2026-12-26',END='2027-01-10',ID='sajudosa_survey_browser_v1',DONE='sajudosa_survey_answered_v1',SKIP='sajudosa_survey_skipped_v1',CH='sajudosa_survey_channel_v1';
 const channels=['youtube','instagram','tiktok','threads','danggeun','kakao','naver','facebook'];
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 const kst=()=>new Date(Date.now()+32400000).toISOString().slice(0,10),active=()=>kst()>=START&&kst()<=END;
 const get=(k,session=false)=>{try{return (session?sessionStorage:localStorage).getItem(k)||'';}catch{return '';}};
 const put=(k,v,session=false)=>{try{(session?sessionStorage:localStorage).setItem(k,v);return (session?sessionStorage:localStorage).getItem(k)===v;}catch{return false;}};
 const excluded=()=>get('sajudosa_visit_owner_v1')==='1'||!!get('sajudosa_admin_session_v1',true)||window.SajuAdminPreview?.on===true;
 const node=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const shown=e=>e&&e.isConnected&&!e.hidden&&!e.closest('[hidden]');
 // The daily result and paid spreads each have a single existing result container.
 const mounts=[];let skippedDay='',closed=false;
 const specs=[
 {id:'mini-survey-saju',surface:'saju',parent:()=>document.getElementById('sampleNotice')?.parentElement,anchor:()=>document.getElementById('sampleNotice'),ready:()=>shown(document.getElementById('resultContent'))&&document.getElementById('paywallGate')?.hidden===true},
 {id:'mini-survey-daily',surface:'tarot_daily',parent:()=>document.getElementById('starlight-main')?document.getElementById('result'):null,ready:()=>shown(document.getElementById('reading'))&&document.getElementById('starlight-main')?.classList.contains('result-view')},
 {id:'mini-survey-money',surface:'money',parent:()=>document.getElementById('result-body')?document.getElementById('result'):null,ready:()=>shown(document.getElementById('result-body'))},
 {id:'mini-survey-spread',surface:'tarot_spread',parent:()=>document.getElementById('lum-outcome'),ready:()=>shown(document.getElementById('lum-outcome'))&&!!document.getElementById('lum-out-title')?.textContent.trim()}];
 function channel(){const value=get(CH,true);return channels.includes(value)?value:null;}
 function sync(){for(const m of mounts){const visible=m.spec.ready()&&active()&&!closed&&!excluded()&&get(SKIP,true)!==kst()&&skippedDay!==kst()&&(get(DONE)!==kst()||m.sentDay===kst());if(m.card.hidden===visible)m.card.hidden=!visible;}}
 function errorPii(t){return /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?82[\s.-]?)?(?:0?1[016789]|0[2-6][1-5]?)[\s().-]?\d{3,4}[\s.-]?\d{4}|\b\d{6}[\s-]?\d{7}\b/i.test(t);}
 function mount(spec){
   const parent=spec.parent();if(!parent)return;
   const card=node('section',undefined,'mini-survey no-print');card.id=spec.id;card.hidden=true;card.setAttribute('data-no-chunk','');card.setAttribute('aria-labelledby',spec.id+'-title');
   const heading=node('h3','10초 만족도 조사');heading.id=spec.id+'-title';
   const p=node('p','더 나은 풀이를 위해 선택해 주세요. 참여하지 않아도 이용에 불이익이 없습니다.');
   const state={};const groups=[];const known=channel();
   function group(id,question,options){const field=node('fieldset'),legend=node('legend',question),row=node('div',undefined,'ms-options');field.append(legend,row);const buttons=[];
     options.forEach(([value,label])=>{const b=node('button',label,'ms-choice');b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{state[id]=value;buttons.forEach(v=>v.setAttribute('aria-pressed',String(v===b)));status.textContent='';});row.append(b);buttons.push(b);});groups.push({id,first:buttons[0]});return field;}
   card.append(heading,p);
   card.append(group('q1','1. 이번 풀이는 어떠셨나요?',[['good','좋았어요'],['normal','보통이에요'],['bad','아쉬웠어요']]));
   if(!known)card.append(group('q2','2. 어떻게 알고 오셨나요?',[['social','유튜브·인스타·틱톡'],['search','검색·블로그·더홍보'],['friend','지인·당근 모임']]));
   card.append(group('q3',(known?'2.':'3.')+' 정식 오픈 후 유료 풀이를 이용할 생각이 있으세요?',[['yes','꼭 볼래요'],['maybe','고민해 볼게요'],['free_only','무료만 볼래요']]));
   const details=node('details'),summary=node('summary','한 줄 의견 남기기 (선택)'),label=node('label','개선하고 싶은 점 (최대 120자)'),area=node('textarea');area.id=spec.id+'-opinion';area.maxLength=120;area.rows=2;area.placeholder='예: 글자 크기를 조금 더 크게 해 주세요.';label.htmlFor=area.id;const hint=node('small','이름·연락처·생년월일 등 개인정보는 적지 말아 주세요.');details.append(summary,label,area,hint);
   const privacy=node('p','로그인 없이 참여합니다. 중복 방지를 위해 별도 무작위 브라우저 번호를 하루 단위로 해시 처리합니다. 같은 브라우저에서 한국시간 하루 1회만 저장됩니다.');
   const controls=node('div',undefined,'ms-control'),send=node('button','의견 보내기','ms-send'),skip=node('button','건너뛰기','ms-skip'),status=node('p','','ms-status');send.type=skip.type='button';status.setAttribute('role','status');status.setAttribute('aria-live','polite');controls.append(send,skip);card.append(details,privacy,controls,status);
   if(spec.anchor)spec.anchor().after(card);else parent.append(card);
   const model={spec,card,sentDay:''};mounts.push(model);
   skip.addEventListener('click',()=>{skippedDay=kst();put(SKIP,skippedDay,true);for(const m of mounts)m.card.hidden=true;});
   send.addEventListener('click',async()=>{
     if(!active()||excluded()||!spec.ready()){card.hidden=true;return;}
     if(get(DONE)===kst()){card.hidden=true;sync();return;}
     for(const g of groups)if(!state[g.id]){status.textContent='아직 고르지 않은 답을 선택해 주세요.';g.first.focus();return;}
     const opinion=area.value.trim();if(opinion.length>120||errorPii(opinion)){status.textContent='개인정보를 지우고 120자 이내로 작성해 주세요.';area.focus();return;}
     let id=get(ID);try{if(!uuid.test(id))id=crypto.randomUUID();}catch{id='';}
     if(!uuid.test(id)||!put(ID,id)){status.textContent='이 브라우저는 설문 중복 방지 저장을 허용하지 않습니다. 건너뛰셔도 됩니다.';return;}
     const body={id,surface:spec.surface,q1:state.q1,q2:known?null:state.q2,channel:known,q3:state.q3,opinion:opinion||null};
     send.disabled=true;skip.disabled=true;status.textContent='의견을 보내는 중…';
     const ctl=new AbortController();const timeout=setTimeout(()=>ctl.abort(),12000);
     try{
       const base=String(window.SAJU_CONFIG?.apiBase||'').replace(/\/$/,'');
       if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(base))throw Error('config');
       const resp=await fetch(base+'/functions/v1/customer-survey',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
       const r=await resp.json().catch(()=>null);
       if(resp.status===410){closed=true;card.hidden=true;status.textContent='설문 기간이 종료되었습니다.';return;}
       if(!resp.ok||!r?.ok||!['recorded','duplicate'].includes(r.status))throw Error('submit');
       const acceptedDay=/^\d{4}-\d{2}-\d{2}$/.test(r.day||'')?r.day:kst();put(DONE,acceptedDay);model.sentDay=acceptedDay;
       card.replaceChildren(heading,node('p',r.status==='duplicate'?'오늘은 이미 설문에 참여하셨습니다. 고맙습니다.':'소중한 의견 고맙습니다.'));
       sync();
     }catch{status.textContent='아직 저장되지 않았습니다. 다시 보내거나 건너뛰어 주세요.';send.disabled=false;skip.disabled=false;}finally{clearTimeout(timeout);}
   });
 }
 function init(){if(!active()||excluded())return;for(const spec of specs)mount(spec);if(!mounts.length)return;sync();let pending=false;const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync();});}};
 for(const id of ['resultContent','paywallGate','starlight-main','result','reading','lumina','lum-outcome']){const x=document.getElementById(id);if(x)new MutationObserver(schedule).observe(x,{attributes:true,attributeFilter:['hidden','class']});}
 addEventListener('pageshow',schedule);addEventListener('storage',schedule);setInterval(schedule,60000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
