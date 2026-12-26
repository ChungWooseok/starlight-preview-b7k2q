/* 2026-12-26 11:24:00 KST 다트 제작 · 운영 통계 전용 */
(()=>{'use strict';
const panel=document.getElementById('channel-panel');if(!panel)return;
const el=id=>document.getElementById(id),shell=el('appShell'),body=el('channel-rows'),status=el('channel-status');
const names={youtube:'유튜브',instagram:'인스타그램 릴스',tiktok:'틱톡',threads:'스레드',danggeun:'당근',kakao:'카카오톡',naver:'네이버',direct:'직접 방문·기타'};
const kst=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null');return s?.accessToken&&(!s.expiresAt||Date.parse(s.expiresAt)>Date.now())?s:null;}catch{return null;}};
const num=n=>Number.isSafeInteger(Number(n))&&Number(n)>=0?n.toLocaleString('ko-KR'):'—';
let current=null,period='day',generation=0;
// 일자별 채널 스택: 단위별 수치, 미집계와 0 구분. 실제 결제의 채널 연결 전에는 null.
const charts=document.createElement('div');charts.className='channel-stack-grid';status.after(charts);
const stackSeries=[{key:'impressions',label:'노출',className:'impressions',unit:'회'},{key:'visitors',label:'방문',className:'visitors',unit:'명'},{key:'paid_customers',label:'결제',className:'paid',unit:'명'}];
function numberOrNull(v){return v===null||v===undefined||v===''?null:Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):null;}
function drawStacks(){
 charts.replaceChildren();if(!current||!Array.isArray(current.daily))return;
 const previous=new Date(Date.parse(current.anchor+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 const dates=[previous,current.anchor], keys=['all',...Object.keys(names).filter(k=>k!=='direct')], values=Object.fromEntries(keys.map(key=>[key,dates.map(day=>stackSeries.map(s=>numberOrNull(current.daily.find(r=>r.channel===key&&r.day===day)?.[s.key])))]));
 const heading=document.createElement('h3');heading.textContent='플랫폼별 홍보 성과 · 어제와 오늘';heading.className='channel-stack-heading';charts.append(heading);
 const legend=document.createElement('div');legend.className='visit-compare-legend channel-stack-heading';
 stackSeries.forEach(s=>{const l=document.createElement('span'),i=document.createElement('i');i.className=s.className;l.append(i,document.createTextNode(s.label+' 수'));legend.append(l);});charts.append(legend);
 // 합계와 개별 플랫폼은 서로 별도 척도. 개별 플랫폼 간에는 동일 척도.
 const cap=keys=>Math.max(1,...keys.flatMap(k=>values[k].map(v=>v.reduce((sum,n)=>sum+(n??0),0))));
 const allMax=cap(['all']),channelMax=cap(keys.slice(1));
 keys.forEach(key=>{
  const card=document.createElement('article');card.className='channel-stack-card'+(key==='all'?' channel-stack-total':'');
  const title=document.createElement('h4');title.textContent=key==='all'?'등록된 홍보 플랫폼 합계':names[key];card.append(title);
  const graph=document.createElement('div');graph.className='channel-stack-pair';
  values[key].forEach((numbers,i)=>{
   const group=document.createElement('div');group.className='channel-stack-day';
   const track=document.createElement('div');track.className='visit-stack-track';
   const stack=document.createElement('div');stack.className='visit-stack';track.append(stack);
   for(let j=2;j>=0;j--){const n=numbers[j];if(n===null||n===0)continue;const s=stackSeries[j],bar=document.createElement('div');bar.className='visit-stack-segment '+s.className;bar.style.height=(n/(key==='all'?allMax:channelMax)*100)+'%';bar.title=s.label+' '+n.toLocaleString('ko-KR')+s.unit;stack.append(bar);}
   if(numbers.every(n=>n===null)){const hint=document.createElement('span');hint.className='channel-stack-empty';hint.textContent='미집계';track.append(hint);}
   const date=document.createElement('h5');date.textContent=(i?'오늘':'어제')+' · '+dates[i].slice(5);
   const details=document.createElement('div');details.className='visit-stack-details';
   stackSeries.forEach((s,j)=>{const line=document.createElement('div');line.className='visit-stack-detail '+s.className;const label=document.createElement('span'),value=document.createElement('strong');label.textContent=s.label;const n=numbers[j];value.textContent=n===null?'미집계':n.toLocaleString('ko-KR')+s.unit;line.append(label,value);details.append(line);});
   group.append(track,date,details);graph.append(group);
  });
  card.append(graph);charts.append(card);
 });
 const placeholder=document.createElement('article');placeholder.className='channel-stack-card';const pending=document.createElement('h4');pending.textContent='8번째 홍보 채널';const pendingText=document.createElement('p');pendingText.textContent='채널 이름 확인 후 추가합니다.';placeholder.append(pending,pendingText);charts.append(placeholder);
 const note=document.createElement('p');note.className='channel-stack-heading';note.textContent='어제 전체 / 오늘 현재 · 한국시간. 홍보 플랫폼 합계는 직접 방문을 제외하고 동일 브라우저의 복수 채널 방문을 하루 한 번으로 셉니다. 플랫폼별 수치는 동일 척도, 합계는 별도 척도입니다. 영상 노출 수 및 플랫폼별 결제자 수는 연동 전 미집계입니다. 전체 사이트 결제자 수는 위 방문자 통계에서 확인하세요.';charts.append(note);
}
function draw(){
 drawStacks();
 const data=current?.rows?.filter(r=>r.period===period)||[];
 body.replaceChildren(...Object.entries(names).map(([key,label])=>{
 const r=data.find(x=>x.channel===key),tr=document.createElement('tr'),th=document.createElement('th');
 th.scope='row';th.textContent=label;tr.append(th);
 const c=key==='direct'?'해당 없음':r&&current.first_click?num(Number(r.clicks))+'회':'—';
 const v=r&&current.first_visit?num(Number(r.visitors))+'명':'—';
 for(const t of [c,v,'준비 중']){const td=document.createElement('td');td.textContent=t;tr.append(td);}return tr;
 }));
 if(current){const r=data[0];status.textContent=(r?.start_day||current.anchor)+' ~ '+current.anchor+' · '+(current.first_visit?'방문 수집 시작 '+current.first_visit:'방문 채널 연결·첫 기록 대기')+' · '+(current.first_click?'클릭 수집 시작 '+current.first_click:'클릭 첫 기록 대기');}
}
function clear(msg){current=null;draw();status.textContent=msg;}
async function refresh(){
 const s=session(),seq=++generation;clear('채널 통계 조회 중…');
 if(!s||shell?.hidden){clear('관리자 로그인이 필요합니다.');return;}
 try{
 let id;try{id=localStorage.getItem('sajudosa_visit_browser_v1')||undefined;}catch{}
 const res=await window.SajuApi.post('admin-channels',{anchor:kst(),...(id?{visitorId:id}:{})},{token:s.accessToken,timeout:30000});
 if(seq!==generation)return;
 if(session()?.accessToken!==s.accessToken||shell?.hidden){clear('관리자 로그인이 필요합니다.');return;}
 const r=res.data?.report;
 if(!res.ok||!Array.isArray(r?.rows)||r.rows.length!==32||!r.rows.every(x=>Object.hasOwn(names,x.channel)&&['day','week','month','year'].includes(x.period)&&Number.isSafeInteger(Number(x.visitors))&&Number(x.visitors)>=0)){clear('채널 통계를 불러오지 못했습니다. 다시 조회해 주세요.');return;}
 current=r;draw();
 }catch{if(seq===generation)clear('채널 통계를 불러오지 못했습니다. 다시 조회해 주세요.');}
}
panel.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.period;panel.querySelectorAll('[data-period]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));
el('channel-refresh').addEventListener('click',refresh);
if(shell){new MutationObserver(()=>{if(shell.hidden){++generation;clear('관리자 로그인이 필요합니다.');}else refresh();}).observe(shell,{attributes:true,attributeFilter:['hidden']});window.addEventListener('admin:data',()=>{if(!shell.hidden)refresh();});}
window.addEventListener('pagehide',()=>{++generation;clear('다시 조회해 주세요.');});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
if(!shell?.hidden)refresh();else clear('관리자 로그인이 필요합니다.');
})();