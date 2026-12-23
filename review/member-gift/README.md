# 100별빛 회원 선물 — 검토 전용
작성 2026-12-23, 기준 main 195e5fe. 이 브랜치는 운영 배포용이 아니다.
- UI 검토 ZIP: https://drive.google.com/file/d/18kuoiXmVmAerVAcd3jlyUT19sirtfw7j/view (보석함, 코인, 투입구, 소리, 별빛 축포; 실제 계정·잔액 없음)
- `welcome-gift.review.sql`: 새 private 테이블과 RPC. 확인된 카카오/구글 계정에 한 번만 100별빛 선물, 한 번만 예약/차감, 다른 기기에서도 같은 계정. 서버가 실제 세 장 결과를 저장하며 차감하는 원자적 처리가 필요하다. SQL은 검토안으로 운영에는 실행하지 말 것.
- `membership-gift.review.mjs`: Supabase Auth 공식 SDK와 서버 생성 함수 주입형 어댑터. 선택: 카카오/구글 OAuth PKCE. Google OAuth Client ID/Secret, 카카오 REST API Key/Client Secret과 Redirect URI 설정을 각각 확인해야 한다. Supabase의 카카오 로그인에서 이메일 미제공 허용 시 닉네임만 동의 요청. 공식 https://supabase.com/docs/guides/auth/social-sign-in/auth-google 및 https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao 참고.
- `membership-gift.review.test.mjs`: Node 테스트 5/5 통과. DB 및 실제 인증 미검증. 동일한 Supabase 회원 ID 기준이며, 인증된 공통 이메일이 없어 별도 계정이 생성된 경우 한 사람임을 단정하지 않는다.
- 실제 서비스 주소, 비밀값, 결제 키 없음. PG 비활성 유지. 사이트/서버 기본 가격 불일치(10,000/9,900)는 결제 전 해결.
- 3장 결과를 클라이언트에 미리 넣어두는 현재 구조는 보안 경계가 아니다. 운영 연결 전 서버 측 풀이 생성, 선택된 카드 검증, 사용자 토큰 검증, 저장 완료 후 RPC 확정, 취소/만료/재시도/다중 탭을 실제 검증. 선물은 유료 결제와 분리.
- 사용자의 100별빛 가입 선물·코인 연출 지시에 맞춘 기획. 기존 여섯 도사, 가격, 디자인, 명식, 영상, storyChapters, PG에 변경 없음. 입력 동의는 사전 체크 금지. 가입 성공과 실제 지급 성공을 확인한 뒤 축하 효과, 투입 예약 성공 뒤 '접수' 문구 제공.
