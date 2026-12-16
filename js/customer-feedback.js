(() => {
  "use strict";
  const pressed = "data-feedback-pressed";
  const timers = new WeakMap();
  let navigating = false;
  function reset(){ navigating=false; document.querySelectorAll("["+pressed+"]").forEach(el=>el.removeAttribute(pressed)); }
  addEventListener("pageshow",reset);
  function mark(node) {
    if(getComputedStyle(node).position==="static") node.style.position="relative";
    node.setAttribute(pressed,"");
    clearTimeout(timers.get(node));
    timers.set(node,setTimeout(()=>node.removeAttribute(pressed),650));
  }
  document.addEventListener("click",event=>{
    if(!event.isTrusted||event.button!==0||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey) return;
    const node=event.target.closest('button, a[href], summary, input[type="radio"], input[type="checkbox"], select');
    if(!node||node.matches(".star-home")||node.disabled||node.getAttribute("aria-disabled")==="true") return;
    const ownSound=node.matches("#table button.back,#askYes,#resultSubmit,#toPay,#flipBtn");
    const ownView=node.matches("input,select,.fp-btn,#resultSubmit");
    if(!ownSound && window.SBSound) SBSound.play("tap");
    if(!ownView) mark(node);
    const localButtonLink=node.matches('a.btn,a.kf-btn,a.pickcard,.tabs a') && !node.closest("[data-quick-nav]") && !node.matches(".nav-pick,[download]") && (!node.target||node.target==="_self");
    if(!localButtonLink || event.defaultPrevented || !["http:","https:","file:"].includes(node.protocol) || node.origin!==location.origin) return;
    event.preventDefault();
    if(!navigating){navigating=true;setTimeout(()=>{ location.assign(node.href); setTimeout(reset,550); },170);}
  },true);
})();
