/* 로그아웃 버튼 (2026-12-24 우석님 지시) — 로그인한 손님에게 회사 정보 영역 바로 위에 보인다. */
(() => {
  'use strict';
  if (window.__sajuExitInitialized) return;
  window.__sajuExitInitialized = true;
  const STORE = 'sajudosa-member-v1', here = document.currentScript.src;
  const page = name => new URL('../' + name, here).href;
  const loggedIn = () => { try { return !!localStorage.getItem(STORE); } catch { return false; } };
  const home = !!document.querySelector('.pick-menu');
  const adminSession = () => { try { const a = JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1') || 'null'); return !!(a?.accessToken && Date.parse(a.expiresAt) > Date.now()); } catch { return false; } };
  const signedIn = () => loggedIn() || adminSession();
  const css = document.createElement('style');
  css.textContent = `
  html body #site-exit-row#site-exit-row{display:block!important;position:static!important;box-sizing:border-box!important;width:100%!important;margin:0!important;padding:14px 16px calc(22px + env(safe-area-inset-bottom))!important;border:0!important;background:none!important;text-align:center!important}
  html body :is(#site-exit,#site-exit-mid):is(#site-exit,#site-exit-mid):is(#site-exit,#site-exit-mid){position:static!important;display:inline-block!important;width:auto!important;height:auto!important;min-width:min(140px,100%)!important;min-height:44px!important;margin:0!important;padding:7px 18px!important;border:2px solid #ffe9a8!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,.06) 46%,transparent 52%),linear-gradient(180deg,#e8407f,#9c1248)!important;box-shadow:0 5px 14px rgba(0,0,0,.35)!important;filter:none!important;transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:900 16px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:0 1px 2px rgba(0,0,0,.6)!important;cursor:pointer!important}
  html body #site-exit-row.home-exit#site-exit-row{padding:8px 16px 28px!important;background:var(--paper,#fff)!important}
  html body #site-exit-row.home-exit #site-exit#site-exit#site-exit{min-width:min(140px,100%)!important;min-height:44px!important;padding:7px 18px!important;font-size:16px!important}
  /* 타로 첫 화면: 가운데 금색 팔각 문양 자리에 로그아웃 (2026-12-24 우석님 지시). 이때 맨 아래 것은 감춘다 */
  html body #site-exit-spot{margin:28px 0!important;text-align:center!important}
  html body #starlight-main:not(.entry-view) #site-exit-spot,html body #starlight-main.entry-view #site-exit-spot + .bm-emb1{display:none!important}
  html body:has(#starlight-main.entry-view #site-exit-spot) #site-exit-row#site-exit-row#site-exit-row{display:none!important}
  /* 유리 구슬·보석 느낌의 안내 창 (로그아웃 확인, 로그인 안내) */
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice){box-sizing:border-box;width:min(400px,calc(100% - 32px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:28px 20px 20px;border:2px solid #f0cf7a;border-radius:28px;background:radial-gradient(circle at 12% 4%,rgba(255,120,200,.42),transparent 42%),radial-gradient(circle at 94% 22%,rgba(80,180,255,.4),transparent 44%),radial-gradient(circle at 50% 108%,rgba(255,205,70,.28),transparent 48%),linear-gradient(165deg,#4b2286,#1a0f3c);box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 0 34px rgba(255,255,255,.12),0 22px 60px rgba(0,0,0,.6);color:#fff;text-align:center;word-break:keep-all;font-family:"Pretendard","Malgun Gothic",sans-serif}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice)::backdrop{background:rgba(8,5,24,.82)}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) .orb{display:block;width:92px;height:92px;margin:0 auto 18px;border-radius:50%;background:radial-gradient(ellipse 38% 24% at 36% 20%,#fff,rgba(255,255,255,0)),radial-gradient(circle at 68% 82%,rgba(255,240,160,.95),transparent 32%),radial-gradient(circle at 28% 66%,rgba(70,220,255,.9),transparent 44%),radial-gradient(circle at 74% 34%,rgba(255,110,205,.95),transparent 46%),#6a35d8;box-shadow:inset -8px -12px 22px rgba(25,5,70,.65),inset 5px 7px 14px rgba(255,255,255,.45),0 12px 26px rgba(0,0,0,.45),0 0 34px rgba(190,120,255,.6)}
  html body #exit-dialog#exit-dialog .exit-brand{display:block!important;box-sizing:border-box!important;width:min(235px,100%)!important;max-width:100%!important;height:auto!important;margin:0 auto 22px!important;padding:0!important;border:0!important;background:none!important;border-radius:14px!important;box-shadow:none!important;object-fit:contain!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) h2{margin:0 0 14px!important;font-family:"Pretendard","Malgun Gothic",sans-serif!important;font-size:27px!important;font-weight:900!important;line-height:1.35!important;color:#ffd84a!important;-webkit-text-fill-color:#ffd84a!important;text-align:center!important;text-shadow:0 2px 8px rgba(0,0,0,.45)!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) p{margin:0 0 8px!important;font-size:19px!important;font-weight:800!important;line-height:1.55!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) p.hi{color:#8fe9ff!important;-webkit-text-fill-color:#8fe9ff!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button{display:block!important;box-sizing:border-box!important;width:100%!important;min-height:60px!important;margin:14px 0 0!important;padding:10px!important;border:1.5px solid rgba(255,255,255,.75)!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#2f7be6,#123f9c)!important;box-shadow:inset 0 -8px 16px rgba(0,0,0,.25),inset 0 2px 3px rgba(255,255,255,.7),0 8px 18px rgba(0,0,0,.4)!important;filter:none!important;transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:900 20px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:0 2px 3px rgba(0,0,0,.6)!important;cursor:pointer}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button.main{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#e8407f,#9c1248)!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button.go.go.go{border-color:#fff3c0!important;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.12) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)!important;color:#2a1604!important;-webkit-text-fill-color:#2a1604!important;text-shadow:none!important}
  html body :is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice):is(#exit-dialog,#member-notice) button:active{transform:translateY(2px)!important}
  /* 2026-12-27 우석님: 나가기는 건너뛰기처럼 작은 밑줄 글씨 */
  html body :is(#site-exit,#site-exit-mid):is(#site-exit,#site-exit-mid):is(#site-exit,#site-exit-mid):is(#site-exit,#site-exit-mid).plain-exit{min-width:0!important;min-height:34px!important;width:auto!important;padding:6px 10px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;filter:none!important;text-shadow:none!important;color:#6b6470!important;-webkit-text-fill-color:#6b6470!important;font:500 14px/1.4 Pretendard,"Malgun Gothic",sans-serif!important;text-decoration:underline!important;text-underline-offset:3px}
  html body :is(#site-exit,#site-exit-mid).plain-exit::before,html body :is(#site-exit,#site-exit-mid).plain-exit::after{content:none!important}
  @media print{#site-exit-row{display:none!important}}`;
  document.head.append(css);

  // Load the member client only when needed to revoke the session.
  const load = name => new Promise((ok, no) => { const t = document.createElement('script'); t.src = page('assets/' + name + '?v=20261224-google'); t.onload = ok; t.onerror = no; document.head.append(t); });
  async function ready() {
    if (window.SajuMember) return;
    if (!window.SAJU_CONFIG) await load('saju-config.js');
    if (!window.SAJU_MEMBER) await load('member-config.js');
    await load('member.js');
  }
  let finishing = false;
  function logout() {
    if (finishing) return;
    finishing = true;
    const d = document.getElementById('exit-dialog');
    if (d) {
      d.querySelectorAll('button').forEach(b => { b.disabled = true; });
      d.querySelector('h2').textContent = '로그아웃 중입니다';
    }
    const done = () => { try { sessionStorage.removeItem('sajudosa_admin_session_v1'); localStorage.removeItem(STORE); localStorage.removeItem('sajudosa-manse-v1'); localStorage.setItem('sajudosa-call-name', '-'); localStorage.setItem('sajudosa-pick-account', '1'); } catch {} location.replace(page('bye.html?out=2')); };
    const revoke = loggedIn() ? ready().then(() => window.SajuMember?.loggedIn() ? window.SajuMember.logout() : undefined) : Promise.resolve();
    Promise.race([revoke, new Promise(r => setTimeout(r, 2500))]).then(done, done);
  }
  // One confirmation only; no roulette offer or repeated modal.
  function ask() {
    if (finishing || document.getElementById('exit-dialog')) return;
    const d = document.createElement('dialog'), h = document.createElement('h2');
    d.id = 'exit-dialog';
    h.id = 'exit-dialog-title';
    d.setAttribute('aria-labelledby', h.id);
    h.textContent = '로그아웃하시겠어요?';
    const logo = document.createElement('img'); logo.className = 'exit-brand'; logo.src = page('assets/brand/logo-main-white.png?v=20261224-orange'); logo.alt = '사주도사.com';
    d.append(logo, h);
    const add = (text, cls, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', run); d.append(b); };
    add('예, 로그아웃', 'main', logout);
    add('취소', '', () => { if (!finishing) d.close(); });
    d.addEventListener('cancel', e => { if (finishing) e.preventDefault(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  }
  if (!home && !signedIn()) return;
  /* 로그아웃한 뒤 휴대폰 뒤로 가기로 돌아왔을 때 옛 로그인 화면이 남아 있지 않게 한다 */
  window.addEventListener('pageshow', e => { if (e.persisted && b.textContent !== (signedIn() ? '로그아웃' : '나가기')) location.reload(); });
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'site-exit'; b.textContent = signedIn() ? '로그아웃' : '나가기';
  const plainExit = el => { el.className = 'plain-exit'; el.style.cssText = 'min-width:0!important;min-height:34px!important;width:auto!important;padding:6px 10px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;filter:none!important;text-shadow:none!important;color:#6b6470!important;-webkit-text-fill-color:#6b6470!important;font:500 14px/1.4 Pretendard,"Malgun Gothic",sans-serif!important;text-decoration:underline!important;text-underline-offset:3px'; };
  plainExit(b);
  b.addEventListener('click', () => signedIn() ? ask() : home ? location.assign(page('bye.html?guest=1')) : location.reload());
  /* 타로 첫 화면의 '로그인되어 있어요' 상자 안 로그아웃 (못 찾는 손님이 없게) */
  window.addEventListener('saju-logout-ask', () => b.click());
  /* 화면을 끝까지 내렸을 때 맨 아래에 보인다 (2026-12-24 우석님 지시) */
  const row = document.createElement('div');
  row.id = 'site-exit-row'; row.append(b);
  const foot = document.querySelector('footer.site-footer, footer.legal-bar');
  if (home) row.classList.add('home-exit');
  // Company information is never a container for user actions. Article/disclaimer footers are not company footers.
  if (foot) foot.before(row); else document.body.append(row);
  const emblem = [...document.querySelectorAll('#starlight-main .bm-emb1')].find(e => e.nextElementSibling?.classList.contains('bm-menu'));
  if (emblem) {
    const spot = document.createElement('div'), mid = document.createElement('button');
    spot.id = 'site-exit-spot'; mid.type = 'button'; mid.id = 'site-exit-mid'; mid.textContent = '로그아웃'; plainExit(mid);
    mid.addEventListener('click', () => b.click());
    spot.append(mid); emblem.before(spot);
  }
})();
