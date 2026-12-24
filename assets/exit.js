/* 나가기 버튼 (2026-12-24 우석님 지시) — 모든 화면 오른쪽 위. 로그인한 손님은 로그아웃하고 나갈 수 있다. */
(() => {
  'use strict';
  const STORE = 'sajudosa-member-v1', here = document.currentScript.src;
  const page = name => new URL('../' + name, here).href;
  const loggedIn = () => { try { return !!localStorage.getItem(STORE); } catch { return false; } };
  const css = document.createElement('style');
  css.textContent = `
  html body #site-exit#site-exit{position:absolute!important;top:12px!important;right:12px!important;left:auto!important;z-index:60!important;width:auto!important;height:auto!important;min-width:0!important;min-height:36px!important;margin:0!important;padding:6px 14px!important;border:1.5px solid #ffd400!important;border-radius:999px!important;background:#221a2c!important;box-shadow:none!important;filter:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 15px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;cursor:pointer!important}
  html body .preview-note #site-exit#site-exit{top:50%!important;right:10px!important;transform:translateY(-50%)!important;min-height:0!important;padding:3px 12px!important;font-size:14px!important}
  html body #exit-dialog{box-sizing:border-box;width:min(400px,calc(100% - 32px));padding:26px 20px 18px;border:2px solid #d8b66a;border-radius:18px;background:#fffaf1;color:#1b2234;text-align:center;word-break:keep-all;font-family:"Pretendard","Malgun Gothic",sans-serif}
  html body #exit-dialog::backdrop{background:rgba(8,8,19,.82)}
  html body #exit-dialog#exit-dialog h2{margin:0 0 18px!important;font-size:23px!important;line-height:1.4!important;color:#1b2234!important;-webkit-text-fill-color:#1b2234!important;text-shadow:none!important}
  html body #exit-dialog#exit-dialog button{display:block!important;box-sizing:border-box!important;width:100%!important;min-height:54px!important;margin:0 0 10px!important;padding:10px!important;border:2px solid #cdbb90!important;border-radius:12px!important;background:#fff!important;box-shadow:none!important;filter:none!important;transform:none!important;color:#1b2234!important;-webkit-text-fill-color:#1b2234!important;font:700 18px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;cursor:pointer}
  html body #exit-dialog#exit-dialog button.main{border-color:#d4a922!important;background:#ffd400!important}
  /* 타로는 가운데 로고와 겹치지 않게 '돌아가기' 버튼 옆줄에 둔다 */
  html body:has(#starlight-main) #site-exit#site-exit{top:73px!important}
  @media print{#site-exit{display:none!important}}`;
  document.head.append(css);

  function leave(out) {
    if (out) {
      const done = () => { try { localStorage.removeItem(STORE); } catch {} location.href = page('bye.html?out=1'); };
      const wait = new Promise(r => setTimeout(r, 2500));
      if (window.SajuMember?.loggedIn()) Promise.race([window.SajuMember.logout(), wait]).then(done, done); else done();
    } else location.href = page('bye.html');
  }
  function ask() {
    const d = document.createElement('dialog'), h = document.createElement('h2');
    d.id = 'exit-dialog';
    h.textContent = '사주도사에서 나가시겠어요?';
    d.append(h);
    const add = (text, cls, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', () => { run ? run() : d.close(); }); d.append(b); };
    if (loggedIn()) { add('로그아웃하고 나가기', 'main', () => leave(true)); add('로그인한 채로 나가기', '', () => leave(false)); }
    else add('나가기', 'main', () => leave(false));
    add('취소', '');
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  }
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'site-exit'; b.textContent = '나가기';
  b.addEventListener('click', ask);
  const strip = document.querySelector('.preview-note');
  if (strip) { if (getComputedStyle(strip).position === 'static') strip.style.position = 'relative'; strip.append(b); }
  else { document.body.append(b); }
})();
