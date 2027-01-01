/* 첫 입장 인사 (2026-12-24 우석님 지시): 처음 온 손님에게 이름부터 묻고 메뉴판으로 잇는다.
   이름은 이 기기에만 저장하고, 건너뛰면 다시 묻지 않는다. */
(() => {
  'use strict';
  const KEY = 'sajudosa-call-name', menu = document.querySelector('.pick-menu');
  if (!menu || !window.HTMLDialogElement) return;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return ''; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch {} };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const css = el('style');
  css.textContent = `
  html body .hello-line{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;margin:0;padding:16px 12px 0;color:#fff;font:900 22px/1.35 "Pretendard","Malgun Gothic",sans-serif;text-align:center;word-break:keep-all}
  html body .hello-line button{padding:6px 2px;border:0;background:none;color:#fff;font:600 14px/1.2 "Pretendard","Malgun Gothic",sans-serif;text-decoration:underline;cursor:pointer}
  html body .hello-line .state{flex-basis:100%;color:#fff;font-size:16px;font-weight:700}
  html body .hello-line a.state{flex:0 1 auto;margin:6px auto 2px;padding:12px 30px;border:1.5px solid #fff3c0;border-radius:99px;background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.1) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400);box-shadow:inset 0 -6px 12px rgba(0,0,0,.16),0 6px 14px rgba(0,0,0,.35);color:#2a1604;font-size:19px;font-weight:900;text-decoration:none}
  #hello,#hello *{box-sizing:border-box}
  @media (max-height:700px){html body #hello .in img,html body #hello .in p{display:none}}
  html body #hello{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:#17171c;font-family:"Pretendard","Malgun Gothic",sans-serif;text-align:center;word-break:keep-all}
  html body #hello[open]{display:flex;flex-direction:column;align-items:center}
  #hello .in{flex:1 0 auto;width:100%;max-width:520px;padding:clamp(10px,2vh,40px) 22px 4px;overflow-y:auto}
  #hello img{display:block;width:140px;height:auto;margin:0 auto 10px}
  html body #hello h2{margin:0 0 8px;color:#17171c;font-family:inherit;font-size:28px;font-weight:900;line-height:1.35;letter-spacing:-.02em}
  #hello p{margin:0 0 10px;color:#5b5b66;font-size:17px;line-height:1.55}
  #hello input{display:block;width:100%;min-height:56px;padding:12px;border:2px solid #d3d3dc;border-radius:18px;background:#fff;color:#17171c;font:800 24px/1.3 "Pretendard","Malgun Gothic",sans-serif;text-align:center}
  #hello input:focus{border-color:#7a4bea;outline:3px solid rgba(122,75,234,.2)}#hello input::placeholder{color:#b5b5c0;font-weight:600}
  #hello .foot{width:100%;max-width:520px;padding:10px 22px calc(12px + env(safe-area-inset-bottom))}
  #hello .go{display:block;width:100%;min-height:52px;border:1.5px solid #fff;border-radius:99px;background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.1) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400);box-shadow:inset 0 -8px 15px rgba(0,0,0,.16),0 8px 18px rgba(40,20,70,.24);color:#2a1604;font:900 21px/1.3 "Pretendard","Malgun Gothic",sans-serif;cursor:pointer}
  #hello .skip{display:block;margin:0 auto;min-height:36px;padding:4px 20px;border:0;background:none;color:#5b5b66;font:700 17px/1.2 "Pretendard","Malgun Gothic",sans-serif;text-decoration:underline;cursor:pointer}`;
  document.head.append(css);

  function greet() {
    document.querySelector('.hello-line')?.remove();
    const name = read();
    const line = el('div', 'hello-line');
    if (name && name !== '-') {
      const change = el('button', '', '이름 바꾸기');
      change.type = 'button'; change.addEventListener('click', ask);
      line.append(el('span', '', name + (/님$/.test(name) ? '' : '님') + ', 무엇을 볼까요?'), change);
    }
    /* 로그인했는지 첫 화면에서 바로 알 수 있게 한다 (2026-12-24) */
    let member = false; try { member = !!localStorage.getItem('sajudosa-member-v1'); } catch {}
    if (member) line.append(el('span', 'state', '로그인되어 있어요'));
    else { const a = el('a', 'state', '가입 · 로그인'); a.href = 'tarot/index.html?login=1'; line.append(a); }
    /* 2026-12-29 우석님: 로그인 표시는 노란 상자 위로 */
    document.querySelector('.hello-top')?.remove();
    const banner = document.getElementById('gift-banner');
    if (banner) { const top = el('div', 'hello-line hello-top'); top.append(line.querySelector('.state')); banner.before(top); }
    menu.before(line);
  }
  function ask() {
    const d = el('dialog'), box = el('div', 'in'), foot = el('div', 'foot'), logo = el('img'), h = el('h2', '', '무슨 이름으로 불러드릴까요?'), input = el('input'), go = el('button', 'go', '시작하기'), skip = el('button', 'skip', '건너뛰기');
    d.id = 'hello'; h.id = 'hello-title'; d.setAttribute('aria-labelledby', h.id);
    logo.src = 'assets/brand/logo-main-black.png'; logo.alt = '사주도사.com';
    input.type = 'text'; input.lang = 'ko'; input.inputMode = 'text'; input.autocapitalize = 'off'; input.spellcheck = false; input.maxLength = 20; input.placeholder = '예: 홍길동'; input.autocomplete = 'off'; input.setAttribute('aria-label', '불러 드릴 이름');
    const old = read(); if (old && old !== '-') input.value = old;
    go.type = skip.type = 'button';
    const done = v => { save(v || read() || '-'); d.close(); };
    go.addEventListener('click', () => { const v = input.value.trim(); if (v) done(v); else input.focus(); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) go.click(); });
    skip.addEventListener('click', () => done(''));
    d.addEventListener('cancel', e => { e.preventDefault(); done(''); });
    d.addEventListener('close', () => { d.remove(); document.documentElement.style.overflow = ''; greet(); scrollTo(0, 0); });
    box.append(logo, h, el('p', '', '별명도 좋아요. 이름은 이 기기에만 저장돼요.'), input); foot.append(go, skip); if (window.SajuSiki) foot.append(window.SajuSiki.scene('home', ['이리로 오세요.', '좋은 말만은', '안 해.'])); d.append(box, foot);
    // 2026-12-27 우석님: 이름 묻는 창의 시키도 걷는 그림 (움직임 줄이기 설정이면 서 있는 그림)
    const walk = foot.querySelector('.siki-portrait');
    if (walk) {
      // 시키를 누르면 이름 창을 닫고 바로 오늘의 타로
      walk.style.cursor = 'pointer'; walk.alt = '시키 · 누르면 오늘의 운세 타로';
      walk.addEventListener('click', () => { done(''); location.href = '/tarot/index.html?today=1'; });
    }
    if (walk && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      walk.src = new URL('siki-walk.webp?v=20261227-big', walk.src).href;
      for (const [k, v] of [['width', 'auto'], ['height', 'clamp(190px,max(calc(100dvh - 440px),min(270px,calc(100dvh - 370px))),380px)'], ['aspect-ratio', 'auto'], ['max-width', '100%']]) walk.style.setProperty(k, v, 'important');
    }
    document.body.append(d); document.documentElement.style.overflow = 'hidden'; d.showModal();
    /* 2027-01-02 우석님: 이름 칸을 여러 번 눌러야 커서가 나오던 문제.
       손가락으로 쓰는 화면은 칸이 미리 선택돼 있으면 눌러도 자판이 안 올라오므로 제목에 두고, 첫 터치에 칸이 선택되게 한다.
       컴퓨터는 창이 늦게 앞으로 나와도 커서가 바로 보이게 다시 선택한다. 칸 둘레를 눌러도 이름 칸이 선택된다. */
    const touch = matchMedia('(pointer:coarse)').matches, type = () => { if (d.open) input.focus({ preventScroll: true }); };
    h.tabIndex = -1; h.style.outline = 'none';
    if (touch) h.focus({ preventScroll: true });
    else { type(); addEventListener('focus', type); d.addEventListener('close', () => removeEventListener('focus', type)); }
    box.addEventListener('click', e => { if (e.target !== input) type(); });
  }
  greet();
  (window.gateDone || Promise.resolve()).then(() => { if (!read() && !location.hash) ask(); }); // 궁궐 문 인트로 뒤에
})();
