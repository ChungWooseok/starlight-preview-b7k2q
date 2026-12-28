/* 우석님 지시 (2026-12-15): 모든 본문은 마침표 문장 하나를 한 덩어리로, 덩어리마다 첫 글자 들여쓰기(왼쪽 정렬 문단만).
   덩어리 안 줄 간격은 좁게, 덩어리 사이는 조금 띄운다. 전 화면 동일 적용. */
(() => {
  'use strict';
  const SPLIT = /(?<=[.!?。])\s+/;
  const SKIP = 'button,summary,h1,h2,h3,h4,h5,h6,label,option,script,style,svg,[data-no-chunk]';
  function chunk(p) {
    if (p.closest(SKIP)) return;
    if (p.firstElementChild?.classList.contains('sent')) return;
    if ([...p.childNodes].some(n => n.nodeType === 1)) return; // 굵은 글씨 등 섞인 문단은 그대로
    const al = getComputedStyle(p).textAlign, left = /^(left|start|justify)$/.test(al) && !p.closest('li,dd,[data-no-indent]') && p.tagName === 'P';
    if (left) p.classList.add('sent-indent');
    const text = p.textContent.trim();
    // 2026-12-28 다트: 목록 번호(1., 2., 3.)는 뒤 문장과 한 줄에 둔다.
    const parts = [];
    for (const part of text.split(SPLIT).filter(Boolean)) {
      if (parts.length && /^\d+\.$/.test(parts[parts.length - 1])) {
        parts[parts.length - 1] += ' ' + part;
      } else {
        parts.push(part);
      }
    }
    if (parts.length < 2) { p.classList.add('one-sent'); return; }
    p.classList.add('chunked');
    p.replaceChildren(...parts.map(s => { const span = document.createElement('span'); span.className = 'sent'; span.textContent = s; return span; }));
  }
  function run(root) { (root.querySelectorAll ? root : document).querySelectorAll('p,li,dd').forEach(chunk); }
  let queued = false;
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; run(document); }); };
  const start = () => {
    const css = document.createElement('style');
    css.id = 'chunk-text-style';
    const S=':is(#k#k#k#k#k#k,html) body ';
    css.textContent = S+'.chunked,'+S+'.one-sent,'+S+'.chunked>span.sent{line-height:1.42!important}'+S+'.chunked>span.sent{display:block!important;margin:0 0 .95em!important}'+S+'.chunked>span.sent:last-child{margin-bottom:0!important}'+S+'.sent-indent.one-sent,'+S+'.sent-indent>span.sent{text-indent:1em!important}'+S+'.sent-indent.chunked{text-indent:0!important}';
    document.head.append(css);
    run(document);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
