/* Sentuhan: jam live + status BEI, angka menghitung naik, stempel segel, pintasan keyboard. */
(() => {
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Jam WIB + status sesi BEI ----
function jkt() { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value])); return { d: p.weekday, h: +p.hour, m: +p.minute, s: +p.second }; }
function bei() {
  const { d, h, m } = jkt(), t = h * 60 + m; const fri = d === "Fri";
  if (d === "Sat" || d === "Sun") return ["tutup", "Bursa libur akhir pekan"];
  const s1 = [9 * 60, fri ? 11 * 60 + 30 : 12 * 60], s2 = [fri ? 14 * 60 : 13 * 60 + 30, 15 * 60 + 50];
  if (t < s1[0]) return ["tutup", "Pra-pembukaan — sesi I mulai 09.00"];
  if (t < s1[1]) return ["buka", "Sesi I berjalan"];
  if (t < s2[0]) return ["istirahat", `Istirahat — sesi II mulai ${fri ? "14.00" : "13.30"}`];
  if (t < s2[1]) return ["buka", "Sesi II berjalan"];
  return ["tutup", "Bursa sudah tutup hari ini"];
}
let clockT;
function mountClock() {
  const cert = $(".cert > div"); if (!cert || $("#liveClock")) return;
  const el = document.createElement("div"); el.id = "liveClock"; el.className = "live-clock"; cert.prepend(el);
  clearInterval(clockT);
  const tick = () => { if (!el.isConnected) return clearInterval(clockT); const { h, m, s } = jkt(); const [st, txt] = bei();
    el.innerHTML = `<span class="lc-time">${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}<small>:${String(s).padStart(2, "0")} WIB</small></span><span class="lc-bei ${st}" title="Jadwal reguler; cek pengumuman BEI untuk hari libur bursa"><i></i>BEI ${st} · ${txt}</span>`; };
  tick(); clockT = setInterval(tick, 1000);
}

// ---- Angka menghitung naik ----
function countUp(root) {
  if (reduce()) return;
  root.querySelectorAll(".stat b, .count .num, .srs-kpi b, .tm-kv b").forEach((b) => {
    if (b.dataset.cu) return; b.dataset.cu = 1;
    const node = [...b.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue)); if (!node) return;
    const raw = node.nodeValue, m = raw.match(/-?\d[\d.]*(,\d+)?/); if (!m) return;
    const target = parseFloat(m[0].replace(/\./g, "").replace(",", ".")); if (!Number.isFinite(target) || target === 0) return;
    const dec = (m[1] || "").length ? m[1].length - 1 : 0, t0 = performance.now(), dur = 700;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.nodeValue = raw.replace(m[0], (target * e).toLocaleString("id-ID", { minimumFractionDigits: dec, maximumFractionDigits: dec })); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// ---- Stempel segel ----
function stamp(text = "Tuntas") {
  const el = document.createElement("div"); el.className = "stamp"; el.setAttribute("role", "status");
  el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="44" class="dash"/><path d="M38 70 L52 54 L64 63 L84 40"/><circle cx="84" cy="40" r="4" class="dot"/></svg><b>${text}</b>`;
  document.body.appendChild(el); setTimeout(() => el.remove(), reduce() ? 1200 : 1900);
}

// ---- Pintasan keyboard ----
const GO = { b: "beranda", s: "screener", l: "latihan", m: "materi", k: "kelas-nol", p: "pantau", j: "jurnal", r: "rencana", a: "jalur-aksi", g: "glosarium" };
let pendingG = 0;
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(document.activeElement.tagName) || document.querySelector("dialog[open]")) return;
  if (e.key === "?") { e.preventDefault(); window.RA_HELP?.(); return; }
  if (e.key === "g") { pendingG = Date.now(); return; }
  if (pendingG && Date.now() - pendingG < 1200 && GO[e.key]) { location.hash = GO[e.key]; pendingG = 0; }
});
window.RA_HELP_HTML = `<h2>Pintasan keyboard</h2><dl class="keys">${[["⌘K / Ctrl K", "Cari apa saja"], ["/", "Cari (dari halaman)"], ...Object.entries(GO).map(([k, v]) => [`g lalu ${k}`, v.replace("-", " ")]), ["1 · 2 · 3", "Nilai flashcard: lupa · ragu · hafal"], ["Spasi", "Balik flashcard"], ["?", "Tampilkan bantuan ini"]].map(([k, v]) => `<dt><kbd>${k}</kbd></dt><dd>${v}</dd>`).join("")}</dl>`;

// Amati halaman: jam di beranda + angka menghitung naik
addEventListener("DOMContentLoaded", () => {
  const main = $("#main"); if (!main) return; let t;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { mountClock(); countUp(main); }, 60); }).observe(main, { childList: true, subtree: true });
});
window.RA_STAMP = stamp;
})();
