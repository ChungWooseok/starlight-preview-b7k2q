// ============================================================
// 사주보살 판매 설정 — 값·상품 이름·설명은 이 파일 한 곳에서만 바꿉니다.
// (2026-12-12 우석님 지시: 가격 표시 → 임시 결제 → 사주보살 프로그램.
//  업체 벤치마킹 결과가 오면 아래 SB_PRODUCTS의 이름·가격·features 문구만 고치면 됩니다.)
// ============================================================

// 1) 상품 두 가지 — 화면에 나오는 순서도 여기 order 차례대로
window.SB_PRODUCTS = {
  order: ['basic', 'full'],
  basic: {
    key: 'basic',
    name: '기본 사주',
    price: 10000,
    priceText: '10,000원',
    tag: '핵심 항목',
    line: '내 사주 여덟 글자와 지금 흐름, 올해의 흐름까지 한 장으로',
    short: '여덟 글자와 올해 흐름까지',   // 값 고르기 화면의 작은 카드에 들어가는 한 줄
    features: [
      '내 사주 여덟 글자(네 기둥)와 다섯 기운의 비율',
      '지금 10년 흐름과 올해의 흐름',
      '타고난 바탕·성격 핵심 풀이',
      '고르신 고민에 맞춘 조언'
    ],
    notIncluded: [
      '재물·직업·연애·건강 항목별 긴 풀이 (종합 감정서에 있음)',
      '앞으로 3년 자세히, 생활 조언 전체',
      'PDF 결과지 저장'
    ]
  },
  full: {
    key: 'full',
    name: '종합 감정서',
    price: 30000,
    priceText: '30,000원',
    tag: '전 항목',
    line: '타고난 바탕부터 재물·직업·연애·건강·앞으로 3년까지 전 항목',
    short: '전 항목 + 앞으로 3년 + PDF',
    features: [
      '기본 사주의 모든 내용',
      '재물·돈 / 직업·일 / 연애·관계 / 건강 항목별 긴 풀이',
      '앞으로 3년 흐름과 10년 큰 흐름 자세히',
      '생활 조언과 마무리 인사',
      'PDF 결과지로 저장'
    ],
    notIncluded: []
  }
};

// 2) 켜고 끄는 스위치
window.PAID_MODE = true;        // 유료 관문을 켠다 (결제해야 사주 프로그램으로 들어감)
window.SHOW_PRICE = true;       // 화면에 가격 숫자를 보여 준다
window.SB_TESTPAY = true;       // 임시 결제 — 실제 카드 청구·카드정보 수집 없음 (PG 연동 전)
window.SB_FREE_BYPASS = false;  // 시험 기간 무료로 들어가는 길 (지금은 닫아 둠)
window.SB_DEFAULT = 'full';     // 어느 것을 먼저 골라 보여 줄지

// 3) 다른 화면이 같이 쓰는 이름표
window.SB_OPT_LABEL = {};
(window.SB_PRODUCTS.order || []).forEach(function (k) {
  window.SB_OPT_LABEL[k] = window.SB_PRODUCTS[k].name;
});
window.SB_OPT_PRICE = {};
(window.SB_PRODUCTS.order || []).forEach(function (k) {
  window.SB_OPT_PRICE[k] = window.SB_PRODUCTS[k].priceText;
});

// 옛 화면이 쓰던 class 스위치 (그대로 두면 예전 화면이 깨지지 않습니다)
document.documentElement.classList.toggle('paid-mode', !!window.PAID_MODE);
document.documentElement.classList.toggle('show-price', !!window.SHOW_PRICE);
