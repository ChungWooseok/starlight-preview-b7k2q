(() => {
  "use strict";
  const links = Array.from(document.querySelectorAll("[data-quick-nav] > a, .nav-pick"));
  let busy = false;
  for (const a of links) {
    const check = document.createElement("span");
    check.className = "kf-nav-check"; check.setAttribute("aria-hidden","true"); check.textContent = "✓";
    a.prepend(check);
    a.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || a.target === "_blank") return;
      if (a.protocol !== "http:" && a.protocol !== "https:" && a.protocol !== "file:") return;
      event.preventDefault();
      if (busy) return;
      busy = true;
      a.classList.add("is-picked");
      window.setTimeout(() => {
        window.location.assign(a.href);
        window.setTimeout(clear, 500);
      }, 650);
    });
  }
  function clear() { busy = false; links.forEach(a => a.classList.remove("is-picked")); }
  window.addEventListener("pageshow",clear);
})();
