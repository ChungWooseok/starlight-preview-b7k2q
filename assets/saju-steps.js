/* 사주 입력을 한 화면에 하나씩 묻는다 (2026-12-24 우석님 지시: 흰 바탕, 검은 글씨, 색깔 있는 보석 단추).
   계산·저장·결제 연결은 원래 입력 양식(#sajuForm)이 그대로 한다. 여기서는 답을 모아 그 양식에 넣고 보낸다. */
(() => {
  'use strict';
  /* money=true 는 투자 체질 화면(money/index.html). 이 기기에서만 계산하므로 동의를 묻지 않는다. */
  const money = !!document.getElementById('saju-form');
  const form = document.getElementById(money ? 'saju-form' : 'sajuForm'), W = window.SajuWheels, E = window.SajuEngine;
  if (!form || !E || (!W && !money) || !window.HTMLDialogElement) return;
  const $ = id => document.getElementById(id);
  const live = !!window.SAJU_CONFIG?.inicis?.enabled;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const p2 = n => String(n).padStart(2, '0');
  const nameBox = $(money ? 'money-name' : 'nameField');
  const teacher = money ? { name: '태산도사', portrait: '/assets/teacher-04-taesan.webp' } : (window.SAJUBOSAL_TEACHERS || {})[new URLSearchParams(location.search).get('teacher') || 'wolhyang'] || {};
  let called = ''; try { called = localStorage.getItem('sajudosa-call-name') || ''; } catch {}
  /* 첫 화면에서 부를 이름을 정한 손님에게는 이름을 다시 묻지 않는다 (2026-12-24 우석님 지시) */
  let known = !!called && called !== '-';
  const blank = { name: nameBox.value.trim() || (called === '-' ? '' : called), date: '', cal: '', leap: null, time: null, sex: '', place: '', plan: '', question: '', email: '', phone: '' }, A = { ...blank };

  const css = el('style');
  css.textContent = `
  #saju-steps,#saju-steps *{box-sizing:border-box}
  html body #saju-steps{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:#17171c;font-family:"Pretendard","Malgun Gothic",sans-serif;word-break:keep-all;overflow:hidden}
  html body #saju-steps[open]{display:flex;flex-direction:column;align-items:center}
  #saju-steps .top{display:grid;grid-template-columns:52px 1fr 52px;align-items:center;width:100%;max-width:520px;padding:8px 6px 0}
  #saju-steps .top button{width:52px;height:52px;border:0;background:none;color:#17171c;font-size:28px;line-height:1;cursor:pointer}
  #saju-steps .top b{text-align:center;font-size:17px;font-weight:800}
  #saju-steps .bar{width:calc(100% - 44px);max-width:476px;height:7px;margin:6px 0 0;border-radius:9px;background:#ececf1;overflow:hidden}
  #saju-steps .bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ffb52e,#e8407f,#7a4bea);transition:width .25s}
  #saju-steps .body{flex:0 1 auto;width:100%;max-width:520px;overflow-y:auto;padding:clamp(20px,4vh,60px) 22px 4px}
  /* 2026-12-28 13:56 KST 다트: 원본 도사 사진 전체를 기존 92px보다 두 배 이상 크게 표시. */
  #saju-steps .face{display:block;width:clamp(184px,48vw,224px);max-width:100%;height:auto;margin:0 auto 22px;border-radius:12px;object-fit:contain;box-shadow:0 0 0 3px #fff,0 0 0 5px #e6c566,0 8px 18px rgba(0,0,0,.18)}
  #saju-steps h2{margin:0 0 8px;color:#17171c;font-family:inherit;font-size:27px;font-weight:900;line-height:1.35;letter-spacing:-.02em;text-align:center;outline:none}
  #saju-steps p{margin:0 0 16px;color:#5b5b66;font-size:17px;line-height:1.55;text-align:center}
  #saju-steps .err{min-height:26px;margin:12px 0 0;color:#c4212f;font-weight:700}
  #saju-steps :is(input[type=text],input[type=email],input[type=tel],textarea,select){display:block;width:100%;min-height:64px;margin:0;padding:12px 14px;border:2px solid #d3d3dc;border-radius:18px;background:#fff;color:#17171c;-webkit-text-fill-color:#17171c;font:800 24px/1.3 "Pretendard","Malgun Gothic",sans-serif;text-align:center;appearance:none}
  #saju-steps textarea{min-height:130px;font-size:19px;font-weight:600;text-align:left;resize:none}
  #saju-steps :is(input,textarea,select):focus{border-color:#7a4bea;outline:3px solid rgba(122,75,234,.2)}
  #saju-steps .why{margin:0 0 18px;padding:15px 16px;border-radius:18px;background:#f1ecff;color:#2a1a4a;font-size:18px;line-height:1.55;font-weight:600;word-break:keep-all}#saju-steps .why b{display:block;margin-bottom:4px;color:#6a34e0;font-size:18px;font-weight:900}
  #saju-steps .abroad{display:flex;align-items:center;justify-content:center;gap:11px;min-height:58px;margin:18px 0 0;padding:8px 14px;border:2px solid #cfcbdc;border-radius:18px;background:#fff;color:#1f1a33;font-size:18px;font-weight:800;cursor:pointer;word-break:keep-all}#saju-steps .abroad:has(:checked){border-color:#6a34e0;background:#f1ecff}#saju-steps .abroad input{flex:none;width:26px;height:26px;min-height:0;margin:0;padding:0;accent-color:#6a34e0}#saju-steps [hidden]{display:none!important}
  #saju-steps ::placeholder{color:#b5b5c0;-webkit-text-fill-color:#b5b5c0;font-weight:600}
  #saju-steps label.field{display:block;margin:0 0 16px;font-size:17px;font-weight:800}
  #saju-steps label.field>:is(input,select){margin-top:7px}
  #saju-steps .two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0 14px}
  #saju-steps .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;margin:16px 0 0}
  html body #saju-steps .region-detail select{-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;width:100%!important;min-height:66px!important;padding:12px 48px!important;border:2px solid #5560ee!important;border-radius:999px!important;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='14'%3E%3Cpath d='M2 2l9 9 9-9' fill='none' stroke='%23fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 22px center padding-box,linear-gradient(180deg,rgba(255,255,255,.62) 0,rgba(255,255,255,.52) 14%,rgba(255,255,255,.2) 50%,transparent 50.5%) padding-box,linear-gradient(90deg,#7a4bff,#2492f5) border-box!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.42),0 12px 14px -4px rgba(0,0,0,.4),0 20px 22px -8px rgba(0,0,0,.26)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 3px rgba(30,10,70,.65)!important;font-weight:800!important;font-size:21px!important;text-align:center!important;text-align-last:center!important;cursor:pointer!important;margin-bottom:8px!important}html body #saju-steps .region-detail select :is(option,optgroup){background:#fff;color:#17171c;-webkit-text-fill-color:#17171c;text-shadow:none}#saju-steps .region-detail{margin:16px 0}#saju-steps .region-detail[hidden]{display:none!important}#saju-steps .chips button[aria-pressed=true]{background:#7952d4;color:#fff;border-color:#6742bc}#saju-steps .chips button{min-height:46px;padding:8px 17px;border:1.5px solid #d3d3dc;border-radius:99px;background:#fff;color:#17171c;font:700 17px/1.2 "Pretendard","Malgun Gothic",sans-serif;cursor:pointer}
  #saju-steps .gem{--c:#ffd633,#f0a400;display:block;width:100%;min-height:62px;padding:12px 14px;border:1.5px solid rgba(255,255,255,.85);border-radius:99px;background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.1) 46%,transparent 52%),linear-gradient(180deg,var(--c));box-shadow:inset 0 -8px 15px rgba(0,0,0,.16),0 8px 18px rgba(40,20,70,.24);color:#fff;font:900 21px/1.3 "Pretendard","Malgun Gothic",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.55);cursor:pointer}
  #saju-steps .gem.gold{color:#2a1604;text-shadow:none}
  #saju-steps .gem.blue{--c:#3c8bff,#1444b0}#saju-steps .gem.rose{--c:#ff5c9a,#b0144f}#saju-steps .gem.green{--c:#2fc48d,#0a7450}#saju-steps .gem.violet{--c:#9a66ff,#4c1fb0}
  #saju-steps .two .gem{min-height:112px;border-radius:26px;font-size:25px}
  #saju-steps .gem small{display:block;font-size:16px;font-weight:700}
  #saju-steps .gem.on{outline:4px solid #17171c;outline-offset:3px}
  #saju-steps .gem:active{transform:translateY(2px)}
  #saju-steps .gem:focus-visible{outline:4px solid #17171c;outline-offset:3px}
  #saju-steps .foot .gem+.gem{margin-top:12px}
  #saju-steps .stack{display:grid;gap:12px}
  #saju-steps .gem.big{min-height:84px;font-size:25px}#saju-steps .gem.big small{font-size:15px}
  #saju-steps .fix{min-height:46px;border:0;background:none;color:#5b5b66;font:700 17px/1.2 "Pretendard","Malgun Gothic",sans-serif;text-decoration:underline;cursor:pointer}
  #saju-steps .foot{width:100%;max-width:520px;padding:10px 22px calc(16px + env(safe-area-inset-bottom))}
  #saju-steps .shade{position:absolute;inset:0;z-index:2;background:rgba(15,10,30,.5);animation:stFade .2s}
  #saju-steps .sheet{position:absolute;z-index:3;left:50%;bottom:0;width:100%;max-width:520px;max-height:92%;overflow-y:auto;padding:26px 22px calc(18px + env(safe-area-inset-bottom));border-radius:30px 30px 0 0;background:#fff;box-shadow:0 -12px 40px rgba(0,0,0,.25);transform:translateX(-50%);animation:stUp .28s cubic-bezier(.2,.8,.2,1)}
  @keyframes stUp{from{transform:translate(-50%,100%)}}@keyframes stFade{from{opacity:0}}
  @media(prefers-reduced-motion:reduce){#saju-steps .sheet,#saju-steps .shade{animation:none}}
  #saju-steps .sheet h2{font-size:24px}
  #saju-steps dl{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;margin:0 0 16px;padding:15px 16px;border-radius:18px;background:#f5f4f9;font-size:17px;line-height:1.45}
  #saju-steps dt{color:#6b6b77}#saju-steps dd{margin:0;font-weight:800;text-align:right}
  #saju-steps .terms{margin:0 0 16px;padding:0;list-style:none;font-size:17px;line-height:1.45}
  #saju-steps .terms li{display:flex;gap:10px;align-items:center;padding:9px 2px;border-bottom:1px solid #ececf1}
  #saju-steps .terms span{flex:1}
  #saju-steps .terms a{flex:none;padding:6px 0;color:#5b5b66;font-size:15px;text-decoration:underline}
`;
  /* 2027-01-02 우석님: 잘되는 곳처럼 모든 입력 화면을 같은 모양으로. 도사 얼굴이 화면을 채우고, 아래에서 한 가지씩 묻는다 (2027/ny.css 와 같은 모양). */
  const SCENE = { wolha: 'love', cheongun: 'work', wolhyang: 'family', taesan: 'wealth', cheonsu: 'life', cheongi: '2027' };
  const key = money ? 'taesan' : new URLSearchParams(location.search).get('teacher') || 'wolhyang';
  css.textContent += `
  html body #saju-steps{background:#0b1026;color:#fff}
  #saju-steps .scene{position:absolute;top:0;left:50%;width:100%;max-width:520px;height:100%;object-fit:cover;object-position:50% 0;transform:translateX(-50%)}
  #saju-steps::after{content:"";position:absolute;inset:0;background:linear-gradient(#0b102699,transparent 16%,transparent 24%,#0b1026d9 52%,#0b1026f2 74%);pointer-events:none}
  #saju-steps.long::after{background:#0b1026d9}
  #saju-steps :is(.top,.bar,.body,.foot){position:relative;z-index:1}
  #saju-steps .top button,#saju-steps .top b{color:#fff;text-shadow:0 1px 4px #000}
  #saju-steps .bar{background:#fff3}#saju-steps .bar i{background:#ffd98a}
  #saju-steps .body{margin-top:auto;padding:12px 20px 4px}
  #saju-steps .who{display:table;margin:0 auto 8px;padding:5px 18px;border-radius:99px;background:#ffd98a;color:#3b2208;font-size:16px;font-weight:800}
  #saju-steps .body h2{color:#fff;font:700 25px/1.45 "Noto Serif KR",serif;text-shadow:0 2px 8px #000}
  #saju-steps .body p{color:#f3effc;text-shadow:0 1px 5px #000}
  #saju-steps .body .err{color:#ffd0c8}
  #saju-steps .body label.field{color:#fff}
  #saju-steps .body .why{padding:13px 16px;border:1.5px solid #ffd98a99;background:#141a3ae6;color:#fff;font-size:17px;text-shadow:none}#saju-steps .body .why b{color:#ffd98a}
  #saju-steps .body .abroad{border:0;background:none;color:#fff;min-height:48px;margin-top:10px}#saju-steps .body .abroad:has(:checked){background:#ffffff1f}
  #saju-steps .body .fix{color:#fff}
  #saju-steps .chips button{min-height:46px;padding:8px 15px;border:1.5px solid #ffd98a;border-radius:99px;background:#141a3ae6;color:#fff;font:700 17px/1.2 "Pretendard","Malgun Gothic",sans-serif;cursor:pointer}
  #saju-steps .chips button[aria-pressed=true]{background:#a3152f}
  #saju-steps .body .gem{border:1.5px solid #ffd98a;border-radius:18px;background:#141a3ae6;box-shadow:none;color:#fff;font-weight:700;text-shadow:none}
  #saju-steps .body .two .gem{min-height:84px}#saju-steps .body .gem small{color:#ffe2a0;font-weight:600}
  #saju-steps .body .gem.on,#saju-steps .body .gem:active{background:#a3152f;outline:0}
  #saju-steps .foot .gem{border:1.5px solid #ffd9a0;background:linear-gradient(180deg,#ffffff85,#ffffff1f 47%,transparent 51%),linear-gradient(90deg,#e8443a,#b80f3a);color:#fff;font-weight:800;text-shadow:0 1px 3px #0008}
  #saju-steps .foot .gem.violet{min-height:46px;border:0;background:none;box-shadow:none;font-size:18px;font-weight:600;text-decoration:underline}
  #saju-steps :is(.gem,.chips button):focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
  #saju-steps :is(.shade,.sheet){z-index:5}#saju-steps .sheet{background:#fffaf0;color:#2b2030}
  @media(max-height:690px){#saju-steps .body h2{font-size:22px}}
`;
  document.head.append(css);

  const box = el('dialog'); box.id = 'saju-steps';
  const top = el('div', 'top'), back = el('button', '', '←'), exit = el('button', '', '✕'), bar = el('div', 'bar'), fill = el('i');
  back.type = exit.type = 'button'; back.setAttribute('aria-label', '이전'); exit.setAttribute('aria-label', '닫기');
  const who = el('b', '', teacher.name || '사주도사');
  top.append(back, who, exit); bar.append(fill);
  const body = el('div', 'body'), foot = el('div', 'foot');
  box.append(top, bar, body, foot);
  if (SCENE[key]) { const pic = el('img', 'scene'); pic.src = '/' + SCENE[key] + '/dosa.jpg'; pic.alt = ''; box.prepend(pic); }

  const err = el('p', 'err'); err.setAttribute('role', 'alert');
  const say = t => { err.textContent = t; return false; };
  const gem = (text, cls, run, small) => { const b = el('button', 'gem ' + cls, text); b.type = 'button'; if (small) b.append(el('small', '', small)); b.addEventListener('click', run); return b; };
  const input = (type, value, hint, max) => { const n = el('input'); n.type = type; n.value = value; n.placeholder = hint; n.maxLength = max; n.autocomplete = 'off'; n.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); foot.querySelector('.gem')?.click(); } }); return n; };
  // 2026-12-26 우석님: 단계별 이름·지역·고민 입력도 한글 우선, 필요할 때 영문 전환.
  function koreanInput(n, kind, update) {
    n.lang = 'ko'; n.inputMode = 'text';
    const label = ({name:'이름',region:'지역',question:'고민'})[kind];
    const toggle = el('button','fix','영문 '+label+' 입력');
    toggle.type = 'button'; toggle.dataset.inputKind = kind; toggle.setAttribute('aria-pressed','false');
    if (window.SajuHangulInput) window.SajuHangulInput.bind(n,toggle);
    else toggle.hidden = true;
    n.addEventListener('input',update);
    n.addEventListener('saju-hangul-input',update);
    return toggle;
  }
  const ymd = () => [+A.date.slice(0, 4), +A.date.slice(4, 6), +A.date.slice(6, 8)];
  const hasLeap = () => { const [y, m] = ymd(); return A.cal === 'lunar' && E.lunarToSolar(y, m, 1, true).ok; };
  function choose(key, items) {
    const two = el('div', 'two');
    items.forEach(([v, t, cls, small]) => { const b = gem(t, cls + (A[key] === v ? ' on' : ''), () => { A[key] = v; next(); }, small); two.append(b); });
    return two;
  }

  /* 2026-12-27 다트: 방향키로 선택지를 이동하고 Enter/Space로 확정. */
  const pickButtons = () => Array.from(body.querySelectorAll('.gem:not(:disabled)'));
  box.addEventListener('keydown', e => {
    if (!STEPS[at]?.pick || box.querySelector('.sheet') || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const buttons = pickButtons(), i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const move = {ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if (!move) return;
    e.preventDefault();
    buttons[(i + move + buttons.length) % buttons.length].focus();
  });

  const STEPS = [
    { title: '무슨 이름으로 불러드릴까요?', sub: '결과지에 이 이름으로 불러 드려요.', face: true, when: () => !known,
      draw() { const n = input('text', A.name, '예: 홍길동', 20); n.setAttribute('aria-label', '이름'); const toggle = koreanInput(n,'name',() => { A.name = n.value.trim(); }); body.append(n,toggle); },
      check() { if (!A.name) return say('이름이나 별명을 적어 주세요.'); if (!called) try { localStorage.setItem('sajudosa-call-name', A.name); } catch {} return true; } },
    { title: () => A.name + (/님$/.test(A.name) ? '' : '님') + ', 생년월일을 알려 주시겠어요?', face: () => known, sub: '숫자 여덟 개만 누르세요. 예: 19650315',
      draw() {
        const show = d => d.length <= 4 ? d : d.length <= 6 ? d.slice(0, 4) + '.' + d.slice(4) : d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6);
        const n = input('text', show(A.date), '1965.03.15', 10); n.inputMode = 'numeric'; n.setAttribute('aria-label', '생년월일 여덟 자리');
        n.addEventListener('input', () => { const d = n.value.replace(/\D/g, '').slice(0, 8); if (d !== A.date) A.leap = null; A.date = d; n.value = show(d); err.textContent = ''; }); body.append(n);
        if (known) { const c = el('div', 'chips'), b = el('button', '', '다른 분을 볼래요 · 이름 바꾸기'); b.type = 'button'; b.addEventListener('click', () => { known = false; A.name = ''; at = 0; history.replaceState({ sajuStep: 0, saju: { ...A } }, ''); draw(); }); c.append(b); body.append(c); }
      },
      check() {
        if (A.date.length !== 8) return say('여덟 자리를 모두 눌러 주세요. 예: 19650315');
        const [y, m, d] = ymd(), now = new Date();
        if (y < 1900 || y > now.getFullYear()) return say('태어난 해를 다시 확인해 주세요.');
        if (m < 1 || m > 12 || d < 1 || d > 31) return say('월과 일을 다시 확인해 주세요.');
        return true;
      } },
    /* 2026-12-24 우석님 지시: 양력·음력과 평달·윤달을 한 화면에서 모두 확인한다 */
    { title: '양력인가요, 음력인가요?', sub: '방금 적으신 생일이 어느 쪽인지 골라 주세요. 음력인데 잘 모르시면 평달을 고르세요.', pick: true,
      draw() {
        const list = el('div', 'stack');
        [['solar', false, '양력', 'gold', '달력에 크게 적힌 날짜'], ['lunar', false, '음력 평달', 'green', '음력 생일은 대부분 평달이에요'], ['lunar', true, '음력 윤달', 'rose', '같은 달이 한 번 더 있던 해의 둘째 달']].forEach(([cal, leap, t, cls, small]) =>
          list.append(gem(t, cls + (A.cal === cal && !!A.leap === leap ? ' on' : ''), () => { A.cal = cal; A.leap = leap; next(); }, small)));
        body.append(list);
      },
      check() {
        if (!A.cal) return say('하나를 골라 주세요.');
        const [y, m, d] = ymd();
        if (A.cal === 'solar') { const t = new Date(Date.UTC(y, m - 1, d)); if (t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return say('양력 달력에 없는 날짜예요. 이전으로 가서 고쳐 주세요.'); if (t > new Date()) return say('아직 오지 않은 날짜예요. 이전으로 가서 고쳐 주세요.'); return true; }
        if (A.leap && !hasLeap()) {
          const had = [...Array(12).keys()].map(i => i + 1).find(i => E.lunarToSolar(y, i, 1, true).ok);
          return say(y + '년에는 윤' + m + '월이 없었어요. ' + (had ? '그해 윤달은 ' + had + '월이에요. ' : '') + '음력 평달인지 확인해 주세요.');
        }
        const c = E.lunarToSolar(y, m, d, A.leap);
        if (!c.ok) return say('그 달에는 ' + d + '일이 없어요. 날짜나 평달·윤달을 다시 확인해 주세요.');
        return new Date(Date.UTC(c.y, c.m - 1, c.d)) <= new Date() || say('아직 오지 않은 날짜예요. 이전으로 가서 고쳐 주세요.');
      } },
    { title: '태어난 시간은요?', sub: '모르셔도 괜찮아요.',
      draw() {
        const pickList = (name, from, to, fmt, value) => { const l = el('label', 'field', name), s = el('select'); s.append(new Option('선택', '')); for (let i = from; i <= to; i++) s.append(new Option(fmt(i), i)); s.value = value; l.append(s); return [l, s]; };
        const t = A.time ? A.time.split(':') : ['', ''];
        const [hl, h] = pickList('시', 0, 23, i => (i < 12 ? '오전 ' : '오후 ') + (i % 12 || 12) + '시', t[0] === '' ? '' : +t[0]);
        const [ml, m] = pickList('분', 0, 59, i => p2(i) + '분', t[1] === '' ? '' : +t[1]);
        const put = () => { if (h.value !== '' && m.value === '') m.value = '0'; A.time = h.value === '' ? null : p2(h.value) + ':' + p2(m.value || 0); err.textContent = ''; };
        h.addEventListener('change', put); m.addEventListener('change', put);
        const two = el('div', 'two'); two.append(hl, ml);
        body.append(two);
      },
      afterNext() { foot.append(gem('시간을 몰라요', 'violet', () => { A.time = ''; next(); })); },
      check: () => A.time !== null ? true : say('시간을 고르거나 "시간을 몰라요"를 눌러 주세요.') },
    { title: '성별을 알려 주세요', sub: '운이 흐르는 방향을 계산할 때 써요.', pick: true,
      draw() { body.append(choose('sex', [['male', '남자', 'blue'], ['female', '여자', 'rose']])); }, check: () => A.sex ? true : say('하나를 골라 주세요.') },
    { title: '어디에서 태어나셨어요?', sub: '', long: true, when: () => !money || A.time !== '', /* 2026-12-25 우석님 지시: 왜 묻는지 모르는 손님이 많으니 이유를 크게 알린다 */
      draw() {
        const n = input('text', A.place, '예: 제주', 40), note = el('p'); n.setAttribute('aria-label', '태어난 지역'); note.style.margin = '12px 0 0';
        const look = () => { A.place = n.value.trim(); const hit = A.place && window.SajuPlaces?.lookup(A.place); note.textContent = !A.place ? '' : hit ? '확인했어요: ' + hit.name : '어느 곳인지 찾지 못했어요. "전남 고흥"처럼 도와 시·군을 함께 적어 주세요.'; err.textContent = ''; };
        const toggle = koreanInput(n,'region',look);
        const chips = el('div', 'chips'), detail = el('label', 'field region-detail', '시·군·구 선택'), sel = el('select');
        sel.setAttribute('aria-label', '시·군·구 선택');
        detail.append(sel); detail.hidden = true;
        const regions = [['서울','서울특별시'],['부산','부산광역시'],['대구','대구광역시'],['인천','인천광역시'],['광주','광주광역시'],['대전','대전광역시'],['울산','울산광역시'],['세종','세종특별자치시'],['경기도','경기도'],['강원도','강원특별자치도'],['충청도','충청북도','충청남도'],['전라도','전북특별자치도','전라남도'],['경상도','경상북도','경상남도'],['제주','제주특별자치도']];
        const places = window.SajuPlaces?.list || [];
        // 2026-12-28 다트: 큰 지역을 먼저 고르고 기존 시차 계산용 도시 목록에서 세부 지역을 선택한다.
        const setRegion = (region, button) => {
          for (const b of chips.children) b.setAttribute('aria-pressed', String(b === button));
          sel.replaceChildren(new Option('시·군·구를 선택해 주세요', ''));
          for (const prov of region.slice(1)) {
            const rows = places.filter(p => p.prov === prov && p.own);
            const group = el('optgroup'); group.label = prov;
            const base = places.find(p => p.prov === prov && !p.own);
            if (base) group.append(new Option(prov === '제주특별자치도' ? '제주시' : '시·군·구 모름 / '+region[0], base.name));
            for (const p of rows.slice().sort((x,y)=>x.own.localeCompare(y.own,'ko'))) group.append(new Option(p.own,p.name));
            if (group.children.length) sel.append(group);
          }
          n.value = ''; look();
          if (sel.options.length <= 2 && sel.options.length > 1) { n.value = sel.options[1].value; look(); detail.hidden = true; }
          else { detail.hidden = false; }
        };
        regions.forEach(region => { const b = el('button', '', region[0]); b.type = 'button'; b.setAttribute('aria-pressed','false'); b.addEventListener('click', () => setRegion(region,b)); chips.append(b); });
        sel.addEventListener('change', () => { n.value = sel.value; look(); });
        const why = el('p'); why.className = 'why'; why.append(el('b', '', '왜 여쭤보나요?'), '태어난 곳마다 해 뜨는 시간이 조금씩 달라요. 정확한 시를 계산하려고 여쭤봅니다.');
        const abroad = el('label', 'abroad'), ck = el('input'); ck.type = 'checkbox'; ck.checked = A.place === '외국'; abroad.append(ck, el('span', '', '외국인이에요 (외국에서 태어났어요)'));
        const flip = () => { [n, toggle, note, chips].forEach(x => { x.hidden = ck.checked; }); detail.hidden = ck.checked || sel.options.length <= 2; if (ck.checked) { A.place = '외국'; err.textContent = ''; } else { if (n.value === '외국') n.value = ''; look(); } };
        ck.addEventListener('change', flip); body.append(why, chips, detail, n, toggle, note, abroad); flip();
      },
      check: () => A.place ? true : say('태어난 지역을 적어 주세요.') },
    { title: '어떤 풀이로 볼까요?', sub: '', when: () => !money && !$('readingPlanSelect').hidden, pick: true,
      draw() { body.append(choose('plan', [['basic', '기본 풀이', 'blue', '24,900원'], ['premium', '종합 풀이', 'gold', '30,000원']])); if (window.SajuSiki) body.append(window.SajuSiki.scene('plan', ['24,900원 기본,', '30,000원 종합.', '딱 맞는 걸로 골라.'])); }, check: () => A.plan ? true : say('하나를 골라 주세요.') },
    { title: '결과지를 어디로 보내 드릴까요?', sub: '결과지를 다시 볼 수 있는 링크를 보내 드려요.', when: () => !money && live,
      draw() {
        const m = input('email', A.email, 'name@example.com', 120), t = input('tel', A.phone, '010-1234-5678', 13);
        m.addEventListener('input', () => { A.email = m.value.trim(); }); t.addEventListener('input', () => { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = A.phone = d.length <= 3 ? d : d.length <= 7 ? d.slice(0, 3) + '-' + d.slice(3) : d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7); });
        const a = el('label', 'field', '이메일'), b = el('label', 'field', '휴대전화 (선택)'); a.append(m); b.append(t); body.append(a, b);
      },
      check: () => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(A.email) ? say('이메일 주소를 다시 확인해 주세요.') : A.phone && !/^01[016789]-\d{3,4}-\d{4}$/.test(A.phone) ? say('휴대전화 번호를 다시 확인해 주세요.') : true },
    { title: '지금 가장 궁금한 것은요?', sub: '적지 않아도 됩니다.', when: () => !money, last: true,
      draw() { const n = el('textarea'); n.maxLength = 200; n.value = A.question; n.placeholder = '예: 내년에 가게를 옮겨도 될까요?'; n.setAttribute('aria-label', '궁금한 것'); const toggle = koreanInput(n,'question',() => { A.question = n.value; }); body.append(n,toggle); },
      check: () => true }
  ];
  const start = () => known ? 1 : 0;
  let at = start();
  const shown = () => STEPS.filter(s => !s.when || s.when());
  function draw() {
    const s = STEPS[at], all = shown();
    body.replaceChildren(); foot.replaceChildren(); err.textContent = '';
    fill.style.width = Math.round((all.indexOf(s) + 1) / all.length * 100) + '%';
    box.classList.toggle('long', !!s.long); body.append(el('span', 'who', teacher.name || '사주도사')); /* 얼굴은 바탕에 크게 나온다 */
    const h = el('h2', '', typeof s.title === 'function' ? s.title() : s.title); h.tabIndex = -1; body.append(h); if (s.sub) body.append(el('p', '', s.sub));
    s.draw(); body.append(err);
    if (!s.pick) foot.append(gem(s.last ? '입력 완료' : '다음', s.last ? 'rose' : 'gold', next));
    if (s.afterNext) s.afterNext();
    back.style.visibility = at > start() ? 'visible' : 'hidden';
    body.scrollTop = 0;
    if (s.pick) (body.querySelector('.gem.on') || pickButtons()[0] || h).focus({ preventScroll: true });
    else ((!matchMedia('(pointer:coarse)').matches && body.querySelector('input[type=text],textarea')) || h).focus({ preventScroll: true });
  }
  function next() {
    const s = STEPS[at];
    if (!s.check()) return;
    if (s === shown().at(-1)) { history.replaceState({ sajuStep: at, saju: { ...A } }, ''); return sheet(); }
    do at++; while (STEPS[at].when && !STEPS[at].when());
    history.pushState({ sajuStep: at, saju: { ...A } }, ''); draw();
  }
  const closeSheet = () => box.querySelectorAll('.shade,.sheet').forEach(n => n.remove());

  function sheet() {
    closeSheet();
    const [y, m, d] = ymd(), shade = el('div', 'shade'), s = el('div', 'sheet');
    s.setAttribute('role', 'group'); s.setAttribute('aria-label', '입력 확인과 동의');
    s.append(el('h2', '', A.name + (/님$/.test(A.name) ? '' : '님') + ', 맞는지 봐 주세요'));
    const dl = el('dl'), row = (k, v) => dl.append(el('dt', '', k), el('dd', '', v));
    row('생년월일', (A.cal === 'lunar' ? '음력 ' + (A.leap ? '윤달 ' : '평달 ') : '양력 ') + y + '년 ' + m + '월 ' + d + '일');
    if (A.cal === 'lunar') { const c = E.lunarToSolar(y, m, d, hasLeap() && A.leap); row('양력으로', c.y + '년 ' + c.m + '월 ' + c.d + '일'); }
    row('태어난 시간', A.time ? (+A.time.slice(0, 2) < 12 ? '오전 ' : '오후 ') + (+A.time.slice(0, 2) % 12 || 12) + '시 ' + A.time.slice(3) + '분' : '모름');
    row('성별', A.sex === 'male' ? '남자' : '여자'); if (!money || A.time) row('태어난 곳', A.place);
    const ul = el('ul', 'terms');
    const link = href => { const a = el('a', '', '보기'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
    [['[필수] 개인정보 수집·이용', 'policy.html#privacy'], ['[필수] 이용약관 및 환불 규정', 'policy.html#terms'], ['[선택] 매달 운세·할인 소식(광고) 메일로 받기', 'policy.html#privacy-2']].forEach(([t, h]) => { const li = el('li'); li.append(el('span', '', t), link(h)); ul.append(li); });
    /* 2026-12-24 우석님 지시: 체크칸 없이 한 번에 시작한다. 미리 체크는 동의로 인정받기 어려워, 단추 이름에 무엇에 동의하는지 적는다. */
    const go = money ? gem('입력 완료', 'rose', () => send(false, go)) : gem('전체 동의하고 시작하기', 'gold big', () => send(true, go), '선택인 소식·할인 메일 받기도 포함');
    const bad = el('p', 'err'); bad.setAttribute('role', 'alert');
    const stack = el('div', 'stack'); stack.append(go);
    if (!money) { const only = gem('필수만 동의하고 시작하기', 'violet', () => send(false, only)); stack.append(only); }
    const fix = el('button', 'fix', '← 적은 것을 고칠게요'); fix.type = 'button'; fix.addEventListener('click', closeSheet); stack.append(fix);
    s.append(dl, money ? el('p', '', '적으신 정보는 이 기기에서만 계산해요.') : ul, stack, bad); shade.addEventListener('click', closeSheet);
    box.append(shade, s);
    /* 2026-12-30 우석님: 확인 창은 바닥에 붙이지 않고 "입력 완료" 바로 아래(자리가 없으면 가운데) */
    const done = foot.querySelector('button');
    if (done) {
      const top0 = box.getBoundingClientRect().top, under = done.getBoundingClientRect().bottom - top0 + 16, h = s.offsetHeight, H = box.clientHeight;
      s.style.top = Math.max(8, under + h <= H - 8 ? under : (H - h) / 2) + 'px'; s.style.bottom = 'auto'; s.style.borderRadius = '30px';
    }
    go.focus({ preventScroll: true });
  }

  function sendMoney() {
    const [y, m, d] = ymd(), fire = n => n.dispatchEvent(new Event('change', { bubbles: true })), set = (id, v) => { const n = $(id); n.value = String(v); fire(n); };
    form.querySelector('[data-cal="' + A.cal + '"]').click(); form.querySelector('[data-sex="' + (A.sex === 'male' ? '남성' : '여성') + '"]').click();
    set('year', y); set('month', m); set('day', d); $('leap').checked = hasLeap() && A.leap === true;
    const un = $('time-unknown'); un.checked = !A.time; fire(un);
    if (A.time) { set('hour', +A.time.slice(0, 2)); set('minute', +A.time.slice(3)); }
    $('birth-place').value = A.time ? A.place : '';
    nameBox.value = A.name; history.pushState(null, '', '#result');
    form.requestSubmit ? form.requestSubmit() : $('submit-btn').click();
    if (!$('form-error').hidden) { history.replaceState({ sajuStep: at }, '', '#form'); box.querySelector('.sheet .err').textContent = $('form-error').textContent; }
  }
  function send(ad, go) {
    const label = [...go.childNodes];
    if (money) return sendMoney();
    let [y, m, d] = ymd(), cal = A.cal;
    /* 윤달 생일은 양력으로 바꿔 넣는다. 서버와 결과지에는 윤달 칸이 없어서, 이렇게 해야 끝까지 바른 날짜로 계산된다. */
    if (hasLeap() && A.leap) { const c = E.lunarToSolar(y, m, d, true); y = c.y; m = c.m; d = c.d; cal = 'solar'; }
    const set = (id, v) => { $(id).value = v; };
    const radio = (name, v) => { const r = form.querySelector('input[name="' + name + '"][value="' + v + '"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); };
    radio('calendar', cal); radio('gender', A.sex); if (A.plan) radio('readingPlan', A.plan);
    const un = $('unknownTime'); un.checked = !A.time; un.dispatchEvent(new Event('change', { bubbles: true }));
    const T = A.time ? { birthHour: +A.time.slice(0, 2), birthMinute: +A.time.slice(3) } : {};
    Object.entries({ birthYear: y, birthMonth: m, birthDay: d, ...T }).forEach(([k, v]) => { const st = W.state[k], i = st.values.indexOf(v); if (i >= 0) W.snapTo(st, st.cycle ? i + 2 * st.cycle : i, false); $(k).value = k === 'birthHour' || k === 'birthMinute' ? p2(v) : String(v); });
    set('nameField', A.name); set('birthPlace', A.place); set('questionField', A.question); set('orderEmail', A.email); set('orderPhone', A.phone);
    $('agreePrivacy').checked = $('agreeTerms').checked = true; $('agreeAd').checked = ad;
    go.disabled = true; go.textContent = '여는 중이에요';
    form.requestSubmit ? form.requestSubmit() : $('sajuSubmit').click();
    if ($('payStepWrap').hidden) { go.disabled = false; go.replaceChildren(...label); box.querySelector('.sheet .err').textContent = $('formStatus').textContent || '다시 눌러 주세요.'; }
  }

  const leave = () => { if (money) return $('go-intro').click(); location.href = $('returnLink')?.href || 'index.html#teachers'; };
  back.addEventListener('click', () => history.back());
  exit.addEventListener('click', leave);
  box.addEventListener('cancel', e => { e.preventDefault(); if (box.querySelector('.sheet')) closeSheet(); else if (at > start()) history.back(); else leave(); });
  document.body.append(box);
  const open = () => { if (!box.open) box.showModal(); document.documentElement.style.overflow = 'hidden'; closeSheet(); draw(); };
  const hide = () => { closeSheet(); if (box.open) box.close(); document.documentElement.style.overflow = ''; };
  if (money) {
    /* 화면 전환은 원래 페이지가 하고(body[data-screen]), 입력 차례가 되면 이 창을 덮는다. */
    let returning = false, first = true;
    const follow = () => {
      if (document.body.dataset.screen !== 'form') return hide();
      if (box.open) return;
      if (!returning) {
        Object.assign(A, blank, first ? {} : { name: nameBox.value.trim() || A.name }); at = start(); first = false;
        history.replaceState(null, '', '#intro'); history.pushState({ sajuStep: at }, '', '#form');
      }
      returning = false; open();
    };
    new MutationObserver(follow).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
    window.addEventListener('popstate', e => {
      const step = e.state?.sajuStep;
      if (step === undefined) { if (location.hash === '#intro' && document.body.dataset.screen !== 'intro') $('go-intro').click(); return; }
      at = step;
      if (box.open) { closeSheet(); draw(); } else { returning = true; $('go-form').click(); history.replaceState(e.state, '', '#form'); }
    });
    follow();
    return;
  }
  window.addEventListener('popstate', e => { closeSheet(); at = e.state?.sajuStep ?? start(); draw(); });
  window.addEventListener('pageshow', e => { if (e.persisted) { closeSheet(); draw(); } });
  /* 결제 화면에서 뒤로 왔을 때만 적던 자리로 돌아간다. 새로 들어온 주문은 늘 빈칸에서 시작한다. */
  if (history.state?.saju) { Object.assign(A, history.state.saju); at = history.state.sajuStep ?? start(); if (!at) known = false; }
  open();
})();
