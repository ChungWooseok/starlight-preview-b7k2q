2026-12-26 다트 — 관리자 전용 Claude 시험 결과지

- 서버에서 관리자 이메일 허용 목록과 인증된 Google 계정을 재확인한다.
- 기존 결제·발급·읽기 경로를 변경하지 않는다. 실제 주문/결제/매출/메일 기록 없음.
- AI_PROVIDER=anthropic, ANTHROPIC_ENABLE=true, ANTHROPIC_MODEL 및 ANTHROPIC_API_KEY는 서버 비밀로만 사용. 값 포함 금지.
- 기존 실제 결과지와 동일한 chartForClaude / generateClaudeReport 로직을 사용하고 마지막 말씀 검증을 강화한다. 기본 7,000자, 종합 15,000자 최소 기준. 시험 후 품질 검증된 작성 규칙만 운영 유료 생성 모듈에 적용한다.
- 되돌리기: result.html, assets/admin-preview.js의 커밋 되돌리기 및 admin-reading-preview endpoint 비활성화. 기존 reading/payment 함수 변경 없음.
