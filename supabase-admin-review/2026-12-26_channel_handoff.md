# 채널별 홍보 통계 — 2026-12-26 11:24:00 KST / 다트 제작
기준 main 80dfbf9. 손님 화면은 수정하지 않았습니다. 기존 방문 집계·결제·회원·주문 데이터는 변경하지 않습니다.
## Claude 연결 요청 (assets/site-visit.js, 해당 파일만 담당자 직접 반영)
기존 POST {id}는 계속 작동하지만 채널 미분류(신규 채널 표에는 집계 안 됨). 채널 집계는 POST {id,channel}을 같은 site-visit 함수에 보내면 됩니다. 허용 channel: youtube, instagram, tiktok, threads, danggeun, kakao, naver, direct. URLSearchParams(location.search).get('ch')를 정규화하고 허용 목록에 없으면 direct. 직접 방문은 외부/무참조 첫 진입만; 내부 탐색은 새 direct로 집계하지 말고 기존 집계만 유지. 명시적 ch가 있는 경우는 내부 탐색과 구분해서 해당 channel을 보냄. 기존 dayKey는 날짜별 일반 방문에 사용하되, 채널 방문은 별도 키(예: sajudosa_channel_recorded_v1)의 날짜 + 채널별 기록으로 분리: 이미 하루 전체 방문이 기록됐더라도 새 채널일 때는 요청. 서버가 성공적으로 recorded:true 응답한 후만 로컬 기록. 기존 ID·토큰, GPC/DNT, 봇, 관리자 제외와 referrerPolicy 유지. 원래 /assets/site-visit.js 파일의 캐시 버전도 올려주세요. tag 없는 방문은 direct, 기존 기록은 소급 불가.
## 링크
- youtube: https://사주도사.com/?ch=youtube · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=youtube
- instagram: https://사주도사.com/?ch=instagram · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=instagram
- tiktok: https://사주도사.com/?ch=tiktok · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=tiktok
- threads: https://사주도사.com/?ch=threads · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=threads
- danggeun: https://사주도사.com/?ch=danggeun · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=danggeun
- kakao: https://사주도사.com/?ch=kakao · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=kakao
- naver: https://사주도사.com/?ch=naver · 클릭 포함: https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=naver
여덟 번째는 우석 님 확인 후 추가. 클릭은 redirect 요청 수(반복 포함), 봇/미리보기 전부 제외 보장 불가, 관리자 방문 제외는 방문자에 적용되며 클릭은 일반 익명 이동 요청이라 관리자 구분 불가. 직접 방문에는 클릭 수 해당 없음. 영상 조회수 준비 중. 7개 HEAD 요청에서 302와 올바른 목적지 확인. 실제 집계 증가·중복 제거는 DB 트랜잭션 내 검증 후 롤백하였으므로 운영 수치 오염 0건. 고객 스크립트 연동 후 실제 브라우저 전체 경로 재검증 필요.
## DB
채널별·일별 브라우저 해시, 일별 클릭 합계만 신규 수집. 기존 site_visit_days는 그대로. 채널 표는 기간 내 일별 순방문 합산. 채널 간 중복 가능. RLS 활성, anon/authenticated 접근 불가; 관리자 조회는 서버 이메일 검증. 기존 회원/개인정보·결제 관련 기능 변경 없음.

## Claude용 최소 변경 예시
기존 assets/site-visit.js의 today 정의 다음, 기존 dayKey 조기 반환문 이전에 아래 논리를 넣으세요. id 생성 및 로그인·소유자·개인정보 보호 가드는 유지합니다.
```js
const channelKeys=['youtube','instagram','tiktok','threads','danggeun','kakao','naver'];
const tag=new URLSearchParams(location.search).get('ch')?.trim().toLowerCase()||'';
let internal=false;try{internal=!!document.referrer&&new URL(document.referrer).origin===location.origin;}catch{}
const channel=channelKeys.includes(tag)?tag:internal?undefined:'direct';
const chKey=channel?'sajudosa_channel_recorded_v1_'+channel:null;
// 기존 if(localStorage.getItem(dayKey)===today&&!token)return; 대신:
if(!token&&localStorage.getItem(dayKey)===today&&(!chKey||localStorage.getItem(chKey)===today))return;
// 기존 fetch body를 JSON.stringify({id,...(channel?{channel}:{})})로 교체.
// data.recorded===true 이면 기존 dayKey 기록과 함께:
// if(chKey)localStorage.setItem(chKey,today);
```
기존 성공 핸들러의 관리자 excluded 분기 보존. 쿠키/저장 차단과 GPC/DNT, 봇 제외 계속 유지. 홈페이지 script 캐시 버전을 20261226-channel1 등으로 올리고 동일 브라우저 반복·이종 채널·모바일·무태그를 실제 확인합니다. 직접 방문만 기존 내부 이동과 구별합니다.
