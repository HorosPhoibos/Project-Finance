// Sinkron progres antarperangkat lewat Cloudflare KV (binding bernama PROGRESS).
// Endpoint ini sudah dilindungi _middleware.js (wajib login dulu).
const KEY = "progress:v1";
const MAX_BYTES = 512 * 1024;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function onRequestGet({ env }) {
  if (!env.PROGRESS) return json({ error: "KV PROGRESS belum di-bind" }, 501);
  const v = await env.PROGRESS.get(KEY);
  return v ? new Response(v, { headers: { "content-type": "application/json", "cache-control": "no-store" } }) : json(null);
}

export async function onRequestPut({ request, env }) {
  if (!env.PROGRESS) return json({ error: "KV PROGRESS belum di-bind" }, 501);
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_BYTES) return json({ error: "terlalu besar" }, 413);
  let data;
  try { data = JSON.parse(body); } catch { return json({ error: "JSON tidak valid" }, 400); }
  if (!data || typeof data !== "object" || typeof data.updatedAt !== "number") return json({ error: "format tidak dikenal" }, 400);
  // Jangan timpa data yang lebih baru dari perangkat lain
  const cur = await env.PROGRESS.get(KEY, "json");
  if (cur && cur.updatedAt > data.updatedAt) return json({ ok: false, reason: "server lebih baru", updatedAt: cur.updatedAt }, 409);
  await env.PROGRESS.put(KEY, body);
  return json({ ok: true });
}
