/* 사주도사 v35 — 넘어갈 때 나는 소리 (2026-12-12 우석님 지시)
   오디오 파일을 받지 않고 브라우저 안에서 직접 만듭니다(Web Audio API).
   · tap   : 가벼운 '톡' — 단계가 넘어갈 때
   · bell  : 부드러운 종 한 번 — 결제 '예'를 눌렀을 때
   · chime : 맑은 '띠링' 두 음 — 사주 결과지로 넘어갈 때
   소리를 낼 수 없는 브라우저·기기(무음 모드, 오디오 막힘)에서는 조용히 그냥 넘어갑니다. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, out = null;

  function ensure() {
    if (!AC) return null;
    try {
      if (!ctx) {
        ctx = new AC();
        out = ctx.createGain();
        out.gain.value = 0.85;
        out.connect(ctx.destination);
      }
      if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (_) {} }
    } catch (e) { return null; }
    return ctx;
  }

  // 한 음: 아주 짧게 올라갔다가 부드럽게 사라진다 (종소리 모양)
  function note(t0, freq, dur, vol, type) {
    try {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(out);
      o.start(t0); o.stop(t0 + dur + 0.04);
    } catch (e) {}
  }

  function tap() {
    var c = ensure(); if (!c) return false;
    var t = c.currentTime + 0.005;
    note(t, 1200, 0.09, 0.10, 'sine');
    note(t, 2400, 0.05, 0.032, 'triangle');
    return true;
  }

  function bell() {
    var c = ensure(); if (!c) return false;
    var t = c.currentTime + 0.005;
    note(t, 880.00, 0.42, 0.15, 'sine');
    note(t, 1318.51, 0.26, 0.05, 'sine');
    note(t, 440.00, 0.30, 0.045, 'sine');
    return true;
  }

  function chime() {
    var c = ensure(); if (!c) return false;
    var t = c.currentTime + 0.005;
    note(t, 1318.51, 0.30, 0.17, 'sine');          // 미(E6) — '띠'
    note(t, 2637.02, 0.18, 0.045, 'sine');         // 배음
    note(t + 0.09, 1760.00, 0.46, 0.16, 'sine');   // 라(A6) — '링'
    note(t + 0.09, 3520.00, 0.26, 0.04, 'sine');   // 배음
    note(t, 659.25, 0.18, 0.05, 'sine');           // 낮은 받침
    return true;
  }

  var SOUNDS = { tap: tap, bell: bell, chime: chime };

  function play(name) {
    var fn = SOUNDS[name] || SOUNDS.tap, ok = false;
    try { ok = fn(); } catch (e) { ok = false; }
    try {
      SBSound.plays++;
      SBSound.last = name;
      SBSound.lastAt = Date.now();
      SBSound.ctxState = ctx ? ctx.state : 'none';
    } catch (e) {}
    return ok;
  }

  /* 링크를 누르면 소리를 먼저 내고 그다음 그 주소로 넘어간다.
     (새 탭·새 창으로 열 때, #안쪽 이동일 때는 손대지 않는다) */
  function bindNav(sel, kind, delay) {
    var els;
    try { els = document.querySelectorAll(sel); } catch (e) { return; }
    [].forEach.call(els, function (a) {
      a.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
        if (a.target && a.target !== '_self') return;
        e.preventDefault();
        var ok = false;
        try { ok = play(kind); } catch (_) {}
        setTimeout(function () { location.href = href; }, ok ? (delay || 0) : 0);
      });
    });
  }

  window.SBSound = { play: play, bindNav: bindNav, plays: 0, last: null, lastAt: 0, ctxState: 'none' };
})();
