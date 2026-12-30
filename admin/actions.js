/* 2026-12-30 클로드 · 관리자 화면: 들어온 사람 / 타로 본 사람 / 사주 본 사람 (최근 7일) */
(()=>{'use strict';
const panel=document.getElementById('action-panel');if(!panel)return;
const body=document.getElementById('action-rows'),status=document.getElementById('action-status');
const names={facebook:'페이스북',instagram:'인스타그램',threads:'스레드',youtube:'유튜브',tiktok:'틱톡',danggeun:'당근',kakao:'카카오톡',naver:'네이버',direct:'직접 방문·기타'};
async function refresh(){
 let s=null;try{s=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null');}catch{}
 if(!s?.accessToken){status.textContent='관리자 로그인이 필요합니다.';body.replaceChildren();return;}
 status.textContent='불러오는 중…';
 try{
  const r=await fetch('https://hbexmjvvfirvixpgfght.supabase.co/rest/v1/rpc/admin_action_summary_v1',{method:'POST',headers:{'Content-Type':'application/json',apikey:window.SAJU_MEMBER?.anonKey||'sb_publishable_FAo5LvqjqjwDilv4D5o2Ww_l2ma2FpG',Authorization:'Bearer '+s.accessToken},body:'{}'});
  if(!r.ok)throw new Error();
  const rows=await r.json();
  body.replaceChildren(...rows.map(x=>{const tr=document.createElement('tr');
   for(const t of [String(x.day).slice(5),names[x.channel]||x.channel,x.visitors+'명',x.tarot+'명',x.saju+'명']){const td=document.createElement('td');td.textContent=t;tr.append(td);}return tr;}));
  status.textContent=rows.length?'최근 7일 · 한국시간':'아직 기록이 없습니다.';
 }catch{status.textContent='불러오지 못했습니다. 다시 로그인하거나 잠시 뒤 눌러 주세요.';}
}
document.getElementById('action-refresh').addEventListener('click',refresh);
/* 로그인해 화면이 열리면 저절로 불러옵니다. */
const shell=document.getElementById('appShell');if(shell)new MutationObserver(()=>{if(!shell.hidden)refresh();}).observe(shell,{attributes:true,attributeFilter:['hidden']});
refresh();
})();
