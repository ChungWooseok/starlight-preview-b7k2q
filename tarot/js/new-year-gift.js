/* 2026-12-29 클로드: 우석님 승인 "타로 새해 선물" — 2026-12-31 24시(한국 시각)까지 타로를 결제·풀이권 차감 없이 엽니다. 지나면 저절로 원래대로 돌아갑니다. 사주 결과지는 해당 없음. */
(()=>{
  'use strict';
  const stop=Date.parse('2027-01-01T00:00:00+09:00');
  window.SajuNewYearGift=Object.freeze({on:()=>Date.now()<stop});
})();
