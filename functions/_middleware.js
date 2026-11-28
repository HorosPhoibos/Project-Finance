// Cloudflare Pages middleware: satu password untuk seluruh situs.
// Password TIDAK ada di kode. Isi di Cloudflare dashboard sebagai secret bernama SITE_PASSWORD.
// Cookie sesi = expiry + HMAC-SHA256(expiry) dengan kunci turunan dari SITE_PASSWORD,
// jadi mengganti password otomatis mengeluarkan semua sesi lama.

const COOKIE = "ra_session";
const SESSION_DAYS = 30;
const enc = new TextEncoder();

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode("ruang-analis:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex) => new Uint8Array((hex.match(/../g) || []).map((h) => parseInt(h, 16)));

async function makeToken(secret) {
  const exp = Date.now() + SESSION_DAYS * 86400000;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(String(exp)));
  return `${exp}.${toHex(sig)}`;
}
async function validToken(secret, token) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  // crypto.subtle.verify membandingkan dalam waktu konstan
  return crypto.subtle.verify("HMAC", await hmacKey(secret), fromHex(sig), enc.encode(exp));
}
async function passwordMatches(secret, given) {
  // Bandingkan digest agar panjang sama & waktu konstan
  const key = await hmacKey(secret);
  const a = await crypto.subtle.sign("HMAC", key, enc.encode(secret));
  return crypto.subtle.verify("HMAC", key, a, enc.encode(String(given || "")));
}
function getCookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

function loginPage(error = "", status = 200) {
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Masuk — Ruang Analis</title>
<style>
:root{--paper:#EDF0EA;--surface:#F8FAF6;--ink:#15232A;--muted:#56686B;--line:#C9D2C7;--green:#22584A;--red:#A23A3A;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--paper:#0E1618;--surface:#152024;--ink:#E3E9E3;--muted:#95A6A2;--line:#2A3B3F;--green:#78BCA4;--red:#E58A85}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif;padding:20px}
form{width:min(380px,100%);background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:28px;display:grid;gap:14px}
h1{margin:0;font-size:1.5rem}p{margin:0;color:var(--muted)}input{width:100%;min-height:46px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit}
input:focus{outline:none;border-color:var(--green);box-shadow:0 0 0 3px color-mix(in srgb,var(--green) 25%,transparent)}
button{min-height:46px;border:0;border-radius:8px;background:var(--green);color:var(--surface);font:inherit;font-weight:600;cursor:pointer}
.err{color:var(--red);font-weight:600}
</style></head><body><form method="post" action="/__login">
<h1>Ruang Analis</h1><p>Masukkan password untuk membuka ruang belajarmu.</p>
${error ? `<p class="err" role="alert">${error}</p>` : ""}
<label for="pw" style="font-weight:600">Password</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Masuk</button></form></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const secret = env.SITE_PASSWORD;

  if (!secret) {
    return new Response("SITE_PASSWORD belum diatur di Cloudflare (Settings → Variables and Secrets).", { status: 500 });
  }

  if (url.pathname === "/__logout") {
    return new Response(null, { status: 302, headers: { location: "/", "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
  }

  if (url.pathname === "/__login" && request.method === "POST") {
    const form = await request.formData().catch(() => null);
    if (form && (await passwordMatches(secret, form.get("password")))) {
      const token = await makeToken(secret);
      return new Response(null, { status: 303, headers: { location: "/", "set-cookie": `${COOKIE}=${token}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    await new Promise((r) => setTimeout(r, 600)); // perlambat tebak-tebakan
    return loginPage("Password salah. Coba lagi.", 401);
  }

  if (url.pathname === "/__login") return loginPage();

  if (await validToken(secret, getCookie(request, COOKIE))) {
    const res = await next();
    const out = new Response(res.body, res);
    out.headers.set("x-robots-tag", "noindex");
    return out;
  }

  // Data pribadi (progres) selalu butuh login
  if (url.pathname.startsWith("/api/")) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { "content-type": "application/json" } });

  // Mode publik (default): halaman boleh dilihat siapa saja. Set PUBLIC_SITE=false untuk mengunci seluruh situs.
  if (String(env.PUBLIC_SITE ?? "true").toLowerCase() !== "false") return next();
  return loginPage();
}
