/* 2026-12-25 다트 제작 · 로그인한 관리자만 조회 */
(()=>{'use strict';
const el=id=>document.getElementById(id),panel=el('visit-panel');if(!panel)return;
const detail=!!el('report-anchor'), anchor=el('report-anchor'), days=el('report-days'), status=el('visit-status'), exportBtn=el('visit-xlsx'), rows=el('visit-rows');
const kst=()=>new Date(Date.now()+32400000).toISOString().slice(0,10),session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null');return s?.accessToken&&(!s.expiresAt||Date.parse(s.expiresAt)>Date.now())?s:null;}catch{return null;}};
const browserId=()=>{try{const k='sajudosa_visit_browser_v1';let id=localStorage.getItem(k);if(!id||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))){if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return undefined;id=crypto.randomUUID();localStorage.setItem(k,id);}return id;}catch{return undefined;}};
let generation=0,current=null;
const kinds=['day','lifetime','week','month','year'],labels=['일간 방문자','총 방문자','주간 방문자','월간 방문자','연간 방문자'];
const dayKey=t=>new Date(Date.parse(t)+32400000).toISOString().slice(0,10);
const nfmt=n=>new Intl.NumberFormat('ko-KR').format(n)+'명';

// 2026-12-26 13:06 KST 다트 제작 · 관리자 통계 전용
const comparison=document.createElement('div');comparison.className='visit-compare';comparison.hidden=true;status.before(comparison);
function compareDays(r,first){
 const prior=new Date(Date.parse(r.anchor+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 const series=[{key:'impressions',label:'총 노출수',short:'노출',unit:'회',color:'impressions'},{key:'visitors',label:'방문자 수',short:'방문',unit:'명',color:'visitors'},{key:'paid_customers',label:'실제 결제자 수',short:'결제',unit:'명',color:'paid'}];
 const dates=[prior,r.anchor],titles=['어제','오늘'];
 const count=(row,key,day)=>{
   if(!row||row[key]===null||row[key]===undefined||row[key]==='')return null;
   if(key==='visitors'&&(!first||day<first))return null;
   const n=Number(row[key]);return Number.isSafeInteger(n)&&n>=0?n:null;
 };
 const matrix=dates.map(day=>series.map(s=>count(r.daily.find(d=>d.day===day),s.key,day)));
 const maximum=Math.max(1,...matrix.map(values=>values.reduce((sum,n)=>sum+(n??0),0)));
 const title=document.createElement('h3');title.textContent='어제와 오늘 · 홍보 성과 비교';
 const legend=document.createElement('div');legend.className='visit-compare-legend';
 series.forEach(s=>{const key=document.createElement('span');const swatch=document.createElement('i');swatch.className=s.color;swatch.setAttribute('aria-hidden','true');key.append(swatch,document.createTextNode(s.label));legend.append(key);});
 const graph=document.createElement('div');graph.className='visit-compare-bars';
 matrix.forEach((values,i)=>{
   const group=document.createElement('div');group.className='visit-day-group';
   const track=document.createElement('div');track.className='visit-stack-track';track.setAttribute('role','img');
   track.setAttribute('aria-label',titles[i]+' '+series.map((s,j)=>s.label+' '+(values[j]===null?'미집계':values[j].toLocaleString('ko-KR')+s.unit)).join(', '));
   const stack=document.createElement('div');stack.className='visit-stack';
   // Flex lays out the stack bottom-up: paid, visitors, impressions.
   for(let j=series.length-1;j>=0;j--){
     const n=values[j];if(n===null||n===0)continue;
     const s=series[j],bar=document.createElement('div');bar.className='visit-stack-segment '+s.color;
     bar.style.height=(n/maximum*100)+'%';bar.title=s.label+' '+n.toLocaleString('ko-KR')+s.unit;
     stack.append(bar);
   }
   track.append(stack);
   const label=document.createElement('h4');label.textContent=titles[i]+' · '+dates[i].slice(5);
   const details=document.createElement('div');details.className='visit-stack-details';
   series.forEach((s,j)=>{
     const row=document.createElement('div');row.className='visit-stack-detail '+s.color;
     const name=document.createElement('span');name.textContent=s.short;
     const amount=document.createElement('strong');const n=values[j];amount.textContent=n===null?'미집계':n.toLocaleString('ko-KR')+s.unit;
     row.append(name,amount);details.append(row);
   });
   group.append(track,label,details);graph.append(group);
 });
 const summary=document.createElement('div');summary.className='visit-compare-summary';
 series.forEach((s,i)=>{
   const before=matrix[0][i],after=matrix[1][i],p=document.createElement('p');
   let change='미집계';
   if(before!==null&&after!==null){const delta=after-before;change=delta===0?'변화 없음':(delta>0?'▲ ':'▼ ')+Math.abs(delta).toLocaleString('ko-KR')+s.unit+(delta>0?' 증가':' 감소')+(before>0?' ('+Math.abs(delta/before*100).toFixed(1)+'%)':'');}
   p.textContent=s.label+': '+change;summary.append(p);
 });
 const note=document.createElement('small');note.textContent='어제 하루 전체와 오늘 현재까지 비교 · 한국시간 · 같은 높이 척도 · 노출수는 플랫폼 자료 연동 전 미집계 · 결제자는 승인된 결제의 이메일 중복 제외 기준 · 막대 높이는 지표별 수치의 합이며 순인원 합계가 아닙니다.';
 comparison.replaceChildren(title,legend,graph,summary,note);comparison.hidden=false;
}
function clear(msg){current=null;comparison.hidden=true;comparison.replaceChildren();kinds.forEach(k=>{el('visit-'+k).textContent='—';el('visit-'+k+'-range').textContent='';});if(rows)rows.replaceChildren();if(exportBtn)exportBtn.disabled=true;status.textContent=msg;}
function startFor(r,k){return k==='day'?r.anchor:k==='lifetime'?'2026-12-25':r[k+'_start'];}
function render(r){
 if(!r.totals||!Array.isArray(r.daily)||!kinds.every(k=>Number.isSafeInteger(Number(r.totals[k]))&&Number(r.totals[k])>=0))throw Error('invalid');
 const first=r.first_recorded_at?dayKey(r.first_recorded_at):null;
 const dataAvailable=!!first&&r.anchor>=first;
 current=dataAvailable?r:null;
 if(!detail)compareDays(r,first);
 kinds.forEach(k=>{const start=startFor(r,k);el('visit-'+k).textContent=dataAvailable?nfmt(Number(r.totals[k])):'—';el('visit-'+k+'-range').textContent=start===r.anchor?start:start+' ~ '+r.anchor;});
 status.textContent=dataAvailable?'첫 수집 기록: '+first+' · 관리자 방문 제외 · 그 이전 방문은 집계되지 않았습니다.':first?'선택일은 방문 기록 수집 시작 전입니다.':'아직 수집된 방문 기록이 없습니다.';
 if(rows){rows.replaceChildren(...r.daily.map(d=>{const tr=document.createElement('tr');for(const t of [d.day,first&&d.day>=first?nfmt(Number(d.visitors)):'—']){const td=document.createElement('td');td.textContent=t;tr.append(td);}return tr;}));}
 if(exportBtn)exportBtn.disabled=!dataAvailable;
}
async function refresh(){const token=session(),seq=++generation;clear('방문 기록 조회 중…');if(!token){clear('관리자 로그인이 필요합니다.');return;}
 const date=detail?anchor.value:kst(),count=detail?Number(days.value):7;
 if(!date){clear('기준일을 선택해 주세요.');return;}
 try{const visitorId=browserId();const res=await window.SajuApi.post('admin-visits',{anchor:date,days:count,...(visitorId?{visitorId}:{})},{token:token.accessToken,timeout:30000});
 if(seq!==generation)return;if(session()?.accessToken!==token.accessToken){clear('관리자 로그인 확인이 필요합니다.');return;}
 if(!res.ok||!res.data?.report){clear(res.status===401||res.status===403?'관리자 로그인 확인이 필요합니다.':'방문 통계를 불러오지 못했습니다. 다시 조회해 주세요.');return;}
 if(res.data.excluded===true){try{localStorage.setItem('sajudosa_visit_owner_v1','1');}catch{}}
 render(res.data.report);
 }catch{if(seq===generation)clear('방문 통계를 불러오지 못했습니다. 다시 조회해 주세요.');}}
 el('visit-refresh').addEventListener('click',refresh);
 if(detail){anchor.addEventListener('change',refresh);days.addEventListener('change',refresh);el('report-refresh').addEventListener('click',refresh);
 exportBtn.addEventListener('click',()=>{const r=current;if(!r||!session()||r.anchor!==anchor.value||r.daily.length!==Number(days.value))return;const first=dayKey(r.first_recorded_at);
 window.AdminExcel.download([{name:'방문자 집계',rows:[['기간','시작일','기준일','순 방문 브라우저 수'],...kinds.map((k,i)=>[labels[i],startFor(r,k),r.anchor,Number(r.totals[k])]),['첫 집계 기록',first],['참고','첫 기록 전 미집계, 총 방문자=2026-12-25부터 매일의 순 방문자 합계, 나머지 기간 내 중복 제외']]},{name:'일별 방문자',rows:[['날짜','순 방문 브라우저 수'],...r.daily.map(d=>[d.day,d.day>=first?Number(d.visitors):'미집계'])]}],'사주도사-방문자-'+r.anchor);
 });refresh();
 }else{const shell=el('appShell');if(shell){new MutationObserver(()=>{if(shell.hidden){++generation;clear('관리자 로그인이 필요합니다.');}else refresh();}).observe(shell,{attributes:true,attributeFilter:['hidden']});window.addEventListener('admin:data',()=>{if(!shell.hidden)refresh();});if(!shell.hidden)refresh();}}
 window.addEventListener('pagehide',()=>{++generation;clear('다시 조회해 주세요.');});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
})();
