/* 사주도사 · 도사 음성 재생기 (한 번에 하나만 재생) */
(function () {
  var audio = null;
  var cur = null;

  function ensure() {
    if (audio) return audio;
    audio = document.createElement('audio');
    audio.id = 'sajuVoiceAudio';
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');
    audio.addEventListener('ended', reset);
    audio.addEventListener('error', function () {
      if (cur && cur.btn) {
        cur.btn.dataset.voiceFailed = '1';
        setLabel(cur.btn, '음성을 불러오지 못했어요');
      }
    });
    document.body.appendChild(audio);
    return audio;
  }

  function setLabel(btn, text) {
    var t = btn.querySelector('[data-voice-text]');
    (t || btn).textContent = text;
  }

  function markPlaying(btn) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', 'true');
    btn.classList.add('is-playing');
    setLabel(btn, btn.dataset.labelPlaying || '멈춤');
  }

  function markIdle(btn) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', 'false');
    btn.classList.remove('is-playing');
    setLabel(btn, btn.dataset.labelIdle || '다시 듣기');
  }

  function reset() {
    var b = cur && cur.btn;
    cur = null;
    if (b) markIdle(b);
    if (audio) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    }
  }

  function load(src) {
    var a = ensure();
    if (a.dataset.srcKey !== src) {
      a.src = src;
      a.dataset.srcKey = src;
      a.load();
    }
    return a;
  }

  function play(src, btn) {
    var a = ensure();
    if (cur && cur.src === src && !a.paused) { reset(); return; }
    if (cur) reset();
    load(src);
    cur = { src: src, btn: btn || null };
    markPlaying(btn);
    var p = a.play();
    if (p && p.catch) {
      p.catch(function () {
        if (cur && cur.btn) markIdle(cur.btn);
        cur = null;
      });
    }
  }

  function autoplay(src, btn, onBlocked) {
    var a = load(src);
    cur = { src: src, btn: btn || null };
    markPlaying(btn);
    var p = a.play();
    if (p && p.catch) {
      p.catch(function () {
        if (cur && cur.btn) markIdle(cur.btn);
        cur = null;
        if (typeof onBlocked === 'function') onBlocked();
      });
    }
  }

  window.SajuVoice = {
    toggle: function (btn) {
      if (!btn || btn.dataset.voiceFailed) return;
      var src = btn.dataset.voiceSrc;
      if (src) play(src, btn);
    },
    play: function (src, btn) { if (src) play(src, btn || null); },
    autoplay: function (src, btn, onBlocked) { if (src) autoplay(src, btn || null, onBlocked); },
    stop: reset
  };
})();
