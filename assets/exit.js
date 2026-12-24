/* 로그아웃 버튼 (2026-12-24 우석님 지시) — 로그인한 손님에게만 모든 화면 오른쪽 위에 보인다. */
(() => {
  'use strict';
  const STORE = 'sajudosa-member-v1', here = document.currentScript.src;
  const page = name => new URL('../' + name, here).href;
  const loggedIn = () => { try { return !!localStorage.getItem(STORE); } catch { return false; } };
  const css = document.createElement('style');
  css.textContent = `
  html body #site-exit#site-exit{position:absolute!important;top:12px!important;right:12px!important;left:auto!important;z-index:60!important;width:auto!important;height:auto!important;min-width:0!important;min-height:36px!important;margin:0!important;padding:6px 14px!important;border:1.5px solid #ffd400!important;border-radius:999px!important;background:#221a2c!important;box-shadow:none!important;filter:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 15px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;cursor:pointer!important}
  html body .preview-note #site-exit#site-exit{top:50%!important;right:10px!important;transform:translateY(-50%)!important;min-height:0!important;padding:3px 12px!important;font-size:14px!important}
  /* 유리 구슬·보석 느낌의 안내 창 (로그아웃 확인, 로그인 안내) */
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice){box-sizing:border-box;width:min(400px,calc(100% - 32px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:28px 20px 20px;border:2px solid #f0cf7a;border-radius:28px;background:radial-gradient(circle at 12% 4%,rgba(255,120,200,.42),transparent 42%),radial-gradient(circle at 94% 22%,rgba(80,180,255,.4),transparent 44%),radial-gradient(circle at 50% 108%,rgba(255,205,70,.28),transparent 48%),linear-gradient(165deg,#4b2286,#1a0f3c);box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 0 34px rgba(255,255,255,.12),0 22px 60px rgba(0,0,0,.6);color:#fff;text-align:center;word-break:keep-all;font-family:"Pretendard","Malgun Gothic",sans-serif}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice)::backdrop{background:rgba(8,5,24,.82)}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) .orb{display:block;width:92px;height:92px;margin:0 auto 18px;border-radius:50%;background:radial-gradient(ellipse 38% 24% at 36% 20%,#fff,rgba(255,255,255,0)),radial-gradient(circle at 68% 82%,rgba(255,240,160,.95),transparent 32%),radial-gradient(circle at 28% 66%,rgba(70,220,255,.9),transparent 44%),radial-gradient(circle at 74% 34%,rgba(255,110,205,.95),transparent 46%),#6a35d8;box-shadow:inset -8px -12px 22px rgba(25,5,70,.65),inset 5px 7px 14px rgba(255,255,255,.45),0 12px 26px rgba(0,0,0,.45),0 0 34px rgba(190,120,255,.6)}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) h2{margin:0 0 14px!important;font-family:"Pretendard","Malgun Gothic",sans-serif!important;font-size:27px!important;font-weight:900!important;line-height:1.35!important;color:#ffd84a!important;-webkit-text-fill-color:#ffd84a!important;text-align:center!important;text-shadow:0 2px 8px rgba(0,0,0,.45)!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) p{margin:0 0 8px!important;font-size:19px!important;font-weight:800!important;line-height:1.55!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) p.hi{color:#8fe9ff!important;-webkit-text-fill-color:#8fe9ff!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button{display:block!important;box-sizing:border-box!important;width:100%!important;min-height:60px!important;margin:14px 0 0!important;padding:10px!important;border:1.5px solid rgba(255,255,255,.75)!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#2f7be6,#123f9c)!important;box-shadow:inset 0 -8px 16px rgba(0,0,0,.25),inset 0 2px 3px rgba(255,255,255,.7),0 8px 18px rgba(0,0,0,.4)!important;filter:none!important;transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:900 20px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:0 2px 3px rgba(0,0,0,.6)!important;cursor:pointer}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button.main{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#e8407f,#9c1248)!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button.go.go.go{border-color:#fff3c0!important;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.12) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)!important;color:#2a1604!important;-webkit-text-fill-color:#2a1604!important;text-shadow:none!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button:active{transform:translateY(2px)!important}
  /* 타로는 가운데 로고와 겹치지 않게 '돌아가기' 버튼 옆줄에 둔다 */
  html body:has(#starlight-main) #site-exit#site-exit{top:73px!important}
  @media print{#site-exit{display:none!important}}`;
  document.head.append(css);

  function logout() {
    const done = () => { try { localStorage.removeItem(STORE); } catch {} location.href = page('bye.html?out=1'); };
    const wait = new Promise(r => setTimeout(r, 2500));
    if (window.SajuMember?.loggedIn()) Promise.race([window.SajuMember.logout(), wait]).then(done, done); else done();
  }
  function ask() {
    const d = document.createElement('dialog'), h = document.createElement('h2');
    d.id = 'exit-dialog';
    h.textContent = '로그아웃하시겠어요?';
    const orb = document.createElement('i'); orb.className = 'orb'; orb.setAttribute('aria-hidden', 'true');
    d.append(orb, h);
    const add = (text, cls, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', () => { run ? run() : d.close(); }); d.append(b); };
    add('로그아웃', 'main', logout);
    add('취소', '');
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  }
  if (!loggedIn()) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'site-exit'; b.textContent = '로그아웃';
  b.addEventListener('click', () => loggedIn() ? ask() : location.reload());
  const strip = document.querySelector('.preview-note');
  if (strip) { if (getComputedStyle(strip).position === 'static') strip.style.position = 'relative'; strip.append(b); }
  else { document.body.append(b); }
})();
