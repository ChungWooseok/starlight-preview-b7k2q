/* 내 보관함 — 남은 타로 풀이권, 광고 수신 동의, 로그아웃, 탈퇴 */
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
  css.textContent += `
  .star-box .hello{margin:0 0 12px;font-size:21px;font-weight:800;color:#ffd400}
  .star-box .part{margin:18px 0 0;padding-top:16px;border-top:1px solid rgba(216,182,106,.5)}
  .star-box .part h3{margin:0 0 10px;font-size:18px;color:#fff}
  .star-box .dots{display:flex;justify-content:center;gap:9px;margin-bottom:8px}
  .star-box .dots i{display:grid;place-items:center;box-sizing:border-box;width:38px;height:38px;border:2px dashed rgba(255,255,255,.6);border-radius:50%;color:#fff;font:800 16px/1 "Pretendard","Malgun Gothic",sans-serif}
  .star-box .dots i.on{border:2px solid #fff3c0;background:radial-gradient(circle at 34% 24%,#fff,rgba(255,255,255,0) 40%),linear-gradient(180deg,#ff7ac0,#b01860);font-size:20px}
  .star-box p.total{font-size:17px;font-weight:800;color:#ffd400}
  .star-box ul.log{list-style:none;margin:0;padding:0;text-align:left}
  .star-box ul.log li{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;padding:11px 4px;border-bottom:1px solid rgba(255,255,255,.18);font-size:17px;line-height:1.4;color:#fff}
  .star-box ul.log small{grid-column:1;font-size:14px;color:#d9d2ee}
  .star-box ul.log b{grid-column:2;grid-row:1/3;font-size:18px;white-space:nowrap;color:#8fe9ff}
  .star-box ul.log b.got{color:#ffd400}
  .star-box dl.me{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:0 0 12px;text-align:left;font-size:17px;line-height:1.4}
  .star-box dl.me dt{color:#d9d2ee}
  .star-box dl.me dd{margin:0;font-weight:800;color:#fff;overflow-wrap:anywhere}`;
  /* 2026-12-24 우석님 지시: 풀이권·출석 도장·회원 정보를 크게, 이동 단추는 작게 */
  css.textContent += `
  html body .star-box.star-box{padding:clamp(24px,5vw,40px) clamp(14px,4vw,36px)}
  html body .star-box.star-box .hello{margin:0 0 20px;font-size:clamp(25px,6.4vw,36px)!important;line-height:1.35}
  html body .star-box.star-box .part{margin-top:clamp(26px,5vw,38px);padding-top:clamp(24px,5vw,36px);border-top:2px solid rgba(216,182,106,.6)}
  html body .star-box.star-box :is(h2,.part h3){margin:0 0 16px;font-size:clamp(25px,6.6vw,38px)!important;font-weight:900!important;line-height:1.3;color:#fff!important}
  html body .star-box.star-box .part h3{color:#ffd400!important}
  html body .star-box.star-box .stars{margin:0 0 10px;font-size:clamp(76px,20vw,116px)!important;line-height:1.1}
  html body .star-box.star-box p{font-size:clamp(18px,4.6vw,23px)!important;line-height:1.55}
  html body .star-box.star-box .dots{gap:clamp(7px,2vw,18px);margin:4px 0 18px}
  html body .star-box.star-box .dots i{width:clamp(50px,14.5vw,92px);height:clamp(50px,14.5vw,92px);border-width:3px;font-size:clamp(22px,6vw,36px)}
  html body .star-box.star-box .dots i.on{border-width:3px;font-size:clamp(29px,8vw,52px);box-shadow:0 5px 14px rgba(0,0,0,.45)}
  /* 출석 도장은 다시 오게 하는 가장 큰 혜택이라 화면 폭을 가득 쓴다. 휴대폰은 3개·2개 두 줄 */
  html body .star-box.star-box .part.stamp-hero{margin:0 0 clamp(26px,5vw,38px);padding:clamp(22px,4vw,34px) clamp(8px,2.5vw,26px);border:3px solid #ffd400;border-radius:24px;background:radial-gradient(circle at 50% 0,rgba(255,120,200,.35),transparent 62%),linear-gradient(170deg,#4b2286,#1d1140);box-shadow:0 0 30px rgba(255,212,0,.28)}
  html body .star-box.star-box .stamp-hero h3{font-size:clamp(31px,8.4vw,50px)!important}
  html body .star-box.star-box .stamp-hero .dots{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(10px,1.8vw,20px);margin:8px 0 22px}
  html body .star-box.star-box .stamp-hero .dots i{width:100%;height:auto;aspect-ratio:1;border-width:4px;font-size:clamp(34px,6.4vw,62px)}
  html body .star-box.star-box .stamp-hero .dots i.on{border-width:5px;font-size:clamp(66px,11.5vw,112px);box-shadow:0 0 26px rgba(255,90,180,.8),0 8px 20px rgba(0,0,0,.5)}
  html body .star-box.star-box .stamp-hero .dots i.on{border:0;background:url(assets/stamp-bead.svg?v=1) center/100% 100% no-repeat;box-shadow:none;filter:drop-shadow(0 0 12px rgba(255,60,50,.65));font-size:0!important;color:transparent}
  html body .star-box.star-box .stamp-hero .dots i.gift{border-color:#ffd400;color:#ffd400;font-size:clamp(22px,3.5vw,36px);line-height:1.1;letter-spacing:-.04em;white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center}
  html body .star-box.star-box .stamp-hero .dots i.gift small{font-size:.68em;line-height:1.2;letter-spacing:-.05em;color:#fff}
  html body .star-box.star-box .stamp-hero p.more{margin:0 0 8px;font-size:clamp(25px,6.8vw,42px)!important;font-weight:900;line-height:1.35;color:#ffd400}
  html body .star-box.star-box .stamp-hero .main-btn{min-height:56px!important;font-size:20px!important}
  @media (max-width:599px){html body .star-box.star-box .stamp-hero .dots{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}html body .star-box.star-box .stamp-hero .dots i{width:calc((100% - 20px)/3)}}
  html body .star-box.star-box .main-btn{width:auto!important;min-width:0!important;max-width:100%;min-height:46px!important;margin:14px auto 0!important;padding:8px 24px!important;border:1.5px solid rgba(255,255,255,.75)!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,.06) 46%,transparent 52%),linear-gradient(180deg,#2f7be6,#123f9c)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 17px/1.3 "Pretendard","Malgun Gothic",sans-serif!important}
  html body .star-box.star-box dl.me{width:fit-content;max-width:100%;box-sizing:border-box;margin:0 auto 18px;padding:18px clamp(14px,4vw,30px);border:2px solid #d8b66a;border-radius:16px;background:#1d1838;font-size:clamp(17px,4.4vw,26px)}
  html body .star-box.star-box label{font-size:clamp(18px,4.6vw,22px);font-weight:700}
  html body .star-box.star-box input{flex:none;width:28px;height:28px}
  html body .star-box.star-box ul.log li{padding:14px 4px;font-size:clamp(18px,4.6vw,22px)}
  html body .star-box.star-box ul.log small{font-size:16px}
  html body .star-box.star-box ul.log b{font-size:clamp(19px,4.8vw,24px)}
  html body .star-box.star-box p.total{font-size:clamp(18px,4.6vw,23px)!important}
  html body .star-box.star-box .small{margin-top:18px}
  html body .star-box.star-box .small button{font-size:18px;padding:10px}`;
  document.head.append(css);
  const box = document.createElement('section');
  box.className = 'star-box';
  box.setAttribute('aria-live', 'polite');
  main.prepend(box);

  const el = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text || ''; if (cls) n.className = cls; return n; };
  const button = (text, cls, run) => { const b = el('button', text, cls); b.type = 'button'; b.addEventListener('click', run); return b; };
  const say = text => { let p = box.querySelector('.msg'); if (!p) { p = el('p', '', 'msg'); box.append(p); } p.textContent = text; };

  /* 서버 잔액 100 = 타로 풀이권 1장 */
  const tickets = w => Math.floor(w.balance / 100);
  const signIn = () => member.choose(new URL('tarot/index.html', location.href).href);
  function guest() {
    box.replaceChildren(el('h2', '내 타로 풀이권'), el('p', '처음이시면 가입하고 10,000원 타로 풀이권을 받으세요. 이미 회원이시면 로그인하세요.'),
      button('처음이에요 · 가입하고 풀이권 받기', 'main-btn', signIn), button('이미 회원이에요 · 로그인', 'main-btn sub-btn', signIn));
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
        if (!window.confirm('탈퇴하면 남은 타로 풀이권 ' + tickets(wallet) + '장과 회원 정보가 바로 지워지고 되돌릴 수 없어요. 탈퇴할까요?')) return;
        member.leave().then(() => { guest(); say('탈퇴했어요.'); }).catch(() => say('탈퇴하지 못했어요. 다시 눌러 주세요.'));
      }));
    const n = tickets(wallet), stamps = el('div', '', 'part stamp-hero'), log = el('div', '', 'part'), set = el('div', '', 'part');
    stamps.hidden = log.hidden = true;
    const mail = member.email?.() || '', info = el('dl', '', 'me');
    for (const [k, v] of [['별명', wallet.nickname], ['이메일', mail]]) if (v) info.append(el('dt', k), el('dd', v));
    if (info.children.length) set.append(el('h3', '내 회원 정보'), info);
    if (mail) set.append(el('p', '이메일은 회원 안내에 쓰고, 운세 소식·혜택(광고)은 아래에서 동의하신 분께만 보내요.'));
    set.append(label, small);
    box.replaceChildren(el('p', (wallet.nickname ? wallet.nickname + '님의 ' : '') + '타로 보관함', 'hello'), stamps, el('h2', '남은 10,000원 타로 풀이권'), el('strong', n + '장', 'stars'),
      el('p', n ? '타로 1장 풀이를 볼 수 있어요.' : '풀이권을 다 쓰셨어요.'),
      button(n ? '타로 보러 가기' : '타로 화면으로 가기', 'main-btn', () => { location.href = 'tarot/index.html'; }), set, log);
    member.rouletteStatus().then(s => {
      const on = !s.can_spin && s.stamps === 0 ? 5 : s.stamps || 0, dots = el('div', '', 'dots');
      for (let i = 1; i <= 5; i++) { const d = el('i', i <= on ? '★' : i === 5 ? '' : String(i), i <= on ? 'on' : i === 5 ? 'gift' : ''); if (i === 5 && on < 5) d.append(el('small', '타로 풀이'), el('b', '10,000'), el('small', '원권')); dots.append(d); }
      dots.setAttribute('role', 'img'); dots.setAttribute('aria-label', '출석 도장 5개 중 ' + on + '개');
      stamps.append(el('h3', '내 출석 도장'), dots, el('p', on === 5 ? '5개를 다 모으셨어요!' : (5 - on) + '번만 더 오면 10,000원 타로 풀이권!', 'more'), el('p', '하루 한 번, 행운 룰렛을 돌리면 도장이 찍혀요.'));
      if (s.can_spin) stamps.append(button('오늘의 행운 룰렛 돌리기', 'main-btn', () => { location.href = 'tarot/index.html?luck=1'; }));
      stamps.hidden = false;
    }).catch(() => {});
    member.history().then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      const list = el('ul', '', 'log');
      const sum = sign => Math.round(rows.reduce((t, r) => t + (r.amount * sign > 0 ? r.amount * sign : 0), 0) / 100);
      const total = el('p', '지금까지 ' + sum(1) + '장 획득 · ' + sum(-1) + '장 사용 · ' + n + '장 남음', 'total');
      rows.slice(0, 50).forEach(r => {
        const li = el('li'), got = r.amount > 0, count = Math.max(1, Math.round(Math.abs(r.amount) / 100));
        const name = { signup: '가입 선물', roulette: '행운 룰렛 당첨', attendance: '출석 도장 5개', 'tarot:daily': '오늘의 운세 타로', 'tarot:normal': '타로 3장 풀이', 'tarot:special': '타로 5장 풀이' }[r.reason] || '타로 풀이권';
        li.append(el('span', name), el('b', count + '장 ' + (got ? '획득' : '사용'), got ? 'got' : ''), el('small', new Date(r.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })));
        list.append(li);
      });
      log.append(el('h3', '획득하고 사용한 날'), total, list); log.hidden = false;
    }).catch(() => {});
  }

  if (!member.loggedIn()) return guest();
  box.replaceChildren(el('p', '내 타로 풀이권을 불러오는 중이에요.'));
  member.wallet().then(w => (w.joined ? mine(w) : guest())).catch(() => {
    if (!member.loggedIn()) return guest();
    box.replaceChildren(el('p', '내 타로 풀이권을 불러오지 못했어요. 새로고침해 주세요.'));
  });
})();
