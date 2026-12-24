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
  #member-consent label{display:flex;gap:12px;align-items:flex-start;padding:14px 4px;border-top:1px solid #e3d5b5;font-size:17px;line-height:1.55;cursor:pointer;text-align:left}
  html body #member-consent label.all{margin:0 0 10px;padding:16px 14px;border:2px solid #d4a922;border-radius:14px;background:#fff1b8;font-size:15px}
  #member-consent label.all b{font-size:21px;font-weight:900}
  html body #member-consent label.all input{flex-basis:30px;width:30px;height:30px}
  #member-consent input{flex:0 0 24px;width:24px;height:24px;margin:1px 0 0;accent-color:#8a2e1c}
  #member-consent label span{color:#1b2234!important;-webkit-text-fill-color:#1b2234!important}
  #member-consent .links{display:flex;justify-content:center;gap:18px;margin:4px 0 16px;font-size:15px}
  html body #member-consent#member-consent .links a{display:inline!important;padding:4px 0!important;margin:0!important;min-height:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;filter:none!important;text-shadow:none!important;color:#7c2b31!important;-webkit-text-fill-color:#7c2b31!important;text-decoration:underline!important}
  html body #member-consent#member-consent button{box-shadow:none!important;filter:none!important}
  :is(#member-consent,#member-notice) button{display:block;width:100%;min-height:54px;border-radius:12px;font:800 19px/1.3 inherit;font-family:inherit;cursor:pointer;box-shadow:none!important;text-shadow:none!important;}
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
  html body #member-bar#member-bar#member-bar button.google{margin:12px 0 0!important}
  html body :is(#daily-login-go,#daily-google-go)[hidden]{display:none!important}`;
  css.textContent += `
  html body #member-consent#member-consent{width:min(460px,calc(100% - 16px));max-height:calc(100dvh - 12px);padding:22px 16px 0}
  #member-consent#member-consent label:not(.all){padding:11px 4px;font-size:16px;line-height:1.5}
  #member-consent#member-consent .links{margin:0 0 8px}
  #member-consent .foot{position:sticky;bottom:0;margin:0 -16px;padding:12px 16px 8px;background:linear-gradient(180deg,rgba(255,250,241,0),#fffaf1 12px)}
  html body #member-consent#member-consent button.go{position:relative;overflow:hidden;min-height:112px;margin:0 0 12px;padding:12px 10px 14px;color:#3a2000!important;-webkit-text-fill-color:#3a2000!important;text-shadow:0 1px 0 rgba(255,250,200,.9)!important}
  html body #member-consent#member-consent button.go::before{content:""!important;display:block!important;position:absolute;left:7%;right:7%;top:5px;width:auto;height:36%;border-radius:40px;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.08))!important;pointer-events:none}
  #member-consent button.go :is(small,b){position:relative;display:block;color:inherit!important;-webkit-text-fill-color:inherit!important}
  #member-consent button.go small{font-size:17px;font-weight:800;line-height:1.3}
  #member-consent button.go b{font-size:27px;font-weight:900;line-height:1.25;letter-spacing:-.02em}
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
  const join = () => member.login(location.origin + location.pathname, 'kakao');
  const google = () => member.login(location.origin + location.pathname, 'google');
  const line = (text, cls) => { const p = document.createElement('p'); p.textContent = text; p.className = cls || ''; return p; };
  const press = (text, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', join); return b; };
  function showGuest() { bar.replaceChildren(line('처음 오셨어요?'), press('가입하고 10,000원 타로 풀이권 받기', 'first'), line('이미 회원이세요?'), press('카카오로 로그인', 'again'));
    member.google().then(on => { if (!on || member.loggedIn() || bar.querySelector('.google')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'google'; b.textContent = '구글로 가입 · 로그인'; b.addEventListener('click', google); bar.append(b); }); }
  function showMember(balance, nickname) {
    const n = Math.floor(balance / 100);
    bar.replaceChildren(line((nickname ? nickname + '님, ' : '') + '로그인되어 있어요', 'hello'), line(n ? '타로 풀이권 ' + n + '장이 있어요. 아래 "오늘의 운세 타로"를 누르세요.' : '타로 풀이권을 이미 쓰셨어요.'));
    window.dispatchEvent(new CustomEvent('saju-member-shown', { detail: balance }));
  }
  if (nav) { nav.prepend(bar); if (member.loggedIn()) bar.replaceChildren(line('로그인을 확인하고 있어요.')); else showGuest(); }
  document.getElementById('daily-login-go')?.addEventListener('click', join);
  const dg = document.getElementById('daily-google-go');
  dg?.addEventListener('click', google);
  if (dg && !member.loggedIn()) member.google().then(on => { dg.hidden = !on; });

  /* yes가 있으면 '네 / 다음에 하기' 두 버튼으로 묻는다 */
  function notice(title, text, retry, yes) {
    const d = document.createElement('dialog');
    d.id = 'member-notice';
    d.innerHTML = '<i class="orb" aria-hidden="true"></i><h2></h2><form method="dialog"><button type="submit" class="go">확인</button></form>';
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
    d.innerHTML = '<h2 id="member-consent-title">10,000원<br>타로 풀이권 받기 전에</h2><p>아래를 한 번만 눌러 주세요.</p>'
      + '<label class="all"><input type="checkbox" id="mc-all"><span><b>모두 동의합니다</b><br>[선택] 광고 이메일 받기도 들어 있어요. 필요 없는 것은 빼셔도 돼요.</span></label>'
      + '<label><input type="checkbox" id="mc-age"><span>[필수] 만 14세 이상입니다</span></label>'
      + '<label><input type="checkbox" id="mc-terms"><span>[필수] 이용약관에 동의하고, 개인정보(카카오·구글의 닉네임(이름)·이메일·프로필 사진) 수집·이용에 동의합니다. 탈퇴할 때까지 보관합니다.</span></label>'
      + '<label><input type="checkbox" id="mc-ads"><span>[선택] 운세 소식·혜택(광고)을 이메일로 받기<br>동의하지 않아도 타로 풀이권을 드려요.</span></label>'
      + '<div class="links"><a href="../policy.html#terms" target="_blank" rel="noopener">이용약관</a><a href="../policy.html#privacy" target="_blank" rel="noopener">개인정보처리방침</a></div>'
      + '<div class="foot"><p role="alert" hidden></p><button type="button" class="go" disabled><small>동의하고</small><b>10,000원<br>타로 풀이권 받기</b></button><button type="button" class="no">동의하지 않고 나가기</button></div>';
    document.body.append(d);
    /* 화면 공통 단추 모양보다 앞서도록 유리구슬 모양을 직접 넣는다 */
    const own = (el, rules) => Object.entries(rules).forEach(([k, v]) => el.style.setProperty(k, v, 'important'));
    own(d.querySelector('.go'), {
      background: 'radial-gradient(ellipse 60% 26% at 50% 97%,rgba(255,255,210,.95),transparent),linear-gradient(180deg,#fff08a 0,#ffd21a 38%,#ffb300 70%,#ef8f00 100%)',
      'box-shadow': 'inset 0 -9px 16px rgba(150,70,0,.42),inset 0 3px 5px rgba(255,255,255,.95),0 6px 0 #a85e00,0 14px 24px rgba(120,60,0,.45)',
      border: '2px solid #fff2b0', 'border-radius': '46px' });
    own(d.querySelector('.no'), { background: 'none', border: '0', 'box-shadow': 'none', filter: 'none' });
    d.querySelectorAll('.links a').forEach(a => own(a, { background: 'none', border: '0', 'box-shadow': 'none', filter: 'none' }));
    const q = s => d.querySelector(s), go = q('.go'), no = q('.no'), alert = q('[role=alert]');
    const fail = text => { alert.textContent = text; alert.hidden = false; go.disabled = !(q('#mc-age').checked && q('#mc-terms').checked); no.disabled = false; };
    d.addEventListener('cancel', e => e.preventDefault());
    /* 미리 체크해 두면 동의가 무효가 될 수 있어(개인정보 처리 동의 안내서), 손님이 한 번 눌러 전부 고르게 한다 */
    const all = q('#mc-all'), each = ['#mc-age', '#mc-terms', '#mc-ads'].map(q);
    d.addEventListener('change', e => {
      if (e.target === all) each.forEach(box => { box.checked = all.checked; });
      else all.checked = each.every(box => box.checked);
      go.disabled = !(q('#mc-age').checked && q('#mc-terms').checked);
    });
    go.addEventListener('click', async () => {
      go.disabled = no.disabled = true;
      try {
        const result = await member.join(q('#mc-ads').checked);
        d.close(); d.remove();
        credits.setWallet(result.balance, result.gifted);
        showMember(result.balance);
      } catch { fail('연결이 잠시 끊겼어요. 다시 눌러 주세요.'); }
    });
    no.addEventListener('click', async () => {
      go.disabled = no.disabled = true;
      try { await member.leave(); d.close(); d.remove(); showGuest(); status('가입하지 않았어요. 타로는 가입한 뒤에 볼 수 있어요.'); }
      catch { fail('지우지 못했어요. 다시 눌러 주세요.'); }
    });
    d.showModal();
  }

  /* 카카오에서 넘어오다 끊기면 한 번은 저절로 다시 잇고, 또 실패하면 이유 번호와 다시 가입 버튼을 보여 준다. */
  const TRIED = 'sajudosa-login-retry';
  const tried = () => { try { return Date.now() - Number(sessionStorage.getItem(TRIED) || 0) < 120000; } catch { return true; } };
  const login = () => member.login(location.origin + location.pathname);
  if (member.loginError() && !member.loggedIn()) {
    if (member.loginDenied()) notice('가입을 취소하셨어요', '다시 하시려면 가입 버튼을 눌러 주세요.');
    else if (!tried()) { try { sessionStorage.setItem(TRIED, String(Date.now())); } catch {} status('다시 연결하는 중이에요.'); login(); }
    else notice('로그인 연결이 끊겼어요', '아래 버튼을 한 번 더 눌러 주세요. (안내 번호: ' + member.loginError() + ')', login);
  }
  else if (member.loggedIn()) member.wallet().then(w => {
    let clicked = false;
    try { clicked = sessionStorage.getItem('sajudosa-login-click') === '1'; sessionStorage.removeItem('sajudosa-login-click'); } catch {}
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
})();
