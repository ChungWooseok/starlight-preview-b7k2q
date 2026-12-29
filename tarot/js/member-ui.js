/* 타로 — 카카오 로그인 뒤 동의 화면과 서버 타로 풀이권 표시 */
(() => {
  'use strict';
  const member = window.SajuMember, credits = window.StarlightDemoCredits;
  if (!member?.enabled || !credits) return;
  const status = text => { const el = document.getElementById('lum-status'); if (el) el.textContent = text; };

  const css = document.createElement('style');
  css.textContent = `
  html body #lumina#lumina#lumina#lumina#lumina#lumina :is(#lum-primary,#lum-join){white-space:normal!important;word-break:keep-all!important;height:auto!important;min-height:56px;padding:12px 18px!important;line-height:1.45!important;text-align:center!important}
  #member-consent,#member-notice{box-sizing:border-box;width:min(440px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow-y:auto;padding:26px 20px 20px;border:2px solid #d8b66a;border-radius:18px;background:#fffaf1;color:#1b2234;font-family:"Pretendard","Malgun Gothic",sans-serif;word-break:keep-all}
  #member-consent::backdrop,#member-notice::backdrop{background:rgba(8,8,19,.82)}
  :is(#member-consent,#member-notice) h2{margin:0 0 8px;font-size:25px;line-height:1.4;color:#1b2234!important;-webkit-text-fill-color:#1b2234!important;text-align:center;text-shadow:none!important}
  :is(#member-consent,#member-notice) p{margin:0 0 16px;font-size:17px;line-height:1.65;color:#1b2234!important;-webkit-text-fill-color:#1b2234!important;text-align:center}
  #member-consent .links{display:flex;justify-content:center;gap:18px;margin:4px 0 16px;font-size:15px}
  html body #member-consent#member-consent .links a{display:inline!important;padding:4px 0!important;margin:0!important;min-height:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;filter:none!important;text-shadow:none!important;color:#7c2b31!important;-webkit-text-fill-color:#7c2b31!important;text-decoration:underline!important}
  html body #member-consent#member-consent button{box-shadow:none!important;filter:none!important}
  :is(#member-consent,#member-notice) button{display:block;width:100%;min-height:54px;border-radius:12px;font:800 19px/1.3 inherit;font-family:inherit;cursor:pointer;box-shadow:none!important;text-shadow:none!important;}
  html body #member-notice#member-notice#member-notice .notice-brand{display:block!important;box-sizing:border-box!important;width:min(235px,100%)!important;max-width:100%!important;height:auto!important;margin:0 auto 22px!important;padding:0!important;border:0!important;background:none!important;border-radius:14px!important;box-shadow:none!important;object-fit:contain!important}
  #member-notice button{transform:none!important}
  :is(#member-consent,#member-notice) button.go{border:2px solid #d4a922!important;background:#ffd400!important;color:#17120b!important;-webkit-text-fill-color:#17120b!important}
  #member-consent button.go:disabled{opacity:.45;cursor:default}
  #member-consent button.no{margin-top:8px;min-height:46px;border:0!important;background:transparent!important;color:#6f6757!important;-webkit-text-fill-color:#6f6757!important;font-size:15px;font-weight:600}
  #member-consent [role=alert]{margin:10px 0 0;font-size:15px;color:#a8282f!important;-webkit-text-fill-color:#a8282f!important}`;
  css.textContent += `
  html body #member-bar#member-bar{box-sizing:border-box;width:100%;margin:0 0 22px;padding:18px 14px;border:2px solid #d8b66a;border-radius:16px;background:#2a1a45;text-align:center;word-break:keep-all}
  html body #member-bar#member-bar p{margin:0 0 8px!important;font-size:17px!important;line-height:1.55!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important}
  html body #member-bar#member-bar p:last-child{margin-bottom:0!important}
  html body #member-bar#member-bar p.hello{font-size:20px!important;font-weight:800!important;color:#ffd400!important;-webkit-text-fill-color:#ffd400!important}
  html body #member-bar#member-bar#member-bar button{display:block!important;box-sizing:border-box!important;width:100%!important;height:auto!important;min-height:54px!important;margin:0 0 16px!important;padding:10px!important;border:2px solid #d4a922!important;border-radius:12px!important;background:#ffd400!important;box-shadow:none!important;filter:none!important;color:#17120b!important;-webkit-text-fill-color:#17120b!important;font:800 18px/1.35 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;text-align:center!important;white-space:normal!important}
  html body #member-bar#member-bar#member-bar button.again{margin-bottom:0!important;border-color:#cdbb90!important;background:#fff!important}
  html body #member-bar#member-bar#member-bar button::before,html body #member-bar#member-bar#member-bar button::after{content:none!important}
  html body #daily-login-go[hidden]{display:none!important}`;
  css.textContent += `
  html body #member-consent#member-consent{width:min(460px,calc(100% - 16px));max-height:calc(100dvh - 12px);padding:22px 16px 0}
  #member-consent .terms{margin:0 0 10px;padding:0;list-style:none;text-align:left}
  #member-consent .terms li{padding:11px 4px;border-top:1px solid #e3d5b5;font-size:16px;line-height:1.5;color:#1b2234!important;-webkit-text-fill-color:#1b2234!important}
  html body #member-consent#member-consent button.must{min-height:54px;margin:0 0 4px;font-size:19px}
  #member-consent#member-consent .links{margin:0 0 8px}
  #member-consent .foot{position:sticky;bottom:0;margin:0 -16px;padding:12px 16px 8px;background:linear-gradient(180deg,rgba(255,250,241,0),#fffaf1 12px)}
  html body #member-consent#member-consent button.go{position:relative;overflow:hidden;min-height:112px;margin:0 0 12px;padding:12px 10px 14px;color:#3a2000!important;-webkit-text-fill-color:#3a2000!important;text-shadow:0 1px 0 rgba(255,250,200,.9)!important}
  html body #member-consent#member-consent button.go::before{content:""!important;display:block!important;position:absolute;left:7%;right:7%;top:5px;width:auto;height:36%;border-radius:40px;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.08))!important;pointer-events:none}
  #member-consent button.go :is(small,b){position:relative;display:block;color:inherit!important;-webkit-text-fill-color:inherit!important}
  #member-consent button.go small{margin-top:6px;font-size:16px;font-weight:800;line-height:1.3}
  #member-consent button.go b{font-size:clamp(28px,8.4vw,34px);font-weight:900;line-height:1.25;letter-spacing:-.02em}
  html body #member-consent#member-consent button.go:disabled{opacity:1;filter:saturate(.35) brightness(1.08)!important}
  html body #member-consent#member-consent button.go:not(:disabled){animation:mcGlow 1.7s ease-in-out infinite}
  html body #member-consent#member-consent button.go:not(:disabled):active{transform:translateY(4px)!important}
  @keyframes mcGlow{50%{filter:brightness(1.09) saturate(1.12)}}
  html body #member-consent#member-consent button.no{margin:0;min-height:40px;text-decoration:underline}
  @media (prefers-reduced-motion:reduce){html body #member-consent#member-consent button.go{animation:none!important}}`;
  document.head.append(css);

  /* 첫 화면 위쪽: 처음 온 손님과 이미 회원인 손님을 나눠서 안내 (2026-12-24 우석님 지시) */
  const nav = document.getElementById('tarot-entry'), bar = document.createElement('div');
  bar.id = 'member-bar';
  /* 가입도 로그인도 같은 창에서 카카오·구글·네이버를 고른다 */
  const join = () => member.choose(location.origin + location.pathname);
  const line = (text, cls) => { const p = document.createElement('p'); p.textContent = text; p.className = cls || ''; return p; };
  const press = (text, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', join); return b; };
  function showGuest() { bar.replaceChildren(line('처음 오셨어요?'), press('가입하고 10,000원 타로 풀이권 받기', 'first'), line('이미 회원이세요?'), press('로그인', 'again')); }
  function showMember(balance, nickname) {
    const n = Math.floor(balance / 100);
    bar.replaceChildren(line((nickname ? nickname + '님, ' : '') + '로그인되어 있어요', 'hello'), line(n ? '타로 풀이권 ' + n + '장이 있어요. 아래 "오늘의 운세 타로"를 누르세요.' : '타로 풀이권을 이미 쓰셨어요.'));
    window.dispatchEvent(new CustomEvent('saju-member-shown', { detail: balance }));
  }
  if (nav) { nav.prepend(bar); bar.replaceChildren(line('로그인을 확인하고 있어요.')); }
  document.getElementById('daily-login-go')?.addEventListener('click', join);
  /* 첫 화면에서 '가입 · 로그인'을 누르고 온 손님에게는 고르는 창을 바로 연다 */
  if (new URLSearchParams(location.search).get('login')) { history.replaceState(null, '', location.pathname); if (!member.loggedIn() && !member.loginError()) setTimeout(join, 0); }

  /* yes가 있으면 '네 / 다음에 하기' 두 버튼으로 묻는다 */
  function notice(title, text, retry, yes) {
    const d = document.createElement('dialog');
    d.id = 'member-notice';
    d.innerHTML = '<img class="notice-brand" src="../assets/brand/logo-main-white.png?v=20261224-orange" alt="사주도사.com"><h2></h2><form method="dialog"><button type="submit" class="go">확인</button></form>';
    d.querySelector('h2').textContent = title;
    [].concat(text).forEach((t, i) => d.querySelector('form').before(line(t, i ? 'hi' : '')));
    const go = d.querySelector('.go');
    if (retry) go.textContent = '다시 이어서 하기';
    if (yes) {
      go.textContent = yes.label; go.value = 'yes';
      const no = document.createElement('button');
      no.type = 'submit'; no.value = 'no'; no.textContent = '다음에 하기'; go.after(no);
    }
    /* 화면 공통 노란 단추 모양보다 유리 단추 모양이 앞서게 직접 넣는다 */
    go.style.setProperty('background', 'linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.12) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)', 'important');
    d.addEventListener('close', () => { d.remove(); if (retry) retry(); if (yes && d.returnValue === 'yes') yes.run(); });
    document.body.append(d);
    d.showModal();
  }

  function consent() {
    const d = document.createElement('dialog');
    d.id = 'member-consent';
    d.setAttribute('aria-labelledby', 'member-consent-title');
    d.innerHTML = '<h2 id="member-consent-title">10,000원<br>타로 풀이권 받기 전에</h2><p>큰 단추 한 번이면 끝나요.</p>'
      + '<ul class="terms"><li>[필수] 만 14세 이상입니다</li>'
      + '<li>[필수] 이용약관에 동의하고, 개인정보(카카오·구글의 닉네임(이름)·이메일·프로필 사진, 네이버의 별명·이메일) 수집·이용에 동의합니다. 탈퇴할 때까지 보관합니다.</li>'
      + '<li>[선택] 운세 소식·혜택(광고)을 이메일로 받기. 동의하지 않아도 타로 풀이권을 드려요.</li></ul>'
      + '<div class="links"><a href="../policy.html#terms" target="_blank" rel="noopener">이용약관</a><a href="../policy.html#privacy" target="_blank" rel="noopener">개인정보처리방침</a></div>'
      + '<div class="foot"><p role="alert" hidden></p><button type="button" class="go"><b>전체 동의하고 받기</b><small>10,000원 타로 풀이권 · 광고 메일 받기 포함</small></button><button type="button" class="must">필수만 동의하고 받기</button><button type="button" class="no">동의하지 않고 나가기</button></div>';
    document.body.append(d);
    /* 화면 공통 단추 모양보다 앞서도록 유리구슬 모양을 직접 넣는다 */
    const own = (el, rules) => Object.entries(rules).forEach(([k, v]) => el.style.setProperty(k, v, 'important'));
    own(d.querySelector('.no'), { background: 'none', border: '0', 'box-shadow': 'none', filter: 'none' });
    d.querySelectorAll('.links a').forEach(a => own(a, { background: 'none', border: '0', 'box-shadow': 'none', filter: 'none' }));
    const q = s => d.querySelector(s), go = q('.go'), must = q('.must'), no = q('.no'), alert = q('[role=alert]');
    const lock = on => { go.disabled = must.disabled = no.disabled = on; };
    const fail = text => { alert.textContent = text; alert.hidden = false; lock(false); };
    d.addEventListener('cancel', e => e.preventDefault());
    /* 2026-12-24 우석님 지시: 손님이 하나씩 체크하지 않게 한다. 미리 체크해 두면 동의가 무효가 될 수 있어,
       체크칸 대신 무엇에 동의하는지 적힌 단추를 한 번 누르는 것으로 받는다. */
    const agree = async ads => {
      lock(true);
      try {
        const result = await member.join(ads);
        d.close(); d.remove();
        credits.setWallet(result.balance, result.gifted);
        showMember(result.balance);
      } catch { fail('연결이 잠시 끊겼어요. 다시 눌러 주세요.'); }
    };
    go.addEventListener('click', () => agree(true));
    must.addEventListener('click', () => agree(false));
    no.addEventListener('click', async () => {
      lock(true);
      try { await member.leave(); d.close(); d.remove(); showGuest(); status('가입하지 않았어요. 타로는 가입한 뒤에 볼 수 있어요.'); }
      catch { fail('지우지 못했어요. 다시 눌러 주세요.'); }
    });
    d.showModal();
    go.focus({ preventScroll: true });
  }

  /* 카카오에서 넘어오다 끊기면 한 번은 저절로 다시 잇고, 또 실패하면 이유 번호와 다시 가입 버튼을 보여 준다. */
  const TRIED = 'sajudosa-login-retry';
  const tried = () => { try { return Date.now() - Number(sessionStorage.getItem(TRIED) || 0) < 120000; } catch { return true; } };
  const login = () => member.login(location.origin + location.pathname);
  Promise.resolve(window.SajuAdminPreview?.ready).then(verified => {
  if (verified === true) {
    // 2026-12-26 우석님: 안내판처럼 보이던 버튼을 실제 관리자 시험 메뉴로 연결.
    const start = document.createElement('button');
    start.type = 'button';
    start.id = 'admin-tarot-test';
    start.textContent = '관리자 시험 보기 ▾';
    start.setAttribute('aria-expanded', 'false');
    start.setAttribute('aria-controls', 'admin-tarot-test-options');
    const options = document.createElement('div');
    options.id = 'admin-tarot-test-options';
    const setOpen = open => {
      options.hidden = !open;
      options.style.setProperty('display', open ? 'grid' : 'none', 'important');
      start.setAttribute('aria-expanded', String(open));
      start.textContent = open ? '관리자 시험 보기 ▴' : '관리자 시험 보기 ▾';
    };
    options.style.gap = '8px';
    const choices = [
      ['1장 · 오늘의 운세 시험 보기', 'open-daily'],
      ['3장 · 기본 풀이 시험 보기', 'entry-topics'],
      ['5장 · 종합 풀이 시험 보기', 'entry-topics-special']
    ];
    for (const [label, target] of choices) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'again'; b.textContent = label;
      b.addEventListener('click', () => {
        // 실제 서버 확인이 완료된 관리자만 원래 카드 선택 동선에 진입.
        if (window.SajuAdminPreview?.on !== true) return;
        const destination = document.getElementById(target);
        if (!destination) return;
        setOpen(false);
        destination.click();
      });
      options.append(b);
    }
    start.addEventListener('click', () => {
      if (window.SajuAdminPreview?.on !== true) return;
      const open = options.hidden;
      setOpen(open);
      if (open) options.querySelector('button')?.focus({preventScroll:true});
    });
    setOpen(false);
    bar.replaceChildren(start,line('결제나 풀이권 차감 없이 1장·3장·5장 타로를 확인하실 수 있어요.'),options);
    return;
  }
  if(window.SajuAdminPreview?.requested?.()){
    const b=document.createElement('button');b.type='button';b.className='go';b.textContent='관리자 로그인 후 전체 시험 보기';b.addEventListener('click',()=>window.SajuAdminPreview.adminLogin());
    bar.replaceChildren(b,line('관리자 권한을 다시 확인하면 1장·3장·5장 풀이를 차감 없이 볼 수 있습니다.'));
    return;
  }
  if (!member.loggedIn()) showGuest();
  if (member.loginError() && !member.loggedIn()) {
    if (member.loginDenied()) notice('가입을 취소하셨어요', '다시 하시려면 가입 버튼을 눌러 주세요.');
    else if (!tried()) { try { sessionStorage.setItem(TRIED, String(Date.now())); } catch {} status('다시 연결하는 중이에요.'); login(); }
    else notice('로그인 연결이 끊겼어요', '아래 버튼을 한 번 더 눌러 주세요. (안내 번호: ' + member.loginError() + ')', login);
  }
  else if (member.loggedIn()) member.wallet().then(w => {
    let clicked = false;
    try { clicked = sessionStorage.getItem('sajudosa-login-click') === '1'; sessionStorage.removeItem('sajudosa-login-click'); } catch {}
    let manse = false; try { manse = sessionStorage.getItem('sajudosa-go-manse') === '1'; sessionStorage.removeItem('sajudosa-go-manse'); } catch {}
    if (w.joined && manse) return location.replace('../manse.html');
    if (w.joined) {
      credits.setWallet(w.balance, false);
      showMember(w.balance, w.nickname);
      const n = Math.floor(w.balance / 100);
      const have = n ? '타로 풀이권 ' + n + '장이 있어요.' : '타로 풀이권은 이미 쓰셨어요.';
      const plain = () => notice('다시 오셨네요!', ['이미 회원이라 로그인했어요.', have]);
      if (clicked) member.rouletteStatus().then(s => s.can_spin
        ? notice('다시 오셨네요!', [have, '행운권 추첨을 하시겠어요?'], null, { label: '네, 추첨할게요', run: () => window.dispatchEvent(new Event('saju-roulette-open')) })
        : plain()).catch(plain);
    }
    else consent();
  }).catch(e => notice('가입을 확인하지 못했어요', '연결이 잠시 끊겼어요. 아래 버튼을 눌러 주세요. (안내 번호: ' + (e?.status || '연결') + ')', () => member.loggedIn() ? location.reload() : login()));
  });
})();
