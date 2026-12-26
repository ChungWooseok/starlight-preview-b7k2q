/* 2026-12-26 다트 제작 · 같은 탭에서 명시적 광고 꼬리표만 보존. 수집/전송 없음. */
(()=>{'use strict';const key='sajudosa_survey_channel_v1',channels=['youtube','instagram','tiktok','threads','danggeun','kakao','naver','facebook'];try{
 const day=new Date(Date.now()+32400000).toISOString().slice(0,10);if(day<'2026-12-26'||day>'2027-01-10'){sessionStorage.removeItem(key);return;}
 const ch=(new URLSearchParams(location.search).get('ch')||'').trim().toLowerCase();
 if(channels.includes(ch))sessionStorage.setItem(key,ch);
}catch{/* 설문은 필수가 아니므로 브라우저 저장 제한 시 이용을 막지 않습니다. */}})();
