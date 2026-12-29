/* 2026-12-30 우석님: 사주도사 로고를 누르면 처음(문 열고 용이 나오는 장면)으로. "앞으로 영상 안 보기"를 고른 손님은 그대로 홈. */
document.addEventListener('click', function (e) {
  if (e.defaultPrevented || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
  var a = e.target.closest && e.target.closest('a[aria-label^="사주도사 홈"],body>header>a[href="index.html"]');
  if (!a) return;
  try { sessionStorage.removeItem('gateSeen'); } catch (_) {}
  e.preventDefault();
  var home = new URL('index.html', location.href);
  if (location.pathname === '/' || location.pathname === home.pathname) { history.replaceState(null, '', location.pathname); location.reload(); }
  else location.assign(home.href);
});
