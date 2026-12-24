/* 행운 룰렛 (2026-12-24 우석님 지시) — 회원 하루 한 번. 다섯 칸 중 한 칸(20%)이 타로 보기권.
   추첨은 서버(spin_roulette)가 하고, 화면은 서버가 정한 칸에 멈춘다. 서버 준비 전에는 룰렛이 보이지 않는다. */
(() => {
  'use strict';
  const member = window.SajuMember, credits = window.StarlightDemoCredits, bar = document.getElementById('member-bar');
  if (!member?.enabled || !credits || !bar) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SLOTS = [['타로', '보기권'], ['웃음', '한마디'], ['인연', '한마디'], ['금전', '한마디'], ['쉼', '한마디']];
  const COLORS = ['#ffd400', '#7a3fb0', '#1f56a8', '#a83262', '#2f7d62'];
  const WORDS = {
    1: ['오늘 먼저 웃어 준 사람에게 좋은 말이 돌아와요.', '작은 실수 하나쯤은 웃고 넘겨도 괜찮은 날이에요.', '좋아하는 노래 한 곡이 하루의 색을 바꿔 줄 거예요.', '거울 속 나에게 수고했다고 말해 보세요.'],
    2: ['떠오르는 사람이 있다면 안부 한 줄을 먼저 보내 보세요.', '오늘은 말하기보다 들어 주는 쪽이 인연을 깊게 해요.', '고맙다는 말은 미루지 않을수록 값져요.', '새로 만난 사람의 이름을 한 번 더 불러 보세요.'],
    3: ['사고 싶은 것은 하룻밤 뒤에 다시 생각해 보세요.', '잊고 있던 구독 하나를 정리하기 좋은 날이에요.', '작은 돈의 자리를 정해 두면 마음이 편해져요.', '오늘 쓴 돈 한 가지만 적어 보세요. 그것이 시작이에요.'],
    4: ['오늘은 십 분만 일찍 자리에 누워 보세요.', '따뜻한 물 한 잔이 생각보다 큰 쉼이 돼요.', '할 일 하나를 내일로 보내도 괜찮아요.', '창문을 열고 깊게 숨을 세 번 쉬어 보세요.']
  };
  const css = document.createElement('style');
  const B = 'html body #member-bar#member-bar#member-bar ', D = 'html body #roulette-dialog#roulette-dialog ';
  css.textContent = B + `button.lucky{margin:14px 0 0!important}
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
  ${D}.wheel{position:relative;width:min(290px,76vw);margin:26px auto 18px}
  ${D}.wheel svg{display:block;width:100%;height:auto;border-radius:50%;box-shadow:0 0 0 7px #d8b66a,0 12px 30px rgba(0,0,0,.55)}
  ${D}.wheel i{position:absolute;z-index:2;top:-15px;left:50%;width:0;height:0;transform:translateX(-50%);border:15px solid transparent;border-top:28px solid #fff;border-bottom:0;filter:drop-shadow(0 3px 3px rgba(0,0,0,.6))}
  ${D}button{display:block!important;box-sizing:border-box!important;width:100%!important;min-height:56px!important;margin:0 0 10px!important;padding:10px!important;border:1.5px solid rgba(255,255,255,.75)!important;border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,.08) 46%,transparent 52%),linear-gradient(180deg,#2f7be6,#123f9c)!important;box-shadow:inset 0 -8px 16px rgba(0,0,0,.2),0 8px 18px rgba(0,0,0,.4)!important;filter:none!important;transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:900 20px/1.3 "Pretendard","Malgun Gothic",sans-serif!important;text-shadow:none!important;cursor:pointer}
  ${D}button.main{border-color:#fff3c0!important;background:linear-gradient(180deg,rgba(255,255,255,.7),rgba(255,255,255,.1) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)!important;color:#2a1604!important;-webkit-text-fill-color:#2a1604!important}
  ${D}button:disabled{opacity:.5!important}
  html body #daily-roulette-go[hidden]{display:none!important}`;
  document.head.append(css);

  let canSpin = null, balance = 0;
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const btn = (text, cls, run) => { const b = make('button', text, cls); b.type = 'button'; b.addEventListener('click', run); return b; };
  /* 화면 공통 노란 단추 모양보다 유리 단추 모양이 앞서게 직접 넣는다 */
  const shine = b => { b.style.setProperty('background', 'linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.12) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)', 'important'); return b; };
  function wheel() {
    const at = a => [100 + 98 * Math.sin(a), 100 - 98 * Math.cos(a)].map(n => n.toFixed(2)).join(' ');
    const step = Math.PI * 2 / 5;
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><g>' + SLOTS.map((s, i) => {
      const dark = i === 0 ? '#17120b' : '#fff';
      return '<path d="M100 100L' + at((i - .5) * step) + 'A98 98 0 0 1 ' + at((i + .5) * step) + 'z" fill="' + COLORS[i] + '" stroke="#f3dda0" stroke-width="1.5"/>'
        + '<g transform="rotate(' + i * 72 + ' 100 100)" fill="' + dark + '" text-anchor="middle" font-family="Pretendard,\'Malgun Gothic\',sans-serif" font-weight="800"><text x="100" y="37" font-size="15">' + s[0] + '</text><text x="100" y="54" font-size="' + (i ? 12 : 15) + '">' + s[1] + '</text></g>';
    }).join('') + '</g><circle cx="100" cy="100" r="15" fill="#f3dda0" stroke="#8a6414" stroke-width="2"/></svg>';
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
      v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(.16, at + .02); v.gain.exponentialRampToValueAtTime(.001, at + .9);
      o.connect(v).connect(audio.destination); o.start(at); o.stop(at + 1);
    });
  }
  function open() {
    document.getElementById('daily-join-dialog')?.close?.();
    const d = make('dialog'); d.id = 'roulette-dialog'; d.setAttribute('aria-labelledby', 'roulette-title');
    const title = make('h2', '오늘의 행운 룰렛'); title.id = 'roulette-title';
    const lead = make('p', '하루에 한 번 돌릴 수 있어요.');
    const box = make('div', '', 'wheel'); box.innerHTML = '<i></i>' + wheel();
    const odds = make('p', '다섯 칸 중 한 칸이 타로 보기권이에요. (당첨 확률 20%)', 'odds');
    const close = btn('닫기', '', () => d.close());
    const go = shine(btn('룰렛 돌리기', 'main', spin));
    lead.setAttribute('aria-live', 'polite');
    d.append(title, lead, box, go, close, odds);
    d.addEventListener('close', () => { d.remove(); draw(); });
    let busy = false;
    d.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
    function spin() {
      wake(); busy = true; go.disabled = close.disabled = true; lead.textContent = '두근두근, 어디에 멈출까요?';
      member.spin().then(r => {
        canSpin = false; balance = r.balance;
        const slot = r.won ? 0 : 1 + Math.floor(Math.random() * 4);
        const g = box.querySelector('svg g'), turn = 360 * 6 - slot * 72 + (Math.random() * 40 - 20), ms = calm ? 300 : 4600;
        g.style.transformOrigin = '100px 100px'; g.style.transition = 'transform ' + ms + 'ms cubic-bezier(.12,.7,.12,1)';
        g.getBoundingClientRect(); g.style.transform = 'rotate(' + turn + 'deg)';
        setTimeout(() => {
          busy = false; close.disabled = false;
          credits.setWallet(r.balance, false);
          if (r.won) {
            title.textContent = '당첨! 축하합니다!'; title.className = 'win'; lead.textContent = '타로 보기권 1장을 드려요.'; lead.className = 'word prize'; jackpot(d);
            go.replaceWith(shine(btn('지금 타로 보러 가기 →', 'main', () => { d.close(); document.getElementById('open-daily')?.click(); })));
          } else {
            const list = WORDS[slot];
            title.textContent = SLOTS[slot][0] + ' 한마디'; lead.className = 'word';
            lead.textContent = list[Math.floor(Math.random() * list.length)];
            go.replaceWith(make('p', '내일 또 한 번 돌릴 수 있어요.'));
          }
        }, ms + 250);
      }).catch(e => { busy = false; go.disabled = close.disabled = false; lead.textContent = '연결이 잠시 끊겼어요. 다시 눌러 주세요. (안내 번호: ' + (e?.status || '연결') + ')'; });
    }
    document.body.append(d); d.showModal();
  }
  /* 보기권을 다 쓴 손님도 갈 곳이 있게: 룰렛과 결제 전에 볼 수 있는 화면들 */
  function draw() {
    bar.querySelectorAll('.lucky,.lucky-done,.ways').forEach(n => n.remove());
    const n = Math.floor(balance / 100), info = bar.querySelector('p:not(.hello)');
    if (info) info.textContent = n ? '타로 보기권 ' + n + '장이 있어요. 아래 "오늘의 타로"를 누르세요.' : '타로 보기권을 이미 쓰셨어요.';
    if (canSpin) bar.append(btn('오늘의 행운 룰렛 돌리기', 'lucky first', open));
    else if (canSpin === false) bar.append(make('p', '오늘 룰렛은 돌리셨어요. 내일 또 오세요!', 'lucky-done'));
    if (!n) {
      const ways = make('div', '', 'ways');
      ways.append(make('p', '결제 전에도 볼 수 있어요'),
        btn('내 사주 미리보기', '', () => { location.href = '../index.html#teachers'; }),
        btn('투자 체질 미리보기', '', () => { location.href = '../money/index.html'; }),
        btn('타로 카드 도감 78장', '', () => document.querySelector('[data-open-guide]')?.click()));
      bar.append(ways);
    }
    const daily = document.getElementById('daily-roulette-go');
    if (daily) daily.hidden = !(canSpin && !n);
  }
  document.getElementById('daily-roulette-go')?.addEventListener('click', open);
  window.addEventListener('saju-roulette-open', () => { if (canSpin !== false) open(); });
  window.addEventListener('saju-member-shown', e => {
    balance = e.detail; draw();
    member.rouletteStatus().then(s => { canSpin = !!s.can_spin; draw(); }).catch(() => {});
  });
  window.addEventListener('saju-wallet', e => { if (e.detail === balance) return; balance = e.detail; draw(); });
})();
