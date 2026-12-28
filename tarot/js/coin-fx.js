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
  // 2026-12-29: owner-provided coin recording, first isolated insertion (1.665-2.685s), no sound replacement or EQ.
  const coinRecording = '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Y0CJkCZBRA9Q+QlwO0GYEjCcCVBqR3GYc6GKNYcmWFn4zSeLCjsqlbHNxfQYEcSFjkazVZZ/LYZGsNaR/6tHI/yaOTK1qJNubmzRpcblf1L/940iDASatlrRBik83P5przf/RtonFxai//uUZDYP83hSs4HjNjAAAA0gAAABAAABpAAAACAAADSAAAAERp6qTEFNRTQuMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uUZFGP8AAAaQAAAAgAAA0gAAABAAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uUZFGP8AAAaQAAAAgAAA0gAAABAAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uUZFGP8AAAaQAAAAgAAA0gAAABAAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//uUZFGP8AAAaQAAAAgAAA0gAAABAAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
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
