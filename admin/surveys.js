/* 2026-12-26 다트 제작 · 익명 설문 관리자 전용, 응답문을 HTML로 해석하지 않음 */
(()=>{'use strict';
 const el=id=>document.getElementById(id),panel=el('survey-panel'),shell=el('appShell');if(!panel||!shell)return;
 const status=el('survey-status'),tables=el('survey-tables'),opinions=el('survey-opinions'),prev=el('survey-prev'),next=el('survey-next'),pageLabel=el('survey-page');
 const groups=[
 ['q1','1. 풀이 만족도',{good:'좋았어요',normal:'보통이에요',bad:'아쉬웠어요'}],
 ['q2','2. 유입 경로 (확인 채널 / 직접 응답)',{youtube:'유튜브',instagram:'인스타그램',tiktok:'틱톡',threads:'스레드',danggeun:'당근',kakao:'카카오톡',naver:'네이버',facebook:'페이스북',social:'유튜브·인스타·틱톡 (직접 응답)',search:'검색·블로그·더홍보 (직접 응답)',friend:'지인·당근 모임 (직접 응답)'}],
 ['q3','3. 정식 오픈 후 유료 이용 의향',{yes:'꼭 볼래요',maybe:'고민해 볼게요',free_only:'무료만 볼래요'}],
 ['surface','응답 결과지 구분',{saju:'사주',tarot_daily:'오늘의 운세 타로',tarot_spread:'고민 타로'}]];
 const surface=groups[3][2], node=(tag,text)=>{const z=document.createElement(tag);if(text!==undefined)z.textContent=text;return z;};
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null');return s?.accessToken&&(!s.expiresAt||Date.parse(s.expiresAt)>Date.now())?s:null;}catch{return null;}};
 const validCount=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0;
 const display=n=>Number(n).toLocaleString('ko-KR');
 let generation=0,page=0,pages=1,busy=false;
 function clear(msg){tables.replaceChildren();opinions.replaceChildren();el('survey-total').textContent='—';el('survey-opinion-count').textContent='—';prev.disabled=next.disabled=true;pageLabel.textContent='—';status.textContent=msg;}
 function render(r){
  const total=Number(r.total),opCount=Number(r.opinion_count);if(!validCount(total)||!validCount(opCount)||opCount>total||!Array.isArray(r.answers)||!Array.isArray(r.opinions)||r.opinions.length>100)throw Error('shape');
  for(const a of r.answers){const group=groups.find(g=>g[0]===a.question);if(!group||!Object.hasOwn(group[2],a.answer)||!validCount(a.count)||Number(a.count)>total)throw Error('answers');}
  for(const g of groups){const rows=r.answers.filter(x=>x.question===g[0]);if(new Set(rows.map(x=>x.answer)).size!==rows.length||rows.reduce((n,x)=>n+Number(x.count),0)!==total)throw Error('aggregate');}
  tables.replaceChildren();opinions.replaceChildren();
  el('survey-total').textContent=display(total)+'건';el('survey-opinion-count').textContent=display(opCount)+'건';
  groups.forEach(([key,title,answers])=>{
   const card=node('article'),h=node('h3',title),table=node('table'),head=node('thead'),tr=node('tr'),body=node('tbody');
   for(const t of ['응답','건수','비율']){const th=node('th',t);th.scope='col';tr.append(th);}head.append(tr);
   for(const [value,label] of Object.entries(answers)){const n=Number(r.answers.find(x=>x.question===key&&x.answer===value)?.count||0),row=node('tr'),th=node('th',label);th.scope='row';row.append(th,node('td',display(n)+'건'),node('td',total?(n/total*100).toFixed(1)+'%':'—'));body.append(row);}
   table.append(head,body);card.append(h,table);tables.append(card);
  });
  pages=Math.max(1,Math.ceil(opCount/100));if(page>=pages){page=pages-1;refresh();return;}
  if(!r.opinions.length)opinions.append(node('p','남겨진 한 줄 의견이 없습니다.'));
  for(const o of r.opinions){if(typeof o.opinion!=='string'||o.opinion.length>120||!Object.hasOwn(surface,o.surface)||!/^\d{4}-\d{2}-\d{2}$/.test(o.day)||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(o.submitted_kst)||!o.submitted_kst.startsWith(o.day+' '))throw Error('opinion');const row=node('article');row.append(node('small',o.submitted_kst+' (KST) · '+surface[o.surface]),node('p',o.opinion));opinions.append(row);}
  pageLabel.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page+1>=pages;
  status.textContent='조회 완료 · 2026-12-26 ~ 2027-01-10 (한국시간) · 전체 응답 대비 비율';
 }
 async function refresh(){
  const s=session(),seq=++generation;clear('설문 통계 조회 중…');if(!s||shell.hidden){clear('관리자 로그인이 필요합니다.');return;}busy=true;
  try{const response=await window.SajuApi.post('admin-customer-survey',{page},{token:s.accessToken,timeout:30000});
   if(seq!==generation)return;if(shell.hidden||session()?.accessToken!==s.accessToken){clear('관리자 로그인이 필요합니다.');return;}
   if(!response.ok||!response.data?.ok)throw Error('server');render(response.data.report);
  }catch{if(seq===generation)clear('설문 통계를 불러오지 못했습니다. 아직 서버 미연결일 수 있습니다.');}finally{if(seq===generation)busy=false;}
 }
 el('survey-refresh').addEventListener('click',()=>{page=0;refresh();});
 prev.addEventListener('click',()=>{if(!busy&&page>0){page--;refresh();}});
 next.addEventListener('click',()=>{if(!busy&&page+1<pages){page++;refresh();}});
 new MutationObserver(()=>{if(shell.hidden){++generation;clear('관리자 로그인이 필요합니다.');}else refresh();}).observe(shell,{attributes:true,attributeFilter:['hidden']});
 addEventListener('pagehide',()=>{++generation;clear('다시 조회해 주세요.');});
 addEventListener('pageshow',e=>{if(e.persisted&&!shell.hidden)refresh();});
 addEventListener('storage',()=>{if(!session()){++generation;clear('관리자 로그인이 필요합니다.');}});
 if(!shell.hidden)refresh();
})();
