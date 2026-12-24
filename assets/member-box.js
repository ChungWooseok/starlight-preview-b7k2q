/* 내 보관함 — 남은 타로 보기권, 광고 수신 동의, 로그아웃, 탈퇴 */
(() => {
  'use strict';
  const member = window.SajuMember, main = document.querySelector('main');
  if (!member?.enabled || !main) return;
  const css = document.createElement('style');
  css.textContent = `
  .star-box{margin:0 0 24px;padding:20px 18px;border:1px solid rgba(216,182,106,.8);border-radius:14px;background:#2f2949;color:#fff;text-align:center;box-shadow:0 10px 22px rgba(26,25,22,.22);word-break:keep-all}
  .star-box h2{margin:0;font-size:17px;color:#fff}
  .star-box .stars{display:block;margin:4px 0 8px;font-size:40px;font-weight:900;color:#ffd400;line-height:1.3}
  .star-box p{margin:0 0 12px;font-size:15px;line-height:1.65}
  .star-box label{display:flex;gap:10px;align-items:center;justify-content:center;margin:8px 0 14px;font-size:16px}
  .star-box input{width:22px;height:22px;accent-color:#ffd400}
  .star-box .main-btn{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:52px;border:2px solid #d4a922;border-radius:10px;background:#ffd400;color:#111;font:800 17px/1.3 inherit;cursor:pointer}
  .star-box .sub-btn{margin-top:10px;background:#fff;border-color:#cdbb90}
  .star-box .small{display:flex;justify-content:center;gap:22px;margin-top:12px}
  .star-box .small button{border:0;background:none;color:#d9d2ee;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:6px}`;
  document.head.append(css);
  const box = document.createElement('section');
  box.className = 'star-box';
  box.setAttribute('aria-live', 'polite');
  main.prepend(box);

  const el = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text || ''; if (cls) n.className = cls; return n; };
  const button = (text, cls, run) => { const b = el('button', text, cls); b.type = 'button'; b.addEventListener('click', run); return b; };
  const say = text => { let p = box.querySelector('.msg'); if (!p) { p = el('p', '', 'msg'); box.append(p); } p.textContent = text; };

  /* 서버 잔액 100 = 타로 보기권 1장 */
  const tickets = w => Math.floor(w.balance / 100);
  const signIn = () => member.login(new URL('tarot/index.html', location.href).href, 'kakao');
  function guest() {
    box.replaceChildren(el('h2', '내 타로 보기권'), el('p', '처음이시면 가입하고 10,000원 타로 보기권을 받으세요. 이미 회원이시면 로그인하세요.'),
      button('처음이에요 · 가입하고 보기권 받기', 'main-btn', signIn), button('이미 회원이에요 · 로그인', 'main-btn sub-btn', signIn));
    member.google().then(on => { if (on && !member.loggedIn() && !box.querySelector('.google')) box.append(button('구글로 가입 · 로그인', 'main-btn sub-btn google', () => member.login(new URL('tarot/index.html', location.href).href, 'google'))); });
  }
  function mine(wallet) {
    const label = document.createElement('label'), check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = wallet.marketing;
    label.append(check, el('span', '운세 소식·혜택(광고) 이메일 받기'));
    check.addEventListener('change', () => {
      check.disabled = true;
      member.setMarketing(check.checked)
        .then(on => say(new Date().toLocaleDateString('ko-KR') + ' 광고 수신을 ' + (on ? '동의' : '거부') + '했어요.'))
        .catch(() => { check.checked = !check.checked; say('저장하지 못했어요. 다시 눌러 주세요.'); })
        .finally(() => { check.disabled = false; });
    });
    const small = el('div', '', 'small');
    small.append(
      button('로그아웃', '', () => member.logout().then(guest)),
      button('회원 탈퇴', '', () => {
        if (!window.confirm('탈퇴하면 남은 타로 보기권 ' + tickets(wallet) + '장과 회원 정보가 바로 지워지고 되돌릴 수 없어요. 탈퇴할까요?')) return;
        member.leave().then(() => { guest(); say('탈퇴했어요.'); }).catch(() => say('탈퇴하지 못했어요. 다시 눌러 주세요.'));
      }));
    box.replaceChildren(el('h2', '10,000원 타로 보기권'), el('strong', tickets(wallet) + '장', 'stars'),
      el('p', '타로 1장 풀이를 볼 수 있어요.'), label, small);
  }

  if (!member.loggedIn()) return guest();
  box.replaceChildren(el('p', '내 타로 보기권을 불러오는 중이에요.'));
  member.wallet().then(w => (w.joined ? mine(w) : guest())).catch(() => {
    if (!member.loggedIn()) return guest();
    box.replaceChildren(el('p', '내 타로 보기권을 불러오지 못했어요. 새로고침해 주세요.'));
  });
})();
