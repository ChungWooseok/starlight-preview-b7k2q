/* 사주도사 타로 — 타로 풀이권 받기 연출 (2026-12-24)
   지갑 로직은 건드리지 않고 화면 변화를 지켜보다가 위에 덧그린다. 누르면 건너뛴다. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const value = $('lum-balance-value'), outcome = $('lum-outcome');
  if (!value || !outcome) return;
  const MUTE = 'sajudosa-fx-mute';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };

  /* 타로 풀이권 금화: 두꺼운 테, 둘레 영문, 가운데 솟은 10,000 */
  let coins = 0;
  function coin() {
    const id = 'sfxc' + (++coins);
    const grad = (name, x1, y1, x2, y2, stops) => '<linearGradient id="' + id + name + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">'
      + stops.map(p => '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>').join('') + '</linearGradient>';
    /* 별은 10,000과 수평으로 양옆에, 영문은 위아래에 바로 읽히게 둔다 (2026-12-24 우석님 지시) */
    const arc = (path, length) => '<textPath href="#' + id + path + '" startOffset="50%" text-anchor="middle" textLength="' + length + '" lengthAdjust="spacing">SAJUDOSA TAROT</textPath>';
    const ring = '<g font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="14.5"><text>' + arc('p', 165) + '</text><text>' + arc('q', 180) + '</text>'
      + [23, 177].map(x => '<text x="' + x + '" y="105.5" text-anchor="middle" font-size="16">★</text>').join('') + '</g>';
    /* 가운데 솟은 글자 '10,000' */
    const digits = fill => '<text x="101" y="111" text-anchor="middle" font-family="Pretendard,\'Noto Sans KR\',\'Malgun Gothic\',sans-serif" font-weight="900" font-size="32" letter-spacing="-1" ' + fill + '>10,000</text>';
    const side = [5, 4, 3, 2, 1].map(n => '<g transform="translate(' + (n * .45).toFixed(2) + ' ' + (n * .9).toFixed(2) + ')">' + digits('fill="' + (n > 2 ? '#8a4f00' : '#a96600') + '"') + '</g>').join('');
    const num = '<g transform="translate(-1 -1.5)"><g opacity=".35" transform="translate(3.5 7)">' + digits('fill="#5a3200"') + '</g>' + side
      + '<g filter="url(#' + id + 'e)">' + digits('fill="url(#' + id + 'n)"') + '</g></g>';
    return '<div class="sfx-coin"><svg viewBox="0 0 200 208" aria-hidden="true"><defs>'
      + grad('r', .15, .05, .85, .95, [[0, '#fffbe0'], [.2, '#ffe860'], [.4, '#ffc400'], [.55, '#d98e00'], [.72, '#fff6a0'], [.85, '#ffcc10'], [1, '#e09400']])
      + grad('b', .85, .95, .15, .05, [[0, '#fffbd0'], [.25, '#ffd400'], [.6, '#ffc000'], [.82, '#fff27a'], [1, '#ffcc00']])
      + grad('c', .12, .08, .88, .92, [[0, '#ffdc30'], [.2, '#ffee7a'], [.33, '#fff8c0'], [.46, '#ffd818'], [.62, '#f5a800'], [.8, '#ffd800'], [1, '#fff8a8']])
      + grad('s', 0, 0, 1, 0, [[0, 'rgba(255,255,255,0)'], [.35, 'rgba(255,250,200,.55)'], [.5, 'rgba(255,255,255,.65)'], [.65, 'rgba(255,250,200,.55)'], [1, 'rgba(255,255,255,0)']])
      + grad('n', .2, 0, .8, 1, [[0, '#ffffff'], [.3, '#ffea30'], [.55, '#fffbe0'], [.75, '#ffc400'], [1, '#d98c00']])
      + '<filter id="' + id + 'e" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="h"/><feSpecularLighting in="h" surfaceScale="5" specularConstant="1.1" specularExponent="22" lighting-color="#ffef9a" result="l"><feDistantLight azimuth="270" elevation="42"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="c"/><feComposite in="SourceGraphic" in2="c" operator="arithmetic" k2="1" k3="1"/></filter>'
      + '<path id="' + id + 'p" d="M28 100A72 72 0 0 1 172 100"/><path id="' + id + 'q" d="M17.6 100A82.4 82.4 0 0 0 182.4 100"/>'
      + '<clipPath id="' + id + 'k"><circle cx="100" cy="100" r="97"/></clipPath></defs>'
      + '<circle cx="100" cy="106" r="97" fill="#c07800"/>'
      + '<circle cx="100" cy="100" r="97" fill="url(#' + id + 'r)"/>'
      + '<circle cx="100" cy="100" r="89" fill="url(#' + id + 'b)" stroke="#c77d00" stroke-width="1.2"/>'
      + '<g fill="#fff2a6" transform="translate(.9 1)">' + ring + '</g>'
      + '<g fill="#a35f00">' + ring + '</g>'
      + '<circle cx="100" cy="100" r="62" fill="url(#' + id + 'r)"/>'
      + '<circle cx="100" cy="100" r="57" fill="url(#' + id + 'c)" stroke="#c77d00" stroke-width="1"/>'
      + num
      /* 테두리 모서리(베벨): 왼쪽 위는 밝게, 오른쪽 아래는 진하게 */
      + grad('v', .15, .05, .85, .95, [[0, '#fffbd0'], [.45, '#ffd848'], [.6, '#b97400'], [1, '#8a5000']])
      + grad('u', .15, .05, .85, .95, [[0, '#8a5000'], [.4, '#b97400'], [.55, '#ffd848'], [1, '#fffbd0']])
      + '<g fill="none"><circle cx="100" cy="100" r="95.6" stroke="url(#' + id + 'v)" stroke-width="2.8"/>'
      + '<circle cx="100" cy="100" r="88.6" stroke="url(#' + id + 'u)" stroke-width="2.2"/>'
      + '<circle cx="100" cy="100" r="61" stroke="url(#' + id + 'v)" stroke-width="2.6"/>'
      + '<circle cx="100" cy="100" r="56.6" stroke="url(#' + id + 'u)" stroke-width="1.6"/></g>'
      + '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff6a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe000" stop-opacity="0"/></radialGradient>'
      + [[30, 30, 22, 0], [172, 168, 15, 1.1]].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="sfx-flare" style="animation-delay:' + p[3] + 's"><circle r="' + p[2] * .42 + '" fill="url(#' + id + 'h)"/>'
        + '<path fill="#fff" d="M0 ' + -p[2] + 'Q1.2 -1.2 ' + p[2] + ' 0Q1.2 1.2 0 ' + p[2] + 'Q-1.2 1.2 ' + -p[2] + ' 0Q-1.2 -1.2 0 ' + -p[2] + 'z"/></g></g>').join('')
      + '<g clip-path="url(#' + id + 'k)"><rect class="sfx-shine" x="-90" y="-20" width="55" height="250" fill="url(#' + id + 's)" transform="skewX(-22)"/></g>'
      + '</svg></div>';
  }

  const css = document.createElement('style');
  css.textContent = `
  .sfx{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;
    background:radial-gradient(circle at 50% 40%,#232447 0,#12122a 55%,#080813 100%);overflow:hidden;cursor:pointer;animation:sfxIn .18s ease-out;
    font-family:"Pretendard","Malgun Gothic",sans-serif;text-align:center;color:#fff;word-break:keep-all}
  .sfx.out{animation:sfxOut .25s ease-in forwards}
  .sfx h2{margin:0;padding:0 20px;font-size:30px;line-height:1.45;font-weight:700;letter-spacing:.01em;font-family:"Noto Serif KR","Nanum Myeongjo",Batang,serif;color:#ecdcb0;text-shadow:0 0 4px #090616,0 0 10px #090616,0 2px 14px #090616;z-index:2}
  .sfx p{margin:0;padding:0 24px;font-size:20px;line-height:1.5;z-index:2}
  .sfx small{position:absolute;bottom:22px;left:0;right:0;font-size:15px;color:#cfc6ef}
  .sfx button.sfx-mute{position:absolute;top:14px;right:14px;z-index:3;border:1px solid #FFD400;border-radius:999px;background:transparent;color:#FFD400;font-size:15px;padding:8px 14px}
  .sfx button.sfx-go{position:relative;z-index:3;overflow:hidden;width:min(310px,calc(100% - 48px));margin-top:12px;padding:19px 12px;border:2px solid #fff3b0;border-radius:999px;cursor:pointer;
    font-family:inherit;font-size:22px;font-weight:800;color:#3a2300;text-shadow:0 1px 0 rgba(255,250,210,.9);
    background:linear-gradient(180deg,#fff6a8 0,#ffd91f 42%,#f4ad00 62%,#d98c00 86%,#ffcf2e 100%);animation:sfxBead 1.8s ease-in-out infinite}
  .sfx button.sfx-go::before{content:"";position:absolute;left:7%;right:7%;top:3px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,255,255,.12));pointer-events:none}
  .sfx button.sfx-go::after{content:none;position:absolute;top:-20%;bottom:-20%;left:-40%;width:26%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent);transform:skewX(-22deg);pointer-events:none;animation:sfxGleam 2.4s ease-in-out infinite}
  .sfx button.sfx-go span{position:relative;z-index:1}
  .sfx button.sfx-go:active{transform:translateY(3px) scale(.98)}
  @keyframes sfxBead{0%,100%{box-shadow:inset 0 -5px 10px rgba(140,80,0,.45),0 5px 0 #8a5600,0 10px 22px rgba(0,0,0,.45),0 0 14px rgba(255,200,20,.45)}50%{box-shadow:inset 0 -5px 10px rgba(140,80,0,.45),0 5px 0 #8a5600,0 10px 22px rgba(0,0,0,.45),0 0 34px rgba(255,214,40,.95)}}
  @keyframes sfxGleam{0%{left:-40%}55%,100%{left:125%}}
  .sfx.gift{cursor:default}
  .sfx-coin{position:relative;width:208px;z-index:2;filter:drop-shadow(0 0 12px rgba(255,235,120,.9)) drop-shadow(0 0 42px rgba(255,190,0,.9))}
  .sfx-coin svg{display:block;width:100%;height:auto;overflow:visible}
  .sfx-shine{animation:sfxShine 2.2s .4s ease-in-out infinite}
  .sfx.gift .sfx-coin{animation:sfxPop 1s cubic-bezier(.2,1.4,.4,1) both}
  @keyframes sfxShine{0%{x:-90px}60%,100%{x:330px}}
  .sfx-star{position:absolute;top:-30px;color:#e9d9ae;opacity:.55;animation:sfxFall linear forwards;pointer-events:none}
  .sfx-chute{position:relative;z-index:4;width:164px;height:166px;margin-bottom:-58px;display:flex;justify-content:center;align-items:flex-end;clip-path:inset(-320px -90px 0 -90px)}
  .sfx.insert .sfx-coin{flex:none;width:clamp(144px,42vw,172px);animation:sfxDrop 1.95s .12s both}\n  .sfx-insert-count{font-weight:800!important;font-size:clamp(17px,4.5vw,20px)!important;color:#ffe78a!important;-webkit-text-fill-color:#ffe78a!important;min-height:28px;text-shadow:0 2px 4px #151024}
  .sfx-box{width:min(280px,86vw);padding:24px 0 20px;border-radius:18px;border:3px solid #FFD400;background:linear-gradient(#2b1d57,#1a1138);z-index:3;box-shadow:0 14px 30px rgba(0,0,0,.5)}
  .sfx-box i{display:block;width:190px;max-width:75%;height:12px;margin:0 auto 14px;border-radius:8px;background:#000;box-shadow:0 0 14px #FFD400}
  .sfx-box span{font-size:22px;font-weight:800;color:#FFD400}
  .sfx.clunk .sfx-box{animation:sfxShake .38s ease-in-out}
  .sfx-door{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#1d1340,#33226a);z-index:4;transform:translateX(var(--from));transition:transform .55s cubic-bezier(.7,0,.3,1)}
  .sfx-door.l{left:0;--from:-101%;border-right:3px solid #FFD400}
  .sfx-door.r{right:0;--from:101%;border-left:3px solid #FFD400}
  .sfx.shut .sfx-door{transform:none}
  .sfx-rays{position:absolute;left:50%;top:36%;width:760px;height:760px;margin:-380px 0 0 -380px;border-radius:50%;pointer-events:none;
    background:radial-gradient(circle,rgba(255,226,90,.85) 0,rgba(255,190,20,.5) 17%,rgba(255,170,0,.18) 30%,transparent 46%),repeating-conic-gradient(rgba(255,206,50,.55) 0 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 14%,transparent 68%);mask:radial-gradient(circle,#000 14%,transparent 68%);animation:sfxRays 9s linear infinite,sfxIn .6s ease-out}
  .sfx-flash{position:absolute;inset:0;background:#fff6d8;opacity:0;pointer-events:none;animation:sfxFlash .35s ease-out 1}
  .sfx-bit{position:absolute;left:50%;top:36%;z-index:1;pointer-events:none;opacity:0;animation:sfxBurst 2s cubic-bezier(.12,.7,.35,1) forwards}
  .sfx.gift h2{animation:sfxBoing .7s .35s cubic-bezier(.2,1.8,.4,1) both}
  @keyframes sfxRays{to{transform:rotate(360deg)}}
  @keyframes sfxFlash{0%{opacity:.3}100%{opacity:0}}
  @keyframes sfxBurst{0%{opacity:1;transform:translate(0,0) rotate(0) scale(.4)}65%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r))}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 190px)) rotate(var(--r))}}
  @keyframes sfxBoing{from{transform:scale(.3);opacity:0}}
  .sfx-flare{animation:sfxFlare 2s ease-in-out infinite}
  @keyframes sfxFlare{0%,100%{opacity:.55;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
  @keyframes sfxIn{from{opacity:0}}
  @keyframes sfxOut{to{opacity:0}}
  @keyframes sfxPop{0%{transform:scale(.15) rotateY(-900deg);opacity:0}60%{transform:scale(1.18) rotateY(0);opacity:1}76%{transform:scale(.94)}88%{transform:scale(1.05)}100%{transform:scale(1)}}
  @keyframes sfxFall{to{transform:translateY(112vh) rotate(360deg)}}
  @keyframes sfxDrop{0%{transform:translateY(-190px);opacity:0}20%{transform:translateY(-20px);opacity:1}40%,57%{transform:translateY(-10px);opacity:1}70%{transform:translateY(0);animation-timing-function:cubic-bezier(.45,0,.65,1)}100%{transform:translateY(185px);opacity:1}}
  @keyframes sfxShake{20%{transform:translateY(10px)}45%{transform:translateY(-6px) rotate(-2deg)}70%{transform:translateY(4px) rotate(2deg)}}
  .sfx.letter{padding:14px;background:rgba(12,8,28,.86)}
  .sfx.letter .sfx-card{display:flex;flex-direction:column;width:min(400px,100%);max-height:100%;border-radius:26px;overflow:hidden;background:#fff;box-shadow:0 20px 50px rgba(0,0,0,.5);animation:sfxCard .45s cubic-bezier(.2,1.2,.4,1) both}
  @keyframes sfxCard{from{transform:translateY(60px) scale(.9);opacity:0}}
  .sfx.letter img{display:block;flex:0 0 auto;width:100%;height:min(300px,34vh);object-fit:contain;background:#ffd91f}
  .sfx.letter .sfx-note{flex:0 1 auto;min-height:0;padding:16px 18px 4px;overflow-y:auto}
  html body .sfx.letter .sfx-note h2{margin:0 0 6px!important;padding:0;font-family:"Pretendard","Malgun Gothic",sans-serif;font-size:24px;font-weight:900;color:#17171c!important;-webkit-text-fill-color:#17171c!important;text-shadow:none}
  html body .sfx.letter .sfx-note p{margin:0 0 12px!important;padding:0;font-size:16px;line-height:1.5;color:#44444f!important;-webkit-text-fill-color:#44444f!important}
  .sfx.letter .sfx-how{margin:0 0 12px;padding:14px 16px;border-radius:16px;background:#fff7d6;text-align:left}
  html body .sfx.letter .sfx-how *{color:#4a2508!important;-webkit-text-fill-color:#4a2508!important;text-shadow:none}
  .sfx.letter .sfx-how em{display:block;font:700 14px/1.4 "Pretendard","Malgun Gothic",sans-serif;opacity:.75}.sfx.letter .sfx-how b{display:block;margin:0 0 10px;font-size:19px;font-weight:900}
  .sfx.letter .sfx-how ol{margin:4px 0 0;padding:0;list-style:none;counter-reset:n}
  .sfx.letter .sfx-how li{position:relative;margin:0 0 8px;padding-left:36px;font-size:17px;font-weight:800;line-height:1.45;counter-increment:n}
  .sfx.letter .sfx-how li::before{content:counter(n);position:absolute;left:0;top:0;width:25px;height:25px;border-radius:50%;background:#ffd21f;font-size:15px;line-height:25px;text-align:center}
  .sfx.letter .sfx-how small{position:static;font-size:14px;font-weight:600;opacity:1}
  html body .sfx.letter .sfx-note p.sfx-safe{font-size:14px;margin-bottom:6px!important}
  .sfx.letter .sfx-end{flex:0 0 auto;padding:10px 18px 10px;box-shadow:0 -6px 14px rgba(0,0,0,.08)}
  html body .sfx.letter button.sfx-go{width:100%;margin:0;padding:16px 10px;font-size:20px}
  html body .sfx.letter button.sfx-later{display:block;min-height:42px;margin:4px auto 0;padding:6px 18px;border:0!important;background:none!important;box-shadow:none!important;filter:none!important;color:#5b5b66!important;-webkit-text-fill-color:#5b5b66!important;font:700 16px/1.2 "Pretendard","Malgun Gothic",sans-serif;text-decoration:underline;cursor:pointer}
  @media (prefers-reduced-motion:reduce){.sfx *,.sfx{animation:none!important;transition:none!important}}`;
  document.head.appendChild(css);

  /* 가입 축하음은 기존 효과 유지. 동전 투입은 실제 금속 동전 녹음. */
  let ctx;
  function audio() {
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    } catch { return null; }
  }
  // 실제 금속 저금통에 동전을 떨어뜨린 녹음: ezwa, public domain.
  // https://commons.wikimedia.org/wiki/File:Coins_dropped_in_metallic_moneybox_0.ogg
  // 마지막 독립 타격 2.37~3.03초 발췌, 고역의 동전 잔향 유지, 로컬 내장.
  const coinRecording = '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/3FXNd93Maxx0zK2UpV3AQKigOJAIBLRFBV1rzPciASQMAkqscBcBWGAiWp1YBHDrdUKAiV9W9DXUpUMHjfmNM/9DGVqB44eAYWUof/7UsRPAAxFWTWGDROBY65jlGGWINKVCsYxtDSlZS+rUMaWyPTpmN///o5nb+geFv4hAOBkIAJEwlnitx+n/XOWWSkZSy+Rqyx3Jv4sBOhl/6L7GMqH///1T+5URfMUECUh2f/RUVf0Vf////2MUMDBodKFBA1Eu+qlTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tSxE+DyPlq1sYMS8gAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
  let coinBuffer, coinLoading;
  function preloadCoin() {
    const c = audio();
    if (!c || coinLoading) return;
    const bytes = Uint8Array.from(atob(coinRecording), ch => ch.charCodeAt(0));
    coinLoading = c.decodeAudioData(bytes.buffer).then(buf => { coinBuffer = buf; }).catch(() => { coinLoading = null; });
  }
  document.addEventListener('pointerdown', preloadCoin, true);
  document.addEventListener('keydown', preloadCoin, true);
  function tone(freq, at, len, type, gain, end) {
    const c = audio(); if (!c || muted()) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * 0.55, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02);
  }
  function fanfare() {
    const horn = (f, at, len, g) => { tone(f, at, len, 'sawtooth', g * 0.45); tone(f * 1.004, at, len, 'square', g * 0.25); tone(f / 2, at, len, 'triangle', g); };
    [[523, 0, 0.14], [523, 0.15, 0.14], [523, 0.30, 0.14], [659, 0.45, 0.26], [523, 0.72, 0.16], [659, 0.88, 0.16]].forEach(n => horn(n[0], n[1], n[2], 0.13));
    [523, 659, 784, 1047].forEach(f => horn(f, 1.06, 0.95, 0.09));
    [2093, 2637, 3136, 2637, 3136, 4186].forEach((f, i) => tone(f, 1.1 + i * 0.09, 0.45, 'sine', 0.09));
    [0, 1.06].forEach(at => tone(150, at, 0.3, 'triangle', 0.3, 50));
  }
  /* 가운데에서 터지는 꽃가루 */
  function burst(host, n, delay) {
    const colors = ['#f4dfa4', '#e9b949', '#ff8fa3', '#8fd3ff', '#c7a6ff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const bit = document.createElement('span'), angle = Math.random() * Math.PI * 2, far = 90 + Math.random() * 270;
      bit.className = 'sfx-bit';
      bit.style.cssText = '--x:' + (Math.cos(angle) * far).toFixed(0) + 'px;--y:' + (Math.sin(angle) * far - 60).toFixed(0) + 'px;--r:' + (Math.random() * 900 - 450).toFixed(0) + 'deg;'
        + 'background:' + colors[i % colors.length] + ';width:' + (5 + Math.random() * 6).toFixed(0) + 'px;height:' + (i % 4 ? 12 + Math.random() * 10 : 8).toFixed(0) + 'px;'
        + 'animation-delay:' + (delay + Math.random() * 0.12).toFixed(2) + 's' + (i % 4 ? '' : ';border-radius:50%');
      host.appendChild(bit);
    }
  }
  function clunk() {
    if (muted() || !coinBuffer) return;
    const c = audio(); if (!c || c.state !== 'running') return;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = coinBuffer; g.gain.value = .72;
    src.connect(g).connect(c.destination); src.start();
  }

  const queue = [];
  let busy = false;
  function next() {
    if (busy || !queue.length) return;
    busy = true; queue.shift()(() => { busy = false; next(); });
  }
  const push = scene => { queue.push(scene); next(); };

  function stage(kind, html, done) {
    const el = document.createElement('div');
    el.className = 'sfx ' + kind;
    el.setAttribute('role', 'status');
    el.innerHTML = html + '<button type="button" class="sfx-mute">' + (muted() ? '소리 켜기' : '소리 끄기') + '</button>' + (kind === 'gift' ? '' : '<small>화면을 누르면 넘어갑니다</small>');
    const timers = [];
    let over = false;
    const close = () => {
      if (over) return; over = true; timers.forEach(clearTimeout);
      el.classList.add('out'); setTimeout(() => { el.remove(); done(); }, 260);
    };
    el.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) { if (kind !== 'gift') close(); return; }
      if (button.classList.contains('sfx-open')) { push(letter); close(); return; }
      if (button.classList.contains('sfx-later')) { close(); return; }
      if (button.classList.contains('sfx-go')) { close(); $('open-daily')?.click(); return; }
      try { localStorage.setItem(MUTE, muted() ? '0' : '1'); } catch {}
      button.textContent = muted() ? '소리 켜기' : '소리 끄기';
    });
    document.body.appendChild(el);
    return { el, close, later: (ms, fn) => timers.push(setTimeout(fn, ms)) };
  }

  /* 가입 축하 쿠폰 (2026-12-24 우석님 지시): 노란 쿠폰 그림 밑에 환영 글 */
  function letter(done) {
    const s = stage('gift', '<div class="sfx-card"><img src="img/gift-coupon.webp?v=20261225b" width="800" height="800" alt="10,000원 타로 풀이권 도착"><div class="sfx-note"><h2>가입을 축하드립니다!</h2><p>사주도사가 드리는 선물이에요.</p><div class="sfx-how"><em>쿠폰 이름</em><b>10,000원 타로 풀이권 1장</b><em>사용법</em><ol><li>아래 빨간 단추를 누르세요.</li><li>고민이나 소원을 적으세요.<br><small>안 적으셔도 돼요.</small></li><li>카드 1장을 고르세요.<br><small>이때 풀이권 1장이 쓰여요.</small></li><li>바로 풀이가 나와요.</li></ol></div><p class="sfx-safe">나중에 쓰시려면 첫 화면의<br><b>오늘의 운세 타로</b>를 누르세요.</p><p class="sfx-safe">다 써도 저절로 결제되지 않아요.<br>현금으로 바꿀 수는 없어요.</p></div><div class="sfx-end"><button type="button" class="sfx-go"><span>오늘의 운세 타로 보기</span></button><button type="button" class="sfx-later" style="box-shadow:none!important;background:none!important;border:0!important;filter:none!important">나중에 볼게요</button></div></div>', done);
    s.el.classList.add('letter');
    s.el.querySelector('.sfx-mute').remove();
    s.el.querySelector('.sfx-go').focus({ preventScroll: true });
  }
  function gift(done) {
    const s = stage('gift', '<div class="sfx-flash"></div><div class="sfx-rays"></div>' + coin() + '<h2>축하합니다!<br>10,000원<br>타로 풀이권 획득</h2><button type="button" class="sfx-go sfx-open"><span>쿠폰 열어 보기 →</span></button>', done);
    if (!calm) for (let i = 0; i < 26; i++) {
      const star = document.createElement('span');
      star.className = 'sfx-star';
      star.textContent = '✦';
      star.style.cssText = 'left:' + Math.random() * 100 + '%;font-size:' + (7 + Math.random() * 11) + 'px;animation-duration:' + (1.3 + Math.random() * 1.3) + 's;animation-delay:' + Math.random() * 0.9 + 's';
      s.el.appendChild(star);
    }
    if (!calm) { burst(s.el, 90, 0.1); burst(s.el, 60, 1.06); }
    fanfare();
  }

  // 2026-12-28 12:11 다트: 실제 구매/차감과 독립된 연출. 1/3/5장 -> 1/2/3개.
  function insert(done, count) {
    const n = [1,2,3].includes(count) ? count : 1;
    const isAdmin = !!window.SajuAdminPreview?.on;
    const s = stage('insert', '<h2>카드를 준비합니다</h2><div class="sfx-chute"></div><div class="sfx-box"><i></i><span>사주도사 타로</span></div><p class="sfx-insert-count" aria-live="polite"></p><div class="sfx-door l"></div><div class="sfx-door r"></div>', done);
    const chute=s.el.querySelector('.sfx-chute'), label=s.el.querySelector('.sfx-insert-count');
    const status = k => { label.textContent = '코인 ' + k + ' / ' + n + (isAdmin ? ' · 시험 연출, 결제 없음' : ' · 풀이권 연출'); };
    const cycle=2320;
    const drop = i => {
      s.el.classList.remove('clunk');
      chute.innerHTML=coin();
      status(i+1);
      s.later(1920,()=>{s.el.classList.add('clunk');clunk();});
    };
    if(calm){status(n);s.later(700,s.close);return;}
    drop(0);
    for(let i=1;i<n;i++)s.later(i*cycle,()=>drop(i));
    const last=(n-1)*cycle;
    s.later(last+2340,()=>s.el.classList.add('shut'));
    s.later(last+2940,()=>{
      s.el.style.background='transparent';
      [...s.el.children].forEach(c=>{if(!c.classList.contains('sfx-door'))c.style.visibility='hidden';});
      s.el.classList.remove('shut');
    });
    s.later(last+3540,s.close);
  }

  let had = /^\d+장/.test(value.textContent.trim());
  new MutationObserver(() => {
    const has = /^1장/.test(value.textContent.trim());
    if (has && !had && value.dataset.gift !== 'off') push(gift);
    had = had || /^\d+장/.test(value.textContent.trim());
  }).observe(value, { childList: true, characterData: true, subtree: true });

  let picking = false;
  new MutationObserver(() => {
    const pick = $('lum-pick'), open = !!pick && !pick.hidden;
    if (open && !picking) {
      const cards=Number(($('lum-pick-title')?.textContent||'').match(/카드\s*([135])\s*장/)?.[1]);
      const count=cards===5?3:cards===3?2:1;
      push(done=>insert(done,count));
    }
    picking = open;
  }).observe($('lumina'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();
