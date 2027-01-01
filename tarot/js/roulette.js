/* 행운 룰렛 (2026-12-24 우석님 지시) — 회원 하루 한 번. 다섯 칸 중 한 칸(20%)이 타로 풀이권.
   추첨은 서버(spin_roulette)가 하고, 화면은 서버가 정한 칸에 멈춘다. 서버 준비 전에는 룰렛이 보이지 않는다. */
(() => {
  'use strict';
  const member = window.SajuMember, credits = window.StarlightDemoCredits, bar = document.getElementById('member-bar');
  if (!member?.enabled || !credits || !bar) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SLOTS = [['타로', '풀이권'], ['다음', '기회에'], ['다음', '기회에'], ['다음', '기회에'], ['다음', '기회에']];
  /* 2027-01-02 우석님: 룰렛이 허접하다 → 다섯 가지 원색 대신 금·버건디·남색, 금테와 전구 */
  const COLORS = ['url(#rlGold)', 'url(#rlWine)', 'url(#rlNavy)', 'url(#rlWine)', 'url(#rlNavy)'];
  const css = document.createElement('style');
  const B = 'html body #member-bar#member-bar#member-bar ', D = 'html body #roulette-dialog#roulette-dialog ';
  css.textContent = B + `button:is(.my-room,.bye){margin:14px 0 0!important}
  ` + B + `button.lucky{margin:14px 0 0!important}
  ${B}.ways{display:grid;gap:10px;margin-top:16px;padding-top:16px;border-top:1px solid rgba(216,182,106,.5)}
  ${B}.ways button{min-height:48px!important;margin:0!important;font-size:17px!important}
  html body #roulette-dialog{box-sizing:border-box;width:min(420px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:22px 16px 18px;border:2px solid #d8b66a;border-radius:20px;background:linear-gradient(170deg,#3a1d5c,#150d2c);color:#fff;text-align:center;word-break:keep-all;font-family:"Pretendard","Malgun Gothic",sans-serif}
  html body #roulette-dialog::backdrop{background:rgba(8,8,19,.86)}
  ${D}h2{margin:0 0 6px!important;font-size:26px!important;line-height:1.4!important;color:#ffd400!important;-webkit-text-fill-color:#ffd400!important;text-shadow:none!important}
  ${D}p{margin:0 0 12px!important;font-size:17px!important;line-height:1.6!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important}
  ${D}p.odds{margin:12px 0 0!important;font-size:14px!important}
  ${D}p.word{min-height:54px;font-size:20px!important;font-weight:700!important}
  ${D}h2.win{font-size:32px!important;font-weight:900!important;animation:luckPop .7s cubic-bezier(.2,1.6,.4,1) both}
  ${D}p.prize{min-height:0;color:#8fe9ff!important;-webkit-text-fill-color:#8fe9ff!important}
  @keyframes luckPop{0%{transform:scale(.3)}100%{transform:none}}
  html body :is(#member-bar,#roulette-dialog) .stamps{margin:14px 0 4px}
  /* 2026-12-24 우석님 지시: 출석 도장을 크게 */
  html body #member-bar .stamps{margin:22px 0 8px;padding:20px 12px}
  html body #member-bar#member-bar#member-bar .stamps p{font-size:clamp(21px,5.6vw,34px)!important;line-height:1.35!important}
  ${D}.stamps p{margin:0!important}
  ${D}.wheel{position:relative;width:min(290px,76vw);margin:26px auto 18px}
  ${D}.wheel svg{display:block;width:100%;height:auto;border-radius:50%;filter:drop-shadow(0 14px 26px rgba(0,0,0,.6))}
  .bulb{fill:#fff3c0;animation:rlBulb 1s steps(1) infinite}.bulb.b{animation-delay:-.5s}@keyframes rlBulb{50%{fill:#8a5a1a}}@media(prefers-reduced-motion:reduce){.bulb{animation:none}}
  ${D}.wheel i{position:absolute;z-index:2;top:-15px;left:50%;width:0;height:0;transform:translateX(-50%);border:15px solid transparent;border-top:30px solid #ffd76e;border-bottom:0;filter:drop-shadow(0 3px 3px rgba(0,0,0,.6))}
  ${D}button{display:block!important;box-sizing:border-box!important;width:100%!important;min-height:56px!important;margin:0 0 10px!important;padding:10px!important;border:1.5px solid rgba(255,255,255,.75)!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#2f7be6,#123f9c)!important;box-shadow:inset 0 -8px 16px rgba(0,0,0,.2),0 8px 18px rgba(0,0,0,.4)!important;filter:none!important;transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:900 20px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;cursor:pointer}
  ${D}button.main{border-color:#fff3c0!important;background:linear-gradient(180deg,rgba(255,255,255,.7),rgba(255,255,255,.1) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)!important;color:#2a1604!important;-webkit-text-fill-color:#2a1604!important}
  ${D}button:disabled{opacity:.5!important}
  html body #daily-roulette-go[hidden]{display:none!important}`;
  document.head.append(css);

  let canSpin = null, balance = 0, stamps = 0;
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const btn = (text, cls, run) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', run); return b; };
  const shine = b => b;
  /* 출석 도장: 룰렛을 돌린 날마다 하나, 다섯 개면 타로 풀이권 1장 (서버가 센다) */
  function stampRow() {
    const row = make('div', '', 'stamps glass-card'), dots = make('div', '', 'dots glass-dots');
    for (let i = 1; i <= 5; i++) { const d = make('i', i === 5 && stamps < 5 ? '' : String(i), (i <= stamps ? 'on' : i === 5 ? 'gift' : '') + (canSpin && i === stamps + 1 ? ' next' : '')); /* next: 오늘 찍을 칸 */ if (i === 5 && stamps < 5) d.append(make('small', '타로 풀이'), make('b', '10,000'), make('small', '원권')); dots.append(d); }
    dots.setAttribute('role', 'img'); dots.setAttribute('aria-label', '출석 도장 5개 중 ' + stamps + '개');
    row.append(dots, make('p', stamps === 5 ? '출석 도장 5개를 다 모으셨어요!' : (5 - stamps) + '번만 더 오면 10,000원 타로 풀이권!', 'more'));
    return row;
  }
  function wheel() {
    const at = a => [100 + 98 * Math.sin(a), 100 - 98 * Math.cos(a)].map(n => n.toFixed(2)).join(' ');
    const step = Math.PI * 2 / 5;
    const bulb = Array.from({ length: 20 }, (_, i) => { const t = (i + .5) * Math.PI / 10; return '<circle class="bulb' + (i % 2 ? ' b' : '') + '" cx="' + (100 + 104 * Math.sin(t)).toFixed(1) + '" cy="' + (100 - 104 * Math.cos(t)).toFixed(1) + '" r="2.7"/>'; }).join('');
    return '<svg viewBox="-12 -12 224 224" aria-hidden="true"><defs>'
      + '<radialGradient id="rlGold" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="98"><stop offset=".15" stop-color="#b9781d"/><stop offset=".62" stop-color="#ffd76e"/><stop offset="1" stop-color="#fff3c4"/></radialGradient>'
      + '<radialGradient id="rlWine" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="98"><stop offset=".15" stop-color="#3a0713"/><stop offset="1" stop-color="#a3152f"/></radialGradient>'
      + '<radialGradient id="rlNavy" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="98"><stop offset=".15" stop-color="#0a1030"/><stop offset="1" stop-color="#2a3a86"/></radialGradient>'
      + '<linearGradient id="rlRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c0"/><stop offset=".35" stop-color="#b97a22"/><stop offset=".55" stop-color="#ffe59a"/><stop offset="1" stop-color="#7a4a10"/></linearGradient></defs>'
      + '<circle cx="100" cy="100" r="104" fill="#1a0c14" stroke="url(#rlRim)" stroke-width="15"/>' + bulb + '<g class="spin">' + SLOTS.map((s, i) => {
      const win = i === 0, ink = win ? '#4a1206' : '#ffe9c0';
      return '<path d="M100 100L' + at((i - .5) * step) + 'A98 98 0 0 1 ' + at((i + .5) * step) + 'z" fill="' + COLORS[i] + '" stroke="#e8b85a" stroke-width="1.2"/>'
        + '<g transform="rotate(' + i * 72 + ' 100 100)" fill="' + ink + '" text-anchor="middle" font-family="\'Title Brush\',Pretendard,\'Malgun Gothic\',sans-serif">' + (win ? '<text x="100" y="31" font-size="16">10,000원</text><text x="100" y="51" font-size="19">타로</text>' : '<text x="100" y="36" font-size="17" opacity=".85">' + s[0] + '</text><text x="100" y="55" font-size="17" opacity=".85">' + s[1] + '</text>') + '</g>';
    }).join('') + '</g><circle cx="100" cy="100" r="19" fill="url(#rlRim)" stroke="#5a3208" stroke-width="1.5"/><path d="M100 87l3.4 9.6 9.6 3.4-9.6 3.4L100 113l-3.4-9.6L87 100l9.6-3.4z" fill="#7a1022"/></svg>';
  }
  /* 첫 화면에 룰렛 판을 늘 보여 준다 (2026-12-24 우석님 지시: "룰렛이 안 보이는데"). 돌릴 수 있음 / 오늘 돌림 / 가입 전 */
  function luckPanel(state) {
    const box = make('div', '', 'luck-panel ' + state), pic = make(state === 'ready' ? 'button' : 'div', '', 'luck-wheel');
    pic.innerHTML = '<i></i>' + wheel();
    if (state === 'ready') { pic.type = 'button'; pic.setAttribute('aria-label', '룰렛 돌리고 출석 도장 받기'); pic.addEventListener('click', open); }
    box.append(make('p', '오늘의 행운 룰렛', 'luck-title'), pic, make('p', '매일 한 번! 다섯 칸 중 한 칸은 10,000원 타로 풀이권이에요.', 'luck-say'));
    if (state === 'ready') box.append(btn('룰렛 돌리고 출석 도장 받기', 'lucky first', open));
    else if (state === 'done') { const b = btn('오늘은 돌리셨어요 · 내일 또 오세요!', 'lucky-done', () => {}); b.disabled = true; box.append(b); }
    else box.append(make('p', '가입하면 매일 돌릴 수 있어요.', 'luck-join'));
    return box;
  }
  /* 당첨 효과: 가운데서 별이 터지고 위에서 별빛이 쏟아진다. 소리는 타로 화면의 소리 끄기를 따른다. */
  function jackpot(d) {
    try { if (localStorage.getItem('sajudosa-fx-mute') !== '1') chime(); } catch {}
    navigator.vibrate?.([80, 50, 80, 50, 200]);
    if (calm) return;
    const cv = make('canvas'), dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, g = cv.getContext('2d');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;z-index:9;width:' + W + 'px;height:' + H + 'px;pointer-events:none';
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr); d.append(cv);
    const tint = ['#ffe25a', '#fff', '#ff8fd0', '#8fe9ff', '#ffc02e', '#c9a2ff'], rnd = (a, b) => a + Math.random() * (b - a), bits = [];
    for (let i = 0; i < 110; i++) { const a = rnd(0, 6.283), v = rnd(180, 760); bits.push({ x: W / 2, y: H * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, at: i < 70 ? 0 : .7 }); }
    for (let i = 0; i < 150; i++) bits.push({ x: rnd(0, W), y: -30, vx: rnd(-25, 25), vy: rnd(150, 330), at: rnd(.3, 3.4), rain: 1 });
    bits.forEach(b => { b.r = rnd(4, 13); b.c = tint[Math.floor(Math.random() * 6)]; b.s = rnd(0, 6); b.w = rnd(-4, 4); });
    const t0 = performance.now(); let last = t0;
    (function frame(now) {
      if (!cv.isConnected) return;
      const t = (now - t0) / 1000, dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      g.clearRect(0, 0, W, H);
      if (t < .45) { g.fillStyle = 'rgba(255,244,190,' + (.8 * (1 - t / .45)).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
      for (const b of bits) {
        if (t < b.at) continue;
        if (!b.rain) { b.vy += 620 * dt; b.vx *= 1 - .9 * dt; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.s += b.w * dt;
        if (b.y > H + 30) continue;
        g.save(); g.translate(b.x, b.y); g.globalAlpha = Math.min(1, Math.max(0, 5.6 - t)) * (.65 + .35 * Math.sin(t * 9 + b.r * 7));
        g.fillStyle = b.c;
        if (b.rain) { g.globalAlpha *= .35; g.fillRect(-b.r * .09, -b.r * 5, b.r * .18, b.r * 5); g.globalAlpha /= .35; }
        g.rotate(b.s); g.beginPath();
        for (let k = 0; k < 10; k++) { const q = k % 2 ? b.r * .42 : b.r, a = k * Math.PI / 5; g.lineTo(q * Math.sin(a), -q * Math.cos(a)); }
        g.fill(); g.restore();
      }
      if (t < 5.6) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
  let audio = null;
  const wake = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
  function chime() {
    if (!audio) return;
    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => {
      const o = audio.createOscillator(), v = audio.createGain(), at = audio.currentTime + i * .09;
      o.type = 'triangle'; o.frequency.value = f;
      v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(.09, at + .02); v.gain.exponentialRampToValueAtTime(.001, at + .9);
      o.connect(v).connect(audio.destination); o.start(at); o.stop(at + 1);
    });
  }
  /* 돌아가는 소리: 화면 속도와 똑같이 칸막이를 지날 때마다 '딱'. 처음엔 따라라락, 끝에는 딱… 딱… */
  function ticks(turn, ms) {
    const at = (s, p, q) => 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s, out = [];
    let peg = 18, last = -1;
    for (let s = 0; s <= 1; s += .0005) {
      if (at(s, .7, 1) * turn < peg) continue;
      const t = at(s, .12, .12) * ms / 1000;
      while (at(s, .7, 1) * turn >= peg) peg += 18;
      if (t - last >= .034) { out.push(t); last = t; }
    }
    return out;
  }
  function rattle(turn, ms) {
    try { if (localStorage.getItem('sajudosa-fx-mute') === '1') return; } catch {}
    if (!audio || calm) return;
    const len = Math.floor(audio.sampleRate * .03), buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = i / audio.sampleRate; data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 420) * .7 + Math.sin(t * 6.283 * 1500) * Math.exp(-t * 190) * .6; }
    const list = ticks(turn, ms), start = audio.currentTime + .02;
    list.forEach((t, i) => {
      const n = audio.createBufferSource(), v = audio.createGain();
      n.buffer = buf; n.playbackRate.value = i % 2 ? 1 : 1.12; v.gain.value = .3 + .25 * i / list.length;
      n.connect(v).connect(audio.destination); n.start(start + t);
    });
  }
  function open() {
    document.getElementById('daily-join-dialog')?.close?.();
    const d = make('dialog'); d.id = 'roulette-dialog'; d.setAttribute('aria-labelledby', 'roulette-title');
    const title = make('h2', '오늘의 행운 룰렛'); title.id = 'roulette-title';
    const lead = make('p', '하루에 한 번 돌릴 수 있어요.');
    const box = make('div', '', 'wheel'); box.innerHTML = '<i></i>' + wheel();
    const odds = make('p', '다섯 칸 중 한 칸이 타로 풀이권이에요. (당첨 확률 20%)', 'odds');
    const close = btn('닫기', '', () => d.close());
    const go = shine(btn('룰렛 돌리고 출석 도장 받기', 'main', spin));
    lead.setAttribute('aria-live', 'polite');
    d.append(title, lead, box, go, close, stampRow(), odds);
    d.addEventListener('close', () => { d.remove(); draw(); });
    let busy = false;
    d.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
    function spin() {
      wake(); busy = true; go.disabled = close.disabled = true; lead.textContent = '두근두근, 어디에 멈출까요?';
      member.spin().then(r => {
        canSpin = false; balance = r.balance; stamps = r.stamps || stamps;
        const slot = r.won ? 0 : 1 + Math.floor(Math.random() * 4);
        const g = box.querySelector('svg .spin'), turn = 360 * 6 - slot * 72 + (Math.random() * 40 - 20), ms = calm ? 300 : 4600;
        g.style.transformOrigin = '100px 100px'; g.style.transition = 'transform ' + ms + 'ms cubic-bezier(.12,.7,.12,1)';
        g.getBoundingClientRect(); g.style.transform = 'rotate(' + turn + 'deg)'; rattle(turn, ms);
        setTimeout(() => {
          busy = false; close.disabled = false;
          credits.setWallet(r.balance, false);
          d.querySelector('.stamps').replaceWith(stampRow());
          if (r.already) {
            /* 같은 날 다시 눌린 경우: 서버는 새로 뽑지 않고 아까 결과를 돌려준다. 새 당첨처럼 보이지 않게 한다. */
            const n = Math.floor(r.balance / 100);
            title.textContent = '오늘은 이미 돌리셨어요'; lead.textContent = (r.won ? '오늘 결과는 당첨이었어요. 풀이권은 한 번만 드려요.' : '오늘 결과는 다음 기회에였어요.') + ' 지금 풀이권은 ' + n + '장이에요.';
            go.replaceWith(make('p', '내일 또 한 번 돌릴 수 있어요.'));
          } else if (r.won || r.bonus) {
            title.textContent = r.won ? '당첨! 축하합니다!' : '출석 5번 축하!'; title.className = 'win'; lead.textContent = r.won && r.bonus ? '출석 5번 선물까지, 10,000원 타로 풀이권 2장을 드려요.' : '10,000원 타로 풀이권을 드려요.'; lead.className = 'word prize'; jackpot(d);
            go.replaceWith(shine(btn('지금 타로 보러 가기 →', 'main', () => { d.close(); document.getElementById('open-daily')?.click(); })));
          } else {
            title.textContent = '다음 기회에!'; lead.textContent = '그래도 출석 도장 하나를 받으셨어요!';
            go.replaceWith(make('p', '내일 또 한 번 돌릴 수 있어요.'));
          }
        }, ms + 250);
      }).catch(e => { busy = false; go.disabled = close.disabled = false; lead.textContent = '연결이 잠시 끊겼어요. 다시 눌러 주세요. (안내 번호: ' + (e?.status || '연결') + ')'; });
    }
    document.body.append(d); d.showModal();
  }
  /* 풀이권을 다 쓴 손님도 갈 곳이 있게: 룰렛과 결제 전에 볼 수 있는 화면들 */
  function draw() {
    bar.querySelectorAll('.luck-panel,.ways').forEach(n => n.remove());
    bar.querySelectorAll('.stamps,.my-room,.bye').forEach(n => n.remove());
    const n = Math.floor(balance / 100), info = bar.querySelector('p:not(.hello)');
    if (info) info.textContent = n ? '타로 풀이권 ' + n + '장이 있어요. 아래 "오늘의 운세 타로"를 누르세요.' : '타로 풀이권을 이미 쓰셨어요.';
    if (canSpin !== null) bar.append(luckPanel(canSpin ? 'ready' : 'done'));
    if (canSpin !== null) bar.append(stampRow());
    const utilities = document.getElementById('tarot-member-utilities');
    if (utilities) {
      utilities.hidden = !member.loggedIn();
      utilities.replaceChildren();
      if (!utilities.hidden) {
        const archive = btn('내 타로 보관함 열기', 'dart-utility-button', () => { location.href = '../archive.html'; });
        const manse = btn('내 만세력 보기', 'dart-utility-button', () => { location.href = '../manse.html'; });
        [archive,manse].forEach(button => { button.style.cssText = "display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;min-height:48px!important;height:auto!important;padding:10px 8px!important;margin:0!important;background:#263753!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid #8293ae!important;border-radius:7px!important;box-shadow:none!important;text-shadow:none!important;font-size:16px!important;font-weight:700!important;line-height:1.4!important;white-space:normal!important;transform:none!important;filter:none!important"; });
        utilities.append(archive,manse);
      }
    }
    const daily = document.getElementById('daily-roulette-go');
    if (daily) daily.hidden = !(canSpin && !n);
  }
  /* 가입 전 손님에게도 룰렛을 늘 보여 준다. 가입 상자가 다시 그려지면 지워지던 것을 되살린다 (2027-01-02) */
  const guest = () => { if (!member.loggedIn() && !bar.querySelector('.luck-panel')) bar.append(luckPanel('guest')); };
  guest(); new MutationObserver(guest).observe(bar, { childList: true });
  document.getElementById('daily-roulette-go')?.addEventListener('click', open);
  /* 첫 화면의 '오늘의 운세 타로'를 누르고 온 손님은 바로 그 창을 연다 */
  function today() {
    if (window.SajuNewYearGift?.on() || !new URLSearchParams(location.search).get('today')) return;
    history.replaceState(null, '', location.pathname);
    if (!document.querySelector('dialog[open]')) document.getElementById('open-daily')?.click();
  }
  if (!member.loggedIn() && !member.loginError()) setTimeout(today, 0);
  window.addEventListener('saju-roulette-open', () => { if (canSpin !== false) open(); });
  window.addEventListener('saju-member-shown', e => {
    balance = e.detail; draw(); setTimeout(today, 0);
    member.rouletteStatus().then(s => { canSpin = !!s.can_spin; stamps = !canSpin && s.stamps === 0 ? 5 : s.stamps || 0; draw();
      /* 다른 화면에서 로그아웃하려다 추첨하러 온 손님 */
      if (canSpin && new URLSearchParams(location.search).get('luck')) { history.replaceState(null, '', location.pathname); if (!document.querySelector('dialog[open]')) open(); }
    }).catch(() => {});
  });
  window.addEventListener('saju-wallet', e => { if (e.detail === balance) return; balance = e.detail; draw(); });
})();
