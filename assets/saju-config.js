/* 사주도사 배포 설정 (2026-12-22 v4 실전 준비본)
 *
 * 배포 후 아래 apiBase 값 하나만 Supabase 프로젝트 주소로 바꾸면
 * 주문 생성 · 결제 확인 · 결과지 발급 · 메일 발송 · 관리자 화면이 실제 서버에 연결됩니다.
 *
 *   window.SAJU_CONFIG = { apiBase: 'https://<project-ref>.supabase.co' };
 *
 * apiBase 뒤에는 /functions/v1/<함수이름> 경로가 붙습니다.
 * 예) create-order, reading, send-result-email, confirm-payment, inicis-callback,
 *     admin-login, admin-orders, admin-resend, admin-refund
 *
 * 비밀 키(서비스 롤 키, OPENAI_API_KEY, RESEND_API_KEY, 이니시스 키)는
 * 이 파일이 아니라 Supabase Edge Function 환경변수(Secrets)에만 넣습니다.
 * (자세한 내용: supabase/DEPLOY.md)
 */
window.SAJU_CONFIG = Object.assign({
  apiBase: 'https://hbexmjvvfirvixpgfght.supabase.co',
  supportEmail: 'tonghapbiz@gmail.com',
  inicis: { enabled: false, stdpayJs: 'https://stdpay.inicis.com/stdjs/INIStdPay.js' }
}, window.SAJU_CONFIG || {});
