/* 사주보살 · 선택 표시 통일 (2026-12-14 우석님 지시, 클로드)
   마우스 올림 '띠링', 누름·체크 '띠리리리링' — 우석님 효과음 파일 그대로.
   큰 빨간 체크 자리를 맞추고, 흰 바탕 금테 액자를 입힌다. */
(function () {
  'use strict';
  // 2026-12-14 우석님이 준 효과음(sound/user-effect.mp3, 4초) 그대로 쓴다.
  //   0.00~0.34초 '띠링'  → 마우스 올림
  //   1.77~3.80초 '띠리리리링' → 누름·체크
  var SRC = 'sound/user-effect.mp3';
  var HOVER = [0.0, 0.40], PICK = [1.74, 2.10];
  var unlocked = false, lastHover = null, lastHoverAt = 0, AC = window.AudioContext || window.webkitAudioContext, ctx = null, buf = null, raw = null;
  // 소리는 화면이 열릴 때 미리 풀어 둔다 (첫 클릭부터 바로 나게)
  try { if (AC) ctx = new AC(); } catch (_) {}
  fetch(SRC).then(function (r) { return r.arrayBuffer(); }).then(function (b) { raw = b; decode(); }).catch(function () {});
  function decode() {
    if (!ctx || !raw || buf) return;
    var r = raw; raw = null;
    ctx.decodeAudioData(r, function (d) { buf = d; }, function () {});
  }
  function unlock() {
    unlocked = true;
    try { if (!ctx && AC) ctx = new AC(); if (ctx && ctx.state === 'suspended') ctx.resume(); decode(); } catch (_) {}
  }
  function play(seg) {
    if (!ctx || !buf) return;
    try { var s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(0, seg[0], seg[1]); } catch (_) {}
  }
  // 브라우저는 첫 클릭 전에는 소리를 막는다. 첫 클릭부터 마우스 올림 소리도 난다.
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  // 고르면 '띠리링'
  document.addEventListener('change', function (e) {
    var i = e.target; if (!i || i.tagName !== 'INPUT') return;
    if ((i.type === 'radio' || i.type === 'checkbox') && i.checked) play(PICK);
    sync();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.fp-btn, .btn, a.btn, button.btn, .kf-btn, .nav-pick');
    if (!b) return;
    unlock(); play(PICK);
    // 다른 화면으로 가는 단추(사주 풀이 시작 등)는 소리가 들리도록 잠깐 뒤에 넘어간다
    if (b.tagName === 'A' && b.href && !e.defaultPrevented && !b.target && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !/^(tel|mailto):/.test(b.href) && b.getAttribute('href').charAt(0) !== '#') {
      e.preventDefault();
      b.classList.add('is-picked');
      setTimeout(function () { location.assign(b.href); }, 450);
    }
  });
  window.addEventListener('pageshow', function () { document.querySelectorAll('a.btn.is-picked').forEach(function (x) { x.classList.remove('is-picked'); }); });

  // 큰 체크가 박스 위에 정확히 오도록 박스 위치를 잰다
  function place() {
    document.querySelectorAll('label.chip > span, label.fp-item > span').forEach(function (s) {
      var cs = getComputedStyle(s), bf = getComputedStyle(s, '::before');
      if (bf.display === 'none' || bf.content === 'none') { s.style.setProperty('--u-bx', '-9999px'); return; }
      // 박스(::before)는 글자 바로 앞에 있다: 글자 시작점 - 틈 - 박스 폭
      var sr = s.getBoundingClientRect(), r = document.createRange(), first = null;
      for (var n = s.firstChild; n; n = n.nextSibling) { if ((n.textContent || '').trim()) { first = n; break; } }
      var bw = parseFloat(bf.width) || 19, gap = parseFloat(cs.columnGap) || 0;
      var bx = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
      if (first) { r.selectNodeContents(first); var tr = r.getBoundingClientRect(); if (tr.width) bx = tr.left - sr.left - gap - bw - (parseFloat(bf.marginRight) || 0); }
      s.style.setProperty('--u-bx', bx + 'px');
      s.style.setProperty('--u-by', '50%');
    });
    document.querySelectorAll('label.check').forEach(function (l) {
      var i = l.querySelector('input[type=checkbox]'); if (!i) return;
      var lr = l.getBoundingClientRect(), ir = i.getBoundingClientRect();
      l.style.setProperty('--u-bx', (ir.left - lr.left) + 'px');
      l.style.setProperty('--u-by', (ir.top - lr.top + ir.height / 2) + 'px');
    });
  }
  function sync() {
    document.querySelectorAll('label.check').forEach(function (l) {
      var i = l.querySelector('input[type=checkbox]');
      l.classList.toggle('u-on', !!(i && i.checked));
    });
    place();
  }
  // 흰 바탕 금테: 페이지의 큰 상자들
  function frame() {
    // 액자 없이 맨 위에 놓인 제목·소개 글도 액자로 묶는다 (안내 화면 '사주 풀이' 머리)
    document.querySelectorAll('main > .wrap > h1').forEach(function (h) {
      if (h.closest('.u-gold')) return;
      var box = document.createElement('div'); box.className = 'card u-gold u-head';
      h.parentElement.insertBefore(box, h);
      var n = h;
      while (n && !(n.nodeType === 1 && (n.classList.contains('card') || n.classList.contains('kf-end')))) { var nx = n.nextSibling; box.appendChild(n); n = nx; }
    });
    document.querySelectorAll('main .page-hd, main form.card, main section.card, main div.card, main section.kf-end, main .pickbox, main details.more, main ul.safe, main section.sec, main section.picksec, main section.trust, main .doc, main article').forEach(function (el) {
      if (!el.parentElement.closest('.u-gold')) el.classList.add('u-gold');
    });
    // 액자 밖에 떠 있는 제목·질문·버튼 묶음(예: 자주 묻는 질문)도 액자 하나로 묶는다 (제목이 있는 묶음만)
    document.querySelectorAll('main > .wrap').forEach(function (w) {
      var run = [];
      function flush() {
        if (!run.some(function (x) { return x.nodeType === 1 && (/^H[23]$/.test(x.tagName) || (x.querySelector && x.querySelector('h2,h3'))); })) { run = []; return; }
        // 이미 액자가 들어 있는 묶음은 건드리지 않는다 (겹 액자 금지)
        if (run.some(function (x) { return x.nodeType === 1 && x.querySelector && x.querySelector('.u-gold, form, .card'); })) { run = []; return; }
        var box = document.createElement('div'); box.className = 'card u-gold u-wrapbox';
        w.insertBefore(box, run[0]); run.forEach(function (x) { box.appendChild(x); }); run = [];
      }
      [].slice.call(w.childNodes).forEach(function (c) {
        var solo = c.nodeType === 1 && (c.classList.contains('u-gold') || c.classList.contains('crumb') || c.classList.contains('kf-end') || c.tagName === 'SCRIPT' || c.tagName === 'STYLE');
        if (solo) flush(); else if (c.nodeType === 1 || (c.textContent || '').trim()) run.push(c);
      });
      flush();
    });
    document.querySelectorAll('main .page-hd, main form.card, main section.card, main div.card, main section.kf-end, main .pickbox, main details.more, main ul.safe, main section.sec, main section.picksec, main section.trust, main .doc, main article').forEach(function (el) {
      if (!el.parentElement.closest('.u-gold')) el.classList.add('u-gold');
    });
    // 우석님 참고 그림 양식: 화면 맨 위 첫 상자만 황금 액자, 그 아래 상자는 크림 바탕·금 잎 모서리·초록 띠
    var tops = [].filter.call(document.querySelectorAll('main .u-gold'), function (g) { return !g.parentElement.closest('.u-gold'); });
    // 2026-12-14 밤 우석님 정정: 사주는 금테 그대로. 크림 양식은 타로 결과 화면용이라 사주에서는 끈다.
    var USE_PLATE_ON_SAJU = false;
    tops.forEach(function (g, k) {
      if (!USE_PLATE_ON_SAJU) return;
      if (k === 0 || g.classList.contains('u-plate')) return;
      g.classList.add('u-plate');
      // 제목 띠 안의 작은 설명 글은 띠 밑으로 뺀다
      [].forEach.call(g.querySelectorAll(':scope > h2'), function (h) {
        [].slice.call(h.querySelectorAll('span, small')).forEach(function (s) {
          if (!s.textContent.trim() || h.textContent.trim() === s.textContent.trim()) return;
          var p = document.createElement('p'); p.className = 'u-sub'; p.textContent = s.textContent.trim(); s.remove();
          h.parentNode.insertBefore(p, h.nextSibling);
        });
      });
      if (!g.querySelector(':scope > .u-bl')) { var bl = document.createElement('span'); bl.className = 'u-bl'; bl.setAttribute('aria-hidden', 'true'); g.appendChild(bl); }
    });
    // 고객센터: 버튼 하나로, 위에 '고객센터' 밑에 전화번호 (같은 내용 두 번 금지)
    document.querySelectorAll('[data-quick-nav]').forEach(function (g) {
      var tel = g.querySelector('a[href^="tel:"]'), help = g.querySelector('a[href*="#help"]');
      if (!tel || !help) return;
      var num = tel.textContent.replace(/[^0-9-]/g, '');
      tel.remove();
      var ic = help.querySelector('.ic'); if (ic && /☎/.test(ic.textContent)) ic.remove();
      // 이름은 짧게 'A/S' (우석님 지시) — 다른 버튼처럼 한 줄에 다 들어가게
      [].slice.call(help.childNodes).forEach(function (n) { if (n.nodeType === 3 && /고객센터/.test(n.textContent)) n.textContent = n.textContent.replace('고객센터', 'A/S'); });
      if (!help.querySelector('.u-tel')) { var s = document.createElement('span'); s.className = 'u-tel'; s.textContent = num; help.appendChild(s); }
    });
  }
  // '사주 결과 바로 보기'를 눌렀는데 빠진 칸이 있으면, 그 알림으로 화면을 옮긴다
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#resultSubmit')) return;
    setTimeout(function () {
      var a = [].filter.call(document.querySelectorAll('[role=alert]'), function (x) { return x.textContent.trim() && x.offsetParent; })[0];
      if (a) a.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 60);
  });
  // 숫자를 다 넣으면 다음 칸으로 저절로 (해 4자리 → 달 → 날 → 시 → 분)
  var ORDER = [['y', 4, 9], ['m', 2, 1], ['d', 2, 3], ['hh', 2, 2], ['mm', 2, 9]];
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.id) return;
    for (var k = 0; k < ORDER.length - 1; k++) {
      if (ORDER[k][0] !== el.id) continue;
      var v = String(el.value || '').replace(/\D/g, '');
      // 다 찼거나, 한 자리인데 두 자리가 될 수 없는 숫자(예: 달 2~9, 시 3~9)면 넘어간다
      var full = v.length >= ORDER[k][1] || (ORDER[k][1] === 2 && v.length === 1 && +v > ORDER[k][2]);
      if (!full) return;
      var need = ORDER[k][1], extra = v.length > need ? v.slice(need) : '';
      if (extra) { el.value = v.slice(0, need); el.dispatchEvent(new Event('input', { bubbles: true })); }
      for (var n = k + 1; n < ORDER.length; n++) {
        var nx = document.getElementById(ORDER[n][0]);
        if (nx && !nx.disabled && nx.offsetParent !== null) {
          nx.focus();
          if (extra) { nx.value = extra; nx.dispatchEvent(new Event('input', { bubbles: true })); }
          else if (nx.select) nx.select();
          return;
        }
      }
      return;
    }
  });

  // 칸이 다 찼는데 숫자를 더 누르면, 그 숫자를 다음 칸에 넣는다 (빨리 이어 쳐도 안 사라지게)
  document.addEventListener('keydown', function (e) {
    var el = e.target; if (!el || !el.id || !/^\d$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    for (var k = 0; k < ORDER.length - 1; k++) {
      if (ORDER[k][0] !== el.id) continue;
      var v = String(el.value || '').replace(/\D/g, '');
      var sel = el.selectionStart !== el.selectionEnd;
      if (v.length < ORDER[k][1] || sel) return;
      for (var n = k + 1; n < ORDER.length; n++) {
        var nx = document.getElementById(ORDER[n][0]);
        if (nx && !nx.disabled && nx.offsetParent !== null) {
          e.preventDefault();
          nx.focus();
          nx.value = e.key;
          nx.dispatchEvent(new Event('input', { bubbles: true }));
          return;
        }
      }
      return;
    }
  }, true);

  function init() { frame(); sync(); setTimeout(sync, 300); var h = document.getElementById('hh'); if (h) h.maxLength = 2; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('resize', place);
  document.addEventListener('click', function () { setTimeout(sync, 30); });
})();
