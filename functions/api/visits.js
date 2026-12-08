const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
};

function reply(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

async function visitorKey(ip) {
  const bytes = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function onRequestGet({ env }) {
  if (!env.VISIT_COUNTER) return reply({ error: "Visit counter is not configured." }, 503);
  const count = Math.max(1000, Number((await env.VISIT_COUNTER.get("total-visits")) || 1000));
  const safeCount = Number.isSafeInteger(count) && count >= 1000 ? count : 1000;
  if (safeCount !== count) await env.VISIT_COUNTER.put("total-visits", String(safeCount));
  return reply({ count: safeCount });
}

export async function onRequestPost({ request, env }) {
  if (!env.VISIT_COUNTER) return reply({ error: "Visit counter is not configured." }, 503);

  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return reply({ error: "Forbidden." }, 403);

  // Count at most one visit per IP in a 30-minute window; only a short-lived
  // one-way hash is stored, never the raw IP address.
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (ip) {
    const key = "seen:" + (await visitorKey(ip));
    if (await env.VISIT_COUNTER.get(key)) {
      const current = Math.max(1000, Number((await env.VISIT_COUNTER.get("total-visits")) || 1000));
      return reply({ count: Number.isSafeInteger(current) && current >= 1000 ? current : 1000 });
    }
    await env.VISIT_COUNTER.put(key, "1", { expirationTtl: 1800 });
  }

  const current = Math.max(1000, Number((await env.VISIT_COUNTER.get("total-visits")) || 1000));
  const next = (Number.isSafeInteger(current) && current >= 1000 ? current : 1000) + 1;
  await env.VISIT_COUNTER.put("total-visits", String(next));
  return reply({ count: next });
}
