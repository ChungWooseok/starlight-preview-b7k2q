/* 2026-12-26 11:24:00 KST 다트 제작 · 운영 통계 전용 */
(()=>{'use strict';
const panel=document.getElementById('channel-panel');if(!panel)return;
const el=id=>document.getElementById(id),shell=el('appShell'),body=el('channel-rows'),status=el('channel-status');
const names={"facebook":"페이스북","instagram":"인스타그램 릴스","threads":"스레드","youtube":"유튜브","tiktok":"틱톡","danggeun":"당근","kakao":"카카오톡","naver":"네이버","direct":"직접 방문·기타"};

// Platform marks are bundled locally; used for identification only (not endorsement).
const brandMarks={"facebook":{"vb":"0 0 24 24","paths":[{"d":"M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.414c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.49 0-1.956.93-1.956 1.886v2.263h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z","fill":null}]},"youtube":{"vb":"0 0 24 24","paths":[{"d":"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z","fill":null}]},"instagram":{"vb":"0 0 24 24","paths":[{"d":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077","fill":null}]},"tiktok":{"vb":"0 0 24 24","paths":[{"d":"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z","fill":null}]},"threads":{"vb":"0 0 24 24","paths":[{"d":"M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z","fill":null}]},"danggeun":{"vb":"0 0 58.47 100","paths":[{"d":"M29.235 36.896C13.09 36.896 0 49.696 0 65.856 0 88.184 29.319 100.032 29.235 100c-.08.032 29.235-11.816 29.235-34.144 0-16.148-13.09-28.96-29.235-28.96m0 40.684a11.07 11.07 0 0 1-10.848-13.238 11.072 11.072 0 0 1 15.097-8.061 11.07 11.07 0 0 1 6.829 10.231A11.07 11.07 0 0 1 29.235 77.6z","fill":"#ff6f0f"},{"d":"M35.818 0c-6.823 0-11.574 4.768-12.322 10.4-9.095-2.512-16.221 4.4-16.221 12 0 5.82 3.999 10.52 9.33 12.048 4.3 1.228 12.042.312 12.042.312-.04-1.88 1.692-3.944 4.363-5.824 7.599-5.344 13.542-7.864 14.458-15.152C48.428 6.16 42.768 0 35.818 0","fill":"#00a05b"}]},"kakao":{"vb":"0 0 24 24","paths":[{"d":"M12 18.75c-.591 0-1.1697-.0413-1.7317-.1209-.5626.3965-3.813 2.6797-4.1198 2.7225 0 0-.1258.0489-.2328-.0141s-.0876-.2282-.0876-.2282c.0322-.2198.8426-3.0183.992-3.5333-2.7452-1.36-4.5701-3.7686-4.5701-6.5135C2.25 6.8168 6.6152 3.375 12 3.375s9.75 3.4418 9.75 7.6875c0 4.2457-4.3652 7.6875-9.75 7.6875zM8.0496 9.8672h-.8777v3.3417c0 .2963-.2523.5372-.5625.5372s-.5625-.2409-.5625-.5372V9.8672h-.8777c-.3044 0-.552-.2471-.552-.5508s.2477-.5508.552-.5508h2.8804c.3044 0 .552.2471.552.5508s-.2477.5508-.552.5508zm10.9879 2.9566a.558.558 0 0 1 .108.4167.5588.5588 0 0 1-.2183.371.5572.5572 0 0 1-.3383.1135.558.558 0 0 1-.4493-.2236l-1.3192-1.7479-.1952.1952v1.2273a.5635.5635 0 0 1-.5627.5628.563.563 0 0 1-.5625-.5625V9.3281c0-.3102.2523-.5625.5625-.5625s.5625.2523.5625.5625v1.209l1.5694-1.5694c.0807-.0807.1916-.1252.312-.1252.1404 0 .2814.0606.3871.1661.0985.0984.1573.2251.1654.3566.0082.1327-.036.2542-.1241.3425l-1.2818 1.2817 1.3845 1.8344zm-8.3502-3.5023c-.095-.2699-.3829-.5475-.7503-.5557-.3663.0083-.6542.2858-.749.5551l-1.3455 3.5415c-.1708.5305-.0217.7272.1333.7988a.8568.8568 0 0 0 .3576.0776c.2346 0 .4139-.0952.4678-.2481l.2787-.7297 1.7152.0001.2785.7292c.0541.1532.2335.2484.4681.2484a.8601.8601 0 0 0 .3576-.0775c.1551-.0713.3041-.2681.1329-.7999l-1.3449-3.5398zm-1.3116 2.4433l.5618-1.5961.5618 1.5961H9.3757zm5.9056 1.3836c0 .2843-.2418.5156-.5391.5156h-1.8047c-.2973 0-.5391-.2314-.5391-.5156V9.3281c0-.3102.2576-.5625.5742-.5625s.5742.2523.5742.5625v3.3047h1.1953c.2974 0 .5392.2314.5392.5156z","fill":null}]},"naver":{"vb":"0 0 24 24","paths":[{"d":"M16.273 12.845 7.376 0H0v24h7.726V11.156L16.624 24H24V0h-7.727v12.845Z","fill":null}]}};
function brandLabel(key,label){
 const wrap=document.createElement('span');wrap.className='channel-brand-label';wrap.dataset.brand=key;
 const mark=brandMarks[key];if(mark){const badge=document.createElement('span');badge.className='channel-brand-icon';badge.setAttribute('aria-hidden','true');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',mark.vb);svg.setAttribute('focusable','false');
 mark.paths.forEach(p=>{const path=document.createElementNS(ns,'path');path.setAttribute('d',p.d);path.setAttribute('fill',p.fill||'currentColor');if(key==='kakao')path.setAttribute('fill-rule','evenodd');svg.append(path);});badge.append(svg);wrap.append(badge);}
 const text=document.createElement('span');text.textContent=label;wrap.append(text);return wrap;
}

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
  const title=document.createElement('h4');title.className='channel-brand-header';title.dataset.brand=key;title.append(brandLabel(key,key==='all'?'등록된 홍보 플랫폼 합계':names[key]));card.append(title);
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
 const note=document.createElement('p');note.className='channel-stack-heading';note.textContent='어제 전체 / 오늘 현재 · 한국시간. 홍보 플랫폼 합계는 직접 방문을 제외하고 동일 브라우저의 복수 채널 방문을 하루 한 번으로 셉니다. 플랫폼별 수치는 동일 척도, 합계는 별도 척도입니다. 영상 노출 수 및 플랫폼별 결제자 수는 연동 전 미집계입니다. 전체 사이트 결제자 수는 위 방문자 통계에서 확인하세요.';charts.append(note);
}
function draw(){
 drawStacks();
 const data=current?.rows?.filter(r=>r.period===period)||[];
 body.replaceChildren(...Object.entries(names).map(([key,label])=>{
 const r=data.find(x=>x.channel===key),tr=document.createElement('tr'),th=document.createElement('th');
 th.scope='row';th.append(brandLabel(key,label));tr.append(th);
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
 if(!res.ok||!Array.isArray(r?.rows)||![32,36].includes(r.rows.length)||!r.rows.every(x=>Object.hasOwn(names,x.channel)&&['day','week','month','year'].includes(x.period)&&Number.isSafeInteger(Number(x.visitors))&&Number(x.visitors)>=0)){clear('채널 통계를 불러오지 못했습니다. 다시 조회해 주세요.');return;}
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