/* 2026-12-29 우석님: 휴대폰에서 "PC 버전"이 켜져 글자가 작게 보일 때만 맨 위에 끄는 방법을 알려 준다. 정상인 폰·태블릿·컴퓨터에는 아무것도 안 한다. */
(() => {
  'use strict';
  const screenWidth = Math.min(screen.width, screen.height);
  if (!(navigator.maxTouchPoints > 0 && screenWidth < 600 && innerWidth > screenWidth * 1.6)) return;
  if (document.getElementById('pc-mode-notice')) return;
  const box = document.createElement('div');
  box.id = 'pc-mode-notice';
  box.setAttribute('role', 'status');
  box.style.cssText = 'position:relative;z-index:99999;margin:0;padding:34px 30px;background:#FFD400;color:#111;-webkit-text-fill-color:#111;text-shadow:none;text-align:center;font:900 50px/1.45 sans-serif;word-break:keep-all';
  box.innerHTML = '글자가 작게 보이시나요?<br>휴대폰의 <u>PC 버전</u>을 꺼 주세요<div style="font-size:36px;font-weight:700;margin-top:14px">크롬: 점 세 개 → 데스크톱 사이트 끄기<br>삼성 인터넷: 줄 세 개 → PC 버전 끄기</div>';
  document.body.prepend(box);
})();
