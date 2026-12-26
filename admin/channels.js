/* 2026-12-26 11:24:00 KST 다트 제작 · 운영 통계 전용 */
(()=>{'use strict';
const panel=document.getElementById('channel-panel');if(!panel)return;
const el=id=>document.getElementById(id),shell=el('appShell'),body=el('channel-rows'),status=el('channel-status');
const names={youtube:'유튜브',instagram:'인스타그램 릴스',tiktok:'틱톡',threads:'스레드',danggeun:'당근',kakao:'카카오톡',naver:'네이버',direct:'직접 방문·기타'};
const kst=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null');return s?.accessToken&&(!s.expiresAt||Date.parse(s.expiresAt)>Date.now())?s:null;}catch{return null;}};
const num=n=>Number.isSafeInteger(Number(n))&&Number(n)>=0?n.toLocaleString('ko-KR'):'—';
let current=null,period='day',generation=0;
function draw(){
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