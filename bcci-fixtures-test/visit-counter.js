(() => {
  "use strict";
  const output = document.getElementById("siteVisitCount");
  if (!output) return;

  const endpoint = "/api/visits";
  const storageKey = "tvfc_bcci_visit_counted_v1";
  const today = new Date().toISOString().slice(0, 10);

  async function updateCount() {
    try {
      let response;
      if (localStorage.getItem(storageKey) !== today) {
        response = await fetch(endpoint, {
          method: "POST",
          headers: { "accept": "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
        if (response.ok) localStorage.setItem(storageKey, today);
      } else {
        response = await fetch(endpoint, {
          method: "GET",
          headers: { "accept": "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
      }
      if (!response.ok) throw new Error("Visit count unavailable");
      const data = await response.json();
      if (Number.isSafeInteger(data.count) && data.count >= 0) {
        output.textContent = data.count.toLocaleString("en-IN");
      } else {
        throw new Error("Invalid visit count");
      }
    } catch {
      output.textContent = "—";
    }
  }

  updateCount();
})();
