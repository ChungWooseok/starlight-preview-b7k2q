/* 2027-01-02 Claude · 오른쪽 위 고객센터와 전체 메뉴. 경쟁 업체 두 곳의 메뉴 구성(로그인·보관함 → 종류별 펼침 → 고객센터)을 따랐다. 모든 화면이 이 파일 하나를 쓴다. */
(() => {
  'use strict';
  const host = document.querySelector('.site-header .header-inner, #ny > .top, #intro .cv-full');
  if (!host || document.getElementById('all-menu')) return;
  const root = new URL('..', document.currentScript ? document.currentScript.src : location.href).href;
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const css = el('style');
  css.textContent = `
  html body .am-top{position:absolute;top:50%;right:8px;z-index:12;display:flex;transform:translateY(-50%)}
  html body .header-inner{position:relative}
  html body .cv-full>.am-top{top:30px}
  html body .am-top :is(a,button){display:grid;place-items:center;width:46px;height:46px;margin:0;padding:0;border:0!important;border-radius:50%;background:none!important;box-shadow:none!important;color:#fff!important;cursor:pointer}
  html body .am-top svg{display:block;width:27px;height:27px;fill:none;stroke:#fff;stroke-width:2.300;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 3px #000)}
  html body .header-inner :is(.home-link,.header-nav,.header-cta){display:none!important}
  @media(min-width:1000px){html body .header-inner .desktop-nav{margin-right:110px}}
  html body #all-menu{position:fixed;inset:0 0 0 auto;width:min(86vw,380px);max-width:none;height:100dvh;max-height:none;margin:0;padding:14px 18px calc(28px + env(safe-area-inset-bottom));border:0;background:#fffaf0;color:#2b2030;font-family:Pretendard,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-y:auto;box-sizing:border-box}
  html body #all-menu[open]{animation:amIn .25s ease-out}
  @keyframes amIn{from{transform:translateX(100%)}}
  #all-menu::backdrop{background:#000a}
  html body #all-menu *{box-sizing:border-box}
  html body #all-menu .x{display:block;width:48px;height:48px;margin:0 -8px 4px auto;padding:0;border:0!important;background:none!important;box-shadow:none!important;color:#2b2030!important;font:400 30px/1 sans-serif;cursor:pointer}
  html body #all-menu .my{display:block;padding:18px;border-radius:20px;background:linear-gradient(120deg,#1a1f4a,#3a1c52);color:#fff;text-decoration:none}
  html body #all-menu .my b{display:block;color:#ffd98a;font-size:21px}html body #all-menu .my span{font-size:16px}
  html body #all-menu details{margin:0;border:0;border-bottom:1px solid #2b203022;border-radius:0;background:none!important}
  html body #all-menu summary{display:flex;justify-content:space-between;align-items:center;min-height:58px;padding:0 4px;color:#2b2030;font-size:20px;font-weight:800;list-style:none;cursor:pointer}
  html body #all-menu summary::-webkit-details-marker{display:none}
  html body #all-menu summary::after{content:"+";color:#a3152f;font-size:26px;font-weight:400}html body #all-menu details[open] summary::after{content:"−"}
  html body #all-menu details a{display:block;padding:12px 14px;color:#2b2030;font-size:18px;font-weight:600;text-decoration:none}
  html body #all-menu details a:last-child{margin-bottom:10px}
  html body #all-menu :is(a,summary,button):focus-visible{outline:3px solid #a3152f;outline-offset:-3px}
  html body #all-menu .ch{display:flex;align-items:center;justify-content:center;min-height:56px;margin:20px 0 0;border-radius:16px;background:#a3152f;color:#fff;font-size:19px;font-weight:800;text-decoration:none}
  @media(prefers-reduced-motion:reduce){html body #all-menu[open]{animation:none}}`;
  document.head.append(css);
  const link = (href, text, c) => { const a = el('a', c, text); a.href = root + href; return a; };
  const svg = d => '<svg viewBox="0 0 32 32" aria-hidden="true">' + d + '</svg>';
  const box = el('dialog'); box.id = 'all-menu'; box.setAttribute('aria-label', '전체 메뉴');
  const x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', '메뉴 닫기'); x.onclick = () => box.close();
  const my = link('archive.html', '', 'my'); my.append(el('b', '', '내 보관함 · 로그인'), el('span', '', '본 풀이와 타로 풀이권을 한곳에서'));
  box.append(x, my);
  const groups = [
    ['사주풀이', [['2027/', '2027 신년운세'], ['match/', '궁합'], ['love/', '연애운'], ['work/', '직업운'], ['family/', '가족운'], ['wealth/', '재물운'], ['life/', '인생운'], ['palja/', '정통사주']]],
    ['타로', [['tarot/index.html?today=1', '오늘의 운세 타로'], ['tarot/index.html', '고민 타로'], ['tarot/index.html?luck=1', '출석·룰렛']]],
    ['투자 체질 · 만세력', [['money/index.html', '투자 체질'], ['manse.html', '내 만세력']]],
    ['고객센터', [['inquiry.html', '1:1 문의'], ['inquiry.html#check', '내 문의 답변 확인'], ['support.html', 'Q&A · 많이 묻는 것'], ['policy.html#refund', '환불 안내']]]
  ];
  groups.forEach(([name, list], i) => { const d = el('details'); d.open = i === 0; d.append(el('summary', '', name), ...list.map(([h, t]) => link(h, t))); box.append(d); });
  box.append(link('inquiry.html', '1:1로 물어보기', 'ch'));
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('a')) box.close(); });
  const top = el('div', 'am-top'), help = link('inquiry.html', ''), open = el('button');
  help.setAttribute('aria-label', '고객센터 1:1 문의'); help.innerHTML = svg('<path d="M6 18v-3a10 10 0 0 1 20 0v3"/><path d="M6 17h4v7H6zM22 17h4v7h-4zM24 24c0 2-2 3-5 3"/>');
  open.type = 'button'; open.setAttribute('aria-label', '전체 메뉴 열기'); open.innerHTML = svg('<path d="M6 9h20M6 16h20M6 23h20"/>'); open.onclick = () => box.showModal();
  top.append(help, open); host.append(top); document.body.append(box);

  /* 첫 화면: 지금 몇 번째 포스터인지 */
  const slides = document.querySelector('#ny-cover .slides'), now = document.querySelector('#ny-cover .count b');
  if (slides && now) slides.addEventListener('scroll', () => { const w = slides.firstElementChild.offsetWidth + 12; now.textContent = Math.min(slides.children.length, Math.round(slides.scrollLeft / w) + 1); }, { passive: true });
  /* 첫 화면 후기: 우석님이 '보이기'를 누른 진짜 후기만. 없으면 자리째 숨긴다. */
  const rv = document.getElementById('home-reviews'), api = window.SAJU_CONFIG && window.SAJU_CONFIG.apiBase, key = window.SAJU_MEMBER && window.SAJU_MEMBER.anonKey;
  if (rv && api && key) fetch(api + '/rest/v1/rpc/review_public', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: '{}' })
    .then(r => r.ok ? r.json() : []).then(list => {
      const good = (Array.isArray(list) ? list : []).filter(r => r && String(r.body || '').trim()); if (!good.length) return;
      good.slice(0, 20).forEach(r => { const a = el('article'), n = Math.max(1, Math.min(5, +r.stars || 5)); a.append(el('b', '', '★'.repeat(n) + '  ' + (r.name || '손님')), el('p', '', String(r.body))); rv.querySelector('.strip').append(a); });
      rv.hidden = false;
    }).catch(() => {});
})();
