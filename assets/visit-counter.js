(() => {
  "use strict";
  const start = () => {
    const brand = document.querySelector("header .brand");
    if (!brand) return;
    const copy = brand.querySelector(":scope > span:last-child");
    if (!copy) return;
    copy.classList.add("brand-copy");
    let counter = copy.querySelector(".brand-visit-count");
    if (!counter) {
      counter = document.createElement("small");
      counter.className = "brand-visit-count";
      counter.setAttribute("aria-live", "polite");
      counter.innerHTML = '👁 <span class="site-visit-count">…</span> visits';
      copy.appendChild(counter);
    }
    const value = counter.querySelector(".site-visit-count");
    if (!value) return;
    fetch("/api/visits", {
      method: "POST",
      headers: { accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (!Number.isSafeInteger(d.count) || d.count < 0) throw Error();
        value.textContent = d.count.toLocaleString("en-IN");
      })
      .catch(() => {
        value.textContent = "—";
      });
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
