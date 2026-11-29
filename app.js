/* Ruang Analis — semua progres disimpan di localStorage, dan disinkron ke Cloudflare KV bila tersedia. */
(() => {
"use strict";

// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n, d = 1) => Number.isFinite(n) ? n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–";
const pct = (n, d = 1) => Number.isFinite(n) ? fmt(n * 100, d) + "%" : "–";
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const DAY = 86400000;
const topicById = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
const LETTERS = ["A", "B", "C"];

// ---------- state ----------
const KEY = "ruang-analis.v1";
const defaults = () => ({
  v: 1, updatedAt: 0, level: 1, examDate: "", startDate: todayKey(), hoursPerWeek: 10,
  modules: {}, topicStatus: {}, log: {}, cards: {}, flash: { topic: "all", idx: 0 },
  quiz: {}, cases: {}, errors: [], analyses: [], lastRoute: "beranda", timer: null, jobs: { kw: "equity research analyst", loc: "Jakarta" },
});
// Hanya terima bentuk data yang dikenal (melindungi dari file cadangan / data cloud yang rusak atau berbahaya)
function sanitize(d) {
  const o = defaults(); if (!d || typeof d !== "object") return o;
  const date = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  o.level = [1, 2, 3].includes(d.level) ? d.level : 1; o.examDate = date(d.examDate); o.startDate = date(d.startDate) || o.startDate;
  o.hoursPerWeek = +d.hoursPerWeek || 10; o.lastRoute = typeof d.lastRoute === "string" ? d.lastRoute.replace(/[^a-z0-9-]/g, "") : "beranda";
  for (const k of ["modules", "topicStatus", "log", "cards", "quiz", "cases", "flash", "jobs", "kelas", "tm", "flow", "session", "srsNew"]) if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k])) o[k] = JSON.parse(JSON.stringify(d[k]));
  for (const k of ["errors", "analyses", "watch", "porto", "journal"]) if (Array.isArray(d[k])) o[k] = JSON.parse(JSON.stringify(d[k].slice(0, 500)));
  if (typeof d.privNote === "string") o.privNote = d.privNote.slice(0, 100000);
  if (d.timer && Number.isFinite(d.timer.start) && Number.isFinite(d.timer.len)) o.timer = { start: d.timer.start, len: d.timer.len };
  o.updatedAt = +d.updatedAt || 0; return o;
}
let S;
try { S = sanitize(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = defaults(); }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { setSync("Penyimpanan penuh/terblokir — unduh cadangan", "err"); return false; } }

let syncTimer = null;
let cloud = "unknown"; // unknown | on | off
function save() {
  S.updatedAt = Date.now();
  if (S.errors.length > 300) S.errors.length = 300;
  persist();
  if (cloud !== "off") { clearTimeout(syncTimer); syncTimer = setTimeout(pushCloud, 1200); }
}
function setSync(text, cls) { const el = $("#syncStatus"); if (el) { el.textContent = text; el.className = "sync " + (cls || ""); } }

async function pullCloud() {
  try {
    const r = await fetch("api/progress", { headers: { accept: "application/json" }, cache: "no-store" });
    if (r.status === 401) { cloud = "off"; setSync("Mode tamu · masuk untuk sinkron"); const el = $("#syncStatus"); el.innerHTML = `<a href="/__login">Mode tamu · masuk untuk sinkron</a>`; return; }
    if (!r.ok || !(r.headers.get("content-type") || "").includes("json")) throw new Error("no api");
    const remote = await r.json();
    cloud = "on";
    if (remote && remote.updatedAt > (S.updatedAt || 0)) {
      S = sanitize(remote);
      persist();
      render();
    } else if (!remote || remote.updatedAt < S.updatedAt) { pushCloud(); }
    setSync("Tersinkron ke cloud", "cloud");
  } catch { cloud = "off"; setSync("Tersimpan di perangkat ini"); }
}
async function pushCloud() {
  if (cloud === "off") return;
  try {
    const r = await fetch("api/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(S) });
    if (r.status === 409) { pullCloud(); return; }
    if (!r.ok) throw new Error(r.status);
    cloud = "on"; setSync("Tersinkron ke cloud", "cloud");
  } catch { setSync("Gagal sinkron — data aman di perangkat", "err"); }
}

// ---------- routing ----------
const ICON = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2-6-2zM9 4v14M15 6v14"/>',
  plan: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  cases: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  practice: '<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 3h12a2 2 0 012 2v11"/>',
  formula: '<path d="M5 6h6M8 3v6M5 18l5-5M5 13l5 5M14 8h6M14 16h6M14 19h6"/>',
  tools: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
  career: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
  wisdom: '<path d="M4 5h7a3 3 0 013 3v12a2 2 0 00-2-2H4zM20 5h-6"/><path d="M20 5v13h-6"/>',
  links: '<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  versus: '<path d="M4 6l4 12 4-12M20 7c-1-1-2.5-1.5-4-1-2 .7-2 3 0 3.8l1 .4c2 .8 2 3.1 0 3.8-1.5.5-3 0-4-1"/>',
  grid: '<rect x="3" y="3" width="10" height="11" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="15" y="11" width="6" height="10" rx="1"/><rect x="3" y="16" width="10" height="5" rx="1"/>',
  pie: '<path d="M12 3v9h9a9 9 0 11-9-9z"/><path d="M15 3.5A9 9 0 0120.5 9H15z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  abc: '<path d="M4 18l3.5-10L11 18M5.2 14h4.6M14 8h3.5a2 2 0 010 4H14zm0 4h4a2 2 0 010 4h-4z"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>',
  screen: '<path d="M4 19h16"/><path d="M6 16v-5M10 16V8M14 16v-3M18 16V5"/>',
  cart: '<path d="M3 12h13l3-6"/><circle cx="7" cy="18" r="2"/><circle cx="15" cy="18" r="2"/><path d="M5 12V8h8v4M8 5c0-1 1-2 2-2"/>',
  alert: '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h0"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/>',
  book: '<path d="M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const ROUTES = [
  { id: "beranda", label: "Beranda", icon: "home", r: renderHome },
  { id: "materi", label: "Peta materi", icon: "map", r: renderMap },
  { id: "rencana", label: "Rencana & timer", icon: "plan", r: renderPlan },
  { id: "kasus", label: "Studi kasus", icon: "cases", r: renderCases },
  { id: "latihan", label: "Flashcard & kuis", icon: "practice", r: renderPractice },
  { id: "rumus", label: "Lembar rumus", icon: "formula", r: renderFormulas },
  { id: "alat", label: "Kalkulator analis", icon: "tools", r: renderTools },
  { id: "karier", label: "Karier & interview", icon: "career", r: renderCareer },
  { id: "pengalaman", label: "Kata kandidat", icon: "wisdom", r: renderWisdom },
  { id: "sumber", label: "Sumber resmi", icon: "links", r: renderResources },
];
// Halaman tambahan dari file lain (screener.js, extras.js) menyisip setelah halaman tertentu
for (const x of window.EXTRA_ROUTES || []) {
  const at = ROUTES.findIndex((r) => r.id === x.after);
  ROUTES.splice(at >= 0 ? at + 1 : ROUTES.length, 0, { ...x, r: (main) => x.r(main, RA) });
}
const TAB_IDS = ["beranda", "screener", "materi", "latihan"];
const TAB_LABEL = { beranda: "Beranda", screener: "Pasar", materi: "Belajar", latihan: "Latihan" };

// Navigasi dikelompokkan; label pendek di menu, judul lengkap di halaman
const GROUPS = [
  ["harian", "Harian", ["beranda", "pantau", "jurnal", "rencana"]],
  ["pasar", "Pasar & analisis", ["screener", "bandingkan", "peta-sektor", "portofolio", "mesin-waktu", "alat"]],
  ["belajar", "Belajar CFA", ["kelas-nol", "kenapa-penting", "materi", "latihan", "rumus", "glosarium"]],
  ["forensik", "Kasus & forensik", ["kasus", "jalur-aksi", "skandal", "wawasan"]],
  ["karier", "Karier & pustaka", ["karier", "pengalaman", "sumber", "buku"]],
];
const SHORT = { "rencana": "Rencana & timer", "latihan": "Flashcard & kuis", "skandal": "Skandal", "wawasan": "Wawasan", "alat": "Kalkulator", "karier": "Karier & interview", "pengalaman": "Kata kandidat", "portofolio": "Portofolio", "screener": "Screener", "jalur-aksi": "Aksi korporasi", "kenapa-penting": "Kenapa penting?" };
const navLabel = (r) => SHORT[r.id] || r.label;
function navGroups() {
  const seen = new Set();
  const out = GROUPS.map(([id, name, ids]) => ({ id, name, items: ids.map((x) => ROUTES.find((r) => r.id === x)).filter(Boolean).map((r) => (seen.add(r.id), r)) }));
  const rest = ROUTES.filter((r) => !seen.has(r.id)); if (rest.length) out.push({ id: "lain", name: "Lainnya", items: rest });
  return out.filter((g) => g.items.length);
}
function buildNav() {
  $("#nav").innerHTML = navGroups().map((g) => `<div class="nav-group" role="group" aria-labelledby="ng-${g.id}"><span class="nav-label" id="ng-${g.id}">${g.name}</span>${g.items.map((r) => `<a href="#${r.id}" data-r="${r.id}">${svg(r.icon)}<span>${navLabel(r)}</span></a>`).join("")}</div>`).join("");
  $("#tabbar").innerHTML = TAB_IDS.map((id) => { const r = ROUTES.find((x) => x.id === id); return r ? `<a href="#${id}" data-r="${id}">${svg(r.icon)}<span>${TAB_LABEL[id] || navLabel(r)}</span>${id === "latihan" && dueCount() ? `<em class="badge">${dueCount()}</em>` : ""}</a>` : ""; }).join("")
    + `<button type="button" id="moreBtn">${svg("menu")}<span>Menu</span></button>`;
  $("#moreBtn").addEventListener("click", () => openSheet(`<h2>Semua halaman</h2><button class="search-btn" type="button" data-palette>${svg("search")}<span>Cari saham, rumus, istilah…</span></button><button class="link-btn" type="button" data-help>Pintasan keyboard</button><nav class="sheet-nav">${navGroups().map((g) => `<div><span class="nav-label">${g.name}</span>${g.items.map((r) => `<a href="#${r.id}" data-close>${svg(r.icon)}<span>${navLabel(r)}</span></a>`).join("")}</div>`).join("")}</nav><button class="link-btn" type="button" data-settings>Cadangan &amp; pengaturan</button>`));
}
function current() { const h = location.hash.slice(1).split("/")[0]; return ROUTES.find((r) => r.id === h) || null; }
function render() {
  const route = current() || ROUTES.find((r) => r.id === S.lastRoute) || ROUTES[0];
  if (!location.hash) history.replaceState(null, "", "#" + route.id);
  $$("[data-r]").forEach((a) => a.dataset.r === route.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("#brandLevel").textContent = "Pasar · CFA Level " + ["I", "II", "III"][S.level - 1];
  const main = $("#main");
  main.innerHTML = "";
  route.r(main);
  main.classList.remove("enter"); void main.offsetWidth; main.classList.add("enter");
  if (S.lastRoute !== route.id) { S.lastRoute = route.id; persist(); }
  document.title = route.label + " — Ruang Analis";
}
let lastBase = null;
window.addEventListener("hashchange", () => {
  const base = location.hash.slice(1).split("/")[0]; const same = base === lastBase; lastBase = base;
  const y = scrollY; render();
  if (!same) { window.scrollTo(0, 0); const h = $("#main h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else { window.scrollTo(0, y); $(`#main [data-sub="${location.hash.split("/")[1]}"]`)?.focus({ preventScroll: true }); }
});

// ---------- derived numbers ----------
function l1Progress() {
  let done = 0, total = 0, weighted = 0, wTotal = 0;
  TOPICS.forEach((t) => {
    const d = t.modules.filter((_, i) => S.modules[t.id + ":" + i]).length;
    done += d; total += t.modules.length;
    const mid = (t.w[1][0] + t.w[1][1]) / 2;
    weighted += mid * (d / t.modules.length); wTotal += mid;
  });
  return { done, total, pct: weighted / wTotal };
}
const STATUS = ["Belum", "Baca", "Latihan", "Siap"];
function levelProgress() {
  if (S.level === 1) return l1Progress().pct;
  const items = S.level === 2 ? TOPICS.map((t) => ({ id: "l2:" + t.id, w: t.w[2] })) : L3_AREAS.map((a) => ({ id: a.id, w: a.w }));
  let s = 0, w = 0;
  items.forEach((it) => { const mid = (it.w[0] + it.w[1]) / 2; s += mid * ((S.topicStatus[it.id] || 0) / 3); w += mid; });
  return s / w;
}
function totalMinutes() { return Object.values(S.log).reduce((a, b) => a + b, 0); }
function streak() {
  let n = 0, d = new Date();
  if (!S.log[todayKey(d)]) d = new Date(d - DAY);
  while (S.log[todayKey(d)]) { n++; d = new Date(d - DAY); }
  return n;
}
function daysLeft() { if (!S.examDate) return null; return Math.ceil((new Date(S.examDate + "T09:00:00") - new Date()) / DAY); }
function nextModule() {
  for (const id of ["qm", "eco", "fsa", "ci", "eq", "fi", "der", "alt", "pm", "eth"]) for (let i = 0, t = topicById[id]; i < t.modules.length; i++) if (!S.modules[t.id + ":" + i]) return { t, i, name: t.modules[i] };
  return null;
}
function quizStats() {
  const by = {};
  const add = (t, ok) => { by[t] = by[t] || { n: 0, ok: 0 }; by[t].n++; if (ok) by[t].ok++; };
  QUIZ.forEach((q, i) => { const a = S.quiz[i]; if (a !== undefined) add(q.t, a === q.a); });
  return by;
}
function mastered() { return Object.values(S.cards).filter((v) => (typeof v === "number" ? v : v?.b) >= 4).length; }

// ---------- HOME ----------
function renderHome(main) {
  const left = daysLeft();
  const p = levelProgress();
  const nm = S.level === 1 ? nextModule() : null;
  const qs = quizStats();
  const weak = Object.entries(qs).filter(([, v]) => v.n >= 1).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
  const mins = totalMinutes();
  const hoursTarget = S.level === 1 ? 300 : S.level === 2 ? 325 : 350;
  const last = ROUTES.find((r) => r.id === S.lastRoute && r.id !== "beranda");
  main.innerHTML = `
  <section class="cert" aria-label="Hitung mundur ujian">
    <canvas id="guilloche" aria-hidden="true"></canvas>
    <div>
      <p class="hello">${greeting()}, calon charterholder.</p>
      <h1>Satu modul hari ini lebih baik dari sepuluh besok.</h1>
      <p class="sub">${nm ? `Berikutnya: <b>${esc(nm.name)}</b> — ${esc(nm.t.short)}.` : S.level === 1 ? "Semua modul Level I sudah dicentang. Saatnya mock exam." : "Atur status tiap topik di Peta materi."}</p>
      <div class="btn-row" style="margin-top:18px">
        <a class="btn" href="#rencana">Mulai sesi fokus</a>
        ${last ? `<a class="btn ghost" href="#${last.id}">Lanjutkan: ${last.label}</a>` : `<a class="btn ghost" href="#materi">Buka peta materi</a>`}
      </div>
    </div>
    <div class="count">
      ${left === null ? `<div class="num">—</div><div class="lbl">hari menuju ujian</div><button class="link-btn on-dark" type="button" id="setExam">Atur tanggal ujian</button>`
        : `<div class="num">${Math.max(left, 0)}</div><div class="lbl">hari menuju ujian Level ${["I", "II", "III"][S.level - 1]}</div><div class="date">${new Date(S.examDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>`}
    </div>
  </section>

  ${sessionHTML(nm)}

  <section>
    ${S.updatedAt && (p > 0 || mins > 0 || mastered() > 0) ? `<div class="grid g4">
      <div class="panel stat"><b>${pct(p, 0)}</b><span>materi tertimbang bobot ujian</span><div class="bar"><i style="width:${p * 100}%"></i></div></div>
      <div class="panel stat"><b>${fmt(mins / 60, 1)} <small style="font-size:1rem">jam</small></b><span>dari ±${hoursTarget} jam yang umum disarankan</span><div class="bar gold"><i style="width:${Math.min(100, mins / 60 / hoursTarget * 100)}%"></i></div></div>
      <div class="panel stat"><b>${streak()} hari</b><span>beruntun belajar</span></div>
      <div class="panel stat"><b>${mastered()}/${CARDS.length}</b><span>flashcard sudah hafal</span></div>
    </div>
  ` : `<a class="panel start-here" href="#kelas-nol"><b>Baru mulai? Buka Kelas Nol</b><span class="muted">7 bab interaktif dari satu gerobak nasi goreng. Setelah itu angka-angka di halaman ini mulai terisi.</span></a>`}</section>

  <section class="grid g2">
    <div class="panel">
      <div class="sec-head"><h3>26 minggu terakhir</h3><span class="muted small">kotak = 1 hari</span></div>
      <div class="heat" id="heat"></div>
    </div>
    <div class="panel">
      <div class="sec-head"><h3>Topik yang perlu dikejar</h3><a href="#latihan" class="small">Kerjakan kuis</a></div>
      ${weak.length ? `<ul class="list">${weak.map(([t, v]) => `<li><b>${esc(topicById[t].name)}</b><span class="muted small">${v.ok}/${v.n} benar di kuis</span></li>`).join("")}</ul>`
        : `<p class="muted">Kerjakan kuis dulu — topik dengan skor terendah muncul di sini.</p>`}
      ${S.errors.length ? `<p class="small" style="margin-top:10px">${S.errors.length} soal ada di catatan kesalahan. <a href="#latihan/salah">Ulangi sekarang</a></p>` : ""}
    </div>
  </section>

  <section>
    <div class="sec-head"><h2>Cuaca hari ini</h2><span class="muted small">Open-Meteo · diperbarui saat halaman dibuka</span></div>
    <div class="weather" id="wx"><div class="wx main"><span class="wx-city">Jakarta</span><b>…</b></div></div>
  </section>

  <section class="grid g2">
    <a class="panel daily-insight" href="#wawasan" style="text-decoration:none;color:inherit" id="dIns"></a>
    <a class="panel" href="#screener" style="text-decoration:none;color:inherit;display:grid;gap:6px" id="scrTeaser"><span class="muted small">Screener hari ini · Graham Defensif</span><b style="font-size:1.1rem">Memuat…</b></a>
  </section>

  <section>
    <div class="sec-head"><h2>Pasar hari ini</h2><span class="muted small">Grafik: TradingView · movers: data mingguan Yahoo</span></div>
    <div class="market"><div class="panel mk-widget" id="mkt"></div>
      <div class="grid"><div class="panel"><h3>Naik minggu ini</h3><ol class="movers" id="mvUp"><li class="muted small">Memuat…</li></ol></div>
      <div class="panel"><h3>Turun minggu ini</h3><ol class="movers" id="mvDn"></ol></div>
      <div class="panel"><h3>Sektor minggu ini</h3><div id="mvSec"></div></div></div></div>
  </section>`;
  drawGuilloche($("#guilloche"));
  drawHeat($("#heat"));
  window.RA_WEATHER?.($("#wx"));
  const ins = window.RA_INSIGHTS; if (ins) { const k = Math.floor(Date.now() / DAY) % ins.length; $("#dIns").innerHTML = `<span class="in-n">${String(k + 1).padStart(2, "0")}</span><span style="display:grid;gap:4px"><span class="muted small">Hal yang jarang dipikirkan</span><b style="font-size:1.1rem">${esc(ins[k][0])}</b><span class="read small">${esc(ins[k][1])}</span></span>`; }
  window.RA_SCREENER?.load().then(() => { const L = window.RA_SCREENER.LENSES[0]; const top = window.RA_SCREENER.evaluate(L).list.slice(0, 5); const el = $("#scrTeaser"); if (el) el.innerHTML = `<span class="muted small">Screener hari ini · ${esc(L.name)}</span><b style="font-size:1.6rem;letter-spacing:-0.02em">${top.length ? top.map((r) => r.s.code).join(" · ") : "Belum ada yang lolos"}</b><span class="small muted">Klik untuk melihat 12 lensa investor & rincian hitungannya</span>`; }).catch(() => {});
  $("#setExam")?.addEventListener("click", () => { location.hash = "rencana"; });
  bindSession();
  tvScript($("#mkt"), "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js", { colorTheme: dark() ? "dark" : "light", dateRange: "1M", showChart: true, locale: "id", width: "100%", height: 520, isTransparent: true, showSymbolLogo: false, showFloatingTooltip: true,
    tabs: [
      { title: "Indonesia", symbols: [{ s: "IDX:COMPOSITE", d: "IHSG" }, { s: "IDX:LQ45", d: "LQ45" }, { s: "IDX:IDX30", d: "IDX30" }, { s: "TVC:ID10Y", d: "Yield SUN 10 thn" }] },
      { title: "Komoditas", symbols: [{ s: "COMEX:GC1!", d: "Emas" }, { s: "TVC:UKOIL", d: "Minyak Brent" }, { s: "MYX:FCPO1!", d: "CPO (Bursa Malaysia)" }, { s: "ICEEUR:NCF1!", d: "Batu bara Newcastle" }] },
      { title: "Global", symbols: [{ s: "FOREXCOM:SPXUSD", d: "S&P 500" }, { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" }, { s: "TVC:US10Y", d: "Yield UST 10 thn" }, { s: "TVC:DXY", d: "Indeks dolar (DXY)" }] },
      { title: "Kurs", symbols: [{ s: "FX_IDC:USDIDR", d: "USD/IDR" }, { s: "FX_IDC:SGDIDR", d: "SGD/IDR" }, { s: "FX_IDC:EURIDR", d: "EUR/IDR" }, { s: "FX_IDC:CNYIDR", d: "CNY/IDR" }] },
    ] });
  window.RA_SCREENER?.load().then((db) => {
    const weekAgo = (pr) => { const last = new Date(pr.at(-1)[0]); for (let k = pr.length - 2; k >= 0; k--) if ((last - new Date(pr[k][0])) / DAY >= 6) return pr[k][1]; return pr[0][1]; };
    const wk = db.stocks.filter((x) => x.prices?.length > 2).map((x) => ({ s: x, r: x.prices.at(-1)[1] / weekAgo(x.prices) - 1 })).sort((a, b) => b.r - a.r);
    const li = (o) => `<li><a href="#screener/graham/${o.s.code}"><b>${o.s.code}</b><span class="${o.r >= 0 ? "up" : "down"}">${o.r >= 0 ? "+" : ""}${pct(o.r, 1)}</span></a></li>`;
    if ($("#mvUp")) { $("#mvUp").innerHTML = wk.slice(0, 5).map(li).join(""); $("#mvDn").innerHTML = wk.slice(-5).reverse().map(li).join(""); }
    const sec = {}; wk.forEach((o) => { const k = o.s.sector || "Lainnya"; (sec[k] = sec[k] || []).push(o.r); });
    const rows = Object.entries(sec).map(([k, a]) => [k, a.reduce((x, y) => x + y, 0) / a.length]).sort((a, b) => b[1] - a[1]);
    const mx = Math.max(...rows.map((r) => Math.abs(r[1])), 0.001);
    if ($("#mvSec")) $("#mvSec").innerHTML = rows.map(([k, r]) => `<div class="sec-bar"><span>${esc(k)}</span><div><i class="${r >= 0 ? "pos" : "neg"}" style="width:${Math.abs(r) / mx * 50}%"></i></div><b class="${r >= 0 ? "up" : "down"}">${r >= 0 ? "+" : ""}${pct(r, 1)}</b></div>`).join("");
  }).catch(() => {});
}
// Sesi 60 menit: materi 20, soal 25, bedah emiten 15
function sessionHTML(nm) {
  const t = todayKey(); if (S.session?.d !== t) S.session = { d: t, done: {} };
  const dc = dueCount();
  const steps = [
    ["m", 20, "Materi", nm ? `${nm.name} (${nm.t.short})` : "Ulang modul terlemahmu", "#materi"],
    ["q", 25, "Soal", `${dc ? dc + " flashcard jatuh tempo" : "Flashcard baru"} + 5 soal kuis`, "#latihan"],
    ["a", 15, "Bedah emiten", `Tebak dulu ROE & PER ${emitenHariIni()}, lalu cek rinciannya`, `#screener/graham/${emitenHariIni()}`],
  ];
  const n = steps.filter(([k]) => S.session.done[k]).length;
  return `<section class="session" aria-label="Sesi 60 menit hari ini"><div class="ses-head"><div><h2>Sesi 60 menit hari ini</h2><p class="muted small">Materi singkat, latihan aktif, lalu praktik di data sungguhan.</p></div><div class="ring" style="--p:${n / 3}"><b>${n}/3</b></div></div>
  <ol class="ses-steps">${steps.map(([k, m, title, what, href]) => `<li class="${S.session.done[k] ? "done" : ""}"><label class="ses-check"><input type="checkbox" data-ses="${k}"${S.session.done[k] ? " checked" : ""}><span class="sr-only">Tandai selesai</span></label>
    <div><b>${title} <small>${m} menit</small></b><span>${esc(what)}</span></div><button class="btn sm" type="button" data-start-ses="${m}" data-go="${href}">Mulai</button></li>`).join("")}</ol></section>`;
}
function emitenHariIni() {
  const w = (S.watch || []).map((x) => x.code); const pool = w.length ? w : ["BBCA", "TLKM", "ICBP", "ASII", "BMRI", "UNVR", "ADRO", "KLBF", "INDF", "PGAS", "CPIN", "SMGR"];
  return pool[Math.floor(Date.now() / DAY) % pool.length];
}
function bindSession() {
  $$("[data-ses]").forEach((c) => c.addEventListener("change", () => { S.session.done[c.dataset.ses] = c.checked; save(); c.closest("li").classList.toggle("done", c.checked); const n = Object.values(S.session.done).filter(Boolean).length; const ring = $(".ring"); ring.style.setProperty("--p", n / 3); ring.querySelector("b").textContent = `${n}/3`; if (n === 3) window.RA_STAMP?.("Sesi tuntas"); }));
  $$("[data-start-ses]").forEach((b) => b.addEventListener("click", () => { S.timer = { start: Date.now(), len: +b.dataset.startSes }; save(); pill(); location.hash = b.dataset.go.slice(1); }));
}
// Pil timer melayang: terlihat di semua halaman saat sesi fokus berjalan
let pillT = null;
function pill() {
  let el = $("#timerPill");
  if (!S.timer) { el?.remove(); clearInterval(pillT); return; }
  if (!el) { el = document.createElement("a"); el.id = "timerPill"; el.href = "#rencana"; el.className = "timer-pill"; document.body.appendChild(el); }
  clearInterval(pillT);
  const upd = () => { if (!S.timer) return pill(); const left = S.timer.start + S.timer.len * 60000 - Date.now(); if (left <= 0) { finishTimer(true); return pill(); }
    el.innerHTML = `<i></i>${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`; el.style.setProperty("--p", 1 - left / (S.timer.len * 60000)); };
  upd(); pillT = setInterval(upd, 1000);
}
function greeting() { const h = new Date().getHours(); return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam"; }

function drawHeat(el) {
  const end = new Date(); const start = new Date(end - 181 * DAY);
  start.setDate(start.getDate() - start.getDay());
  let html = "";
  for (let d = new Date(start); d <= end; d = new Date(+d + DAY)) {
    const m = S.log[todayKey(d)] || 0;
    const l = m === 0 ? 0 : m < 45 ? 1 : m < 120 ? 2 : 3;
    html += `<i data-l="${l}" title="${d.toLocaleDateString("id-ID")}: ${m} menit"></i>`;
  }
  el.innerHTML = html;
}

let gObs = null;
function drawGuilloche(c) {
  if (!c) return;
  let raf; gObs?.disconnect();
  gObs = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => paintGuilloche(c)); });
  gObs.observe(c);
  paintGuilloche(c);
}
function paintGuilloche(c) {
  const dpr = window.devicePixelRatio || 1; const w = c.clientWidth, h = c.clientHeight;
  c.width = w * dpr; c.height = h * dpr; const x = c.getContext("2d"); x.scale(dpr, dpr);
  x.lineWidth = .6;
  const draw = (cx, cy, R, r, d, col) => {
    x.strokeStyle = col; x.beginPath();
    for (let t = 0; t <= Math.PI * 2 * 20; t += .02) {
      const px = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const py = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      t === 0 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.stroke();
  };
  const narrow = w < 600; const cx = narrow ? w * 1.0 : w * .9, cy = narrow ? h * .15 : h * .5, s = Math.max(w, h) * .55;
  draw(cx, cy, s * .62, s * .062, s * .16, "rgba(233,206,126,.55)");
  draw(cx, cy, s * .46, s * .043, s * .11, "rgba(244,241,228,.35)");
  draw(w * .05, h * 1.05, s * .5, s * .05, s * .12, "rgba(244,241,228,.22)");
}

// ---------- MAP ----------
function levelSeg() {
  return `<div class="seg" role="group" aria-label="Pilih level">${[1, 2, 3].map((l) => `<button type="button" data-level="${l}" aria-pressed="${S.level === l}">Level ${["I", "II", "III"][l - 1]}</button>`).join("")}</div>`;
}
function bindLevel(main) { $$("[data-level]", main).forEach((b) => b.addEventListener("click", () => { S.level = +b.dataset.level; save(); render(); })); }

function renderMap(main) {
  let body = "";
  if (S.level === 1) {
    const pr = l1Progress();
    body = `<p class="muted" style="margin-bottom:14px">${pr.done} dari ${pr.total} learning module dicentang · ${pct(pr.pct, 0)} tertimbang bobot.</p>
    <div class="note" style="margin-bottom:18px">Bobot di bawah untuk ujian 2026. Mulai ujian Februari 2027, CFA Institute menggeser bobot Level I: Ethics turun ke 10–15%, Quant naik ke 11–14%, dan beberapa topik lain ikut bergeser. Cocokkan dengan <a href="https://www.cfainstitute.org/programs/cfa-program/candidate-resources" target="_blank" rel="noopener">topic outline resmi</a> sesuai tanggal ujianmu.</div>
    <div class="grid g2">${TOPICS.map((t) => {
      const d = t.modules.filter((_, i) => S.modules[t.id + ":" + i]).length;
      return `<article class="panel topic">
        <div class="topic-head"><h3>${esc(t.name)}</h3><span class="w">${t.w[1][0]}–${t.w[1][1]}%</span></div>
        <div class="bar"><i style="width:${d / t.modules.length * 100}%"></i></div>
        <span class="small muted">${d}/${t.modules.length} modul</span>
        <details class="mods"${d < t.modules.length && d > 0 ? " open" : ""}><summary>Daftar modul</summary>
          ${t.modules.map((m, i) => { const k = t.id + ":" + i; return `<label class="mod${S.modules[k] ? " done" : ""}"><input type="checkbox" data-mod="${k}"${S.modules[k] ? " checked" : ""}><span>${esc(m)}</span></label>`; }).join("")}
        </details></article>`;
    }).join("")}</div>`;
  } else {
    const items = S.level === 2 ? TOPICS.map((t) => ({ id: "l2:" + t.id, name: t.name, w: t.w[2] })) : L3_AREAS;
    body = `<div class="note" style="margin-bottom:18px">Level ${S.level === 2 ? "II berbasis vignette (item set)" : "III memakai struktur core + pathway, dengan soal esai (constructed response)"}. Tandai status tiap topik; detail modul ada di Learning Ecosystem resmi.</div>
    <div class="grid g2">${items.map((it) => `<article class="panel topic">
      <div class="topic-head"><h3>${esc(it.name)}</h3><span class="w">${it.w[0]}–${it.w[1]}%</span></div>
      <div class="status-pick" role="group" aria-label="Status ${esc(it.name)}">${STATUS.map((s, i) => `<button type="button" data-status="${it.id}" data-v="${i}" aria-pressed="${(S.topicStatus[it.id] || 0) === i}">${s}</button>`).join("")}</div>
    </article>`).join("")}</div>`;
  }
  main.innerHTML = `<header class="page-head"><h1>Peta materi</h1><p>Sepuluh topik resmi CFA Program dengan bobot ujiannya. Centang modul yang sudah selesai — progres tersimpan otomatis.</p><div>${levelSeg()}</div></header>${body}`;
  bindLevel(main);
  $$("[data-mod]", main).forEach((cb) => cb.addEventListener("change", () => {
    S.modules[cb.dataset.mod] = cb.checked; if (!cb.checked) delete S.modules[cb.dataset.mod];
    cb.closest(".mod").classList.toggle("done", cb.checked); save();
    const art = cb.closest(".topic"); const all = $$("[data-mod]", art); const d = all.filter((x) => x.checked).length;
    $(".bar i", art).style.width = d / all.length * 100 + "%"; $(".small.muted", art).textContent = `${d}/${all.length} modul`;
  }));
  $$("[data-status]", main).forEach((b) => b.addEventListener("click", () => {
    S.topicStatus[b.dataset.status] = +b.dataset.v; save();
    $$(`[data-status="${b.dataset.status}"]`, main).forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
}

// ---------- PLAN + TIMER ----------
function buildSchedule() {
  if (!S.examDate) return [];
  const start = new Date(S.startDate + "T00:00:00"); const exam = new Date(S.examDate + "T00:00:00");
  const weeks = Math.max(1, Math.floor((exam - start) / (7 * DAY)));
  const reviewWeeks = Math.min(Math.max(2, Math.round(weeks * 0.2)), 6, Math.max(weeks - 1, 1));
  const studyWeeks = Math.max(weeks - reviewWeeks, 1);
  const order = ["qm", "eco", "fsa", "ci", "eq", "fi", "der", "alt", "pm", "eth"];
  const ws = order.map((id) => { const t = topicById[id]; const lw = t.w[S.level === 3 ? 1 : S.level] || t.w[1]; return { t, load: ((lw[0] + lw[1]) / 2) * Math.sqrt(t.modules.length) }; });
  const sum = ws.reduce((a, b) => a + b.load, 0);
  const out = []; let cursor = 0;
  ws.forEach(({ t, load }) => {
    const share = load / sum * studyWeeks;
    const from = cursor, to = cursor + share; cursor = to;
    out.push({ from, to, label: t.name, id: t.id });
  });
  const rows = [];
  for (let w = 0; w < weeks; w++) {
    const ws0 = new Date(+start + w * 7 * DAY);
    if (w >= studyWeeks) {
      const k = weeks - w;
      rows.push({ w, date: ws0, text: k <= 1 ? "Minggu ujian: ringan, ulangi Ethics & catatan kesalahan, tidur cukup" : k === 2 ? "Mock exam berwaktu #2 + bahas semua soal salah" : "Mock exam berwaktu + review topik terlemah", review: true });
    } else {
      const names = out.filter((o) => o.from < w + 1 && o.to > w).map((o) => topicById[o.id].short);
      rows.push({ w, date: ws0, text: names.join(" + ") });
    }
  }
  return rows;
}

function renderPlan(main) {
  const sched = buildSchedule();
  const now = new Date();
  const hoursNeeded = S.level === 1 ? 300 : S.level === 2 ? 325 : 350;
  const weeksLeft = S.examDate ? Math.max(0, (new Date(S.examDate) - now) / (7 * DAY)) : 0;
  const hoursLeft = Math.max(0, hoursNeeded - totalMinutes() / 60);
  const perWeek = weeksLeft ? hoursLeft / weeksLeft : 0;
  main.innerHTML = `<header class="page-head"><h1>Rencana & timer</h1><p>Isi tanggal ujian, jadwal tersusun mundur dari sana. Timer fokus otomatis mencatat jam belajarmu.</p></header>
  <section class="grid g2">
    <form class="panel calc" id="planForm">
      <h3>Pengaturan ujian</h3>
      <div class="ins">
        <label class="field">Level ${levelSeg()}</label>
      </div>
      <div class="ins">
        <label class="field">Mulai belajar<input type="date" name="startDate" value="${esc(S.startDate)}"></label>
        <label class="field">Tanggal ujian<input type="date" name="examDate" value="${esc(S.examDate)}"></label>
      </div>
      <div class="out">
        <div><b>${S.examDate ? Math.round(weeksLeft) : "–"}</b><span>minggu tersisa</span></div>
        <div><b>${fmt(hoursLeft, 0)}</b><span>jam lagi menuju ±${hoursNeeded}</span></div>
        <div><b>${S.examDate ? fmt(perWeek, 1) : "–"}</b><span>jam/minggu yang dibutuhkan</span></div>
      </div>
      <p class="small muted">Banyak kandidat melaporkan ±300 jam untuk Level I. Ini patokan kasar, bukan aturan.</p>
    </form>
    <div class="panel timer" id="timerBox"></div>
  </section>
  <section>
    <div class="sec-head"><h2>Jadwal per minggu</h2><span class="muted small">Topik diberi porsi sesuai bobot ujian & jumlah modul</span></div>
    ${sched.length ? `<div class="weeks">${sched.map((r) => {
      const end = new Date(+r.date + 7 * DAY); const isNow = now >= r.date && now < end; const past = now >= end;
      return `<div class="week${isNow ? " now" : ""}${past ? " past" : ""}${r.review ? " review" : ""}"><span class="muted small">Minggu ${r.w + 1} · ${r.date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span><b>${esc(r.text)}</b>${isNow ? '<span class="chip green">Minggu ini</span>' : "<span></span>"}</div>`;
    }).join("")}</div>` : `<div class="empty">Isi tanggal ujian untuk menyusun jadwal.</div>`}
  </section>
  <section class="panel">
    <div class="sec-head"><h3>Catat jam manual</h3></div>
    <form id="logForm" class="btn-row" style="align-items:end">
      <label class="field" style="flex:1 1 140px">Tanggal<input type="date" name="d" value="${todayKey()}"></label>
      <label class="field" style="flex:1 1 120px">Menit<input type="number" name="m" min="5" step="5" value="60"></label>
      <button class="btn" type="submit">Tambah ke log</button>
    </form>
  </section>`;
  bindLevel(main);
  $("#planForm").addEventListener("change", (e) => { if (e.target.name) { S[e.target.name] = e.target.value; save(); render(); } });
  $("#logForm").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); addLog(f.get("d"), +f.get("m")); toast(`Ditambahkan ${f.get("m")} menit.`); render(); });
  renderTimer();
}
function addLog(d, m) { if (!m || m < 1) return; S.log[d] = (S.log[d] || 0) + Math.round(m); save(); }

let tick = null;
function renderTimer() {
  const box = $("#timerBox"); if (!box) return;
  const t = S.timer;
  clearInterval(tick);
  if (!t) {
    box.innerHTML = `<h3>Sesi fokus</h3><div class="clock">25:00</div><div class="btn-row">${[25, 50, 90].map((m) => `<button class="btn${m === 25 ? "" : " ghost"}" type="button" data-start="${m}">${m} menit</button>`).join("")}</div><p class="small muted">Waktu tetap berjalan walau halaman ditutup; saat selesai, menitnya masuk ke log.</p>`;
    $$("[data-start]", box).forEach((b) => b.addEventListener("click", () => { S.timer = { start: Date.now(), len: +b.dataset.start }; save(); renderTimer(); pill(); }));
    return;
  }
  box.innerHTML = `<h3>Sedang fokus</h3><div class="clock" id="clock">--:--</div><div class="btn-row"><button class="btn" type="button" id="stopT">Selesai & catat</button><button class="btn ghost" type="button" id="cancelT">Batalkan</button></div>`;
  const upd = () => {
    const left = t.start + t.len * 60000 - Date.now();
    if (left <= 0) { finishTimer(true); return; }
    $("#clock").textContent = `${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
  };
  upd(); tick = setInterval(upd, 1000);
  $("#stopT").addEventListener("click", () => finishTimer(false));
  $("#cancelT").addEventListener("click", () => { S.timer = null; save(); renderTimer(); pill(); });
}
function finishTimer(full) {
  const t = S.timer; if (!t) return;
  const mins = full ? t.len : Math.round((Date.now() - t.start) / 60000);
  S.timer = null; addLog(todayKey(new Date(t.start)), mins); clearInterval(tick); setTimeout(pill, 0);
  toast(mins > 0 ? `${mins} menit dicatat. Mantap.` : "Sesi terlalu singkat untuk dicatat.");
  if (current()?.id === "rencana") render();
}
function checkTimerOnLoad() { if (S.timer && Date.now() > S.timer.start + S.timer.len * 60000) finishTimer(true); }

// ---------- CASES ----------
function renderCases(main) {
  const sel = location.hash.split("/")[1] || null;
  const c = CASES.find((x) => x.id === sel);
  const scoreOf = (cs) => { const a = S.cases[cs.id] || {}; const n = Object.keys(a).length; const ok = cs.qs.filter((q, i) => a[i] === q.a).length; return { n, ok }; };
  main.innerHTML = `<header class="page-head"><h1>Studi kasus</h1><p>Baca laporannya seperti analis: hitung, tafsirkan, lalu putuskan. Semua perusahaan di sini <b>fiktif</b> — angkanya dibuat konsisten untuk latihan. Untuk emiten sungguhan, pakai <a href="#alat/bedah">Bedah emiten</a> dengan angka dari laporan IDX.</p></header>
  <div class="case-list">${CASES.map((cs) => { const s = scoreOf(cs); return `<a class="case-tile" href="#kasus/${cs.id}" ${cs.id === sel ? 'aria-current="true"' : ""} style="text-decoration:none;color:inherit">
    <span class="chip gold">${esc(cs.focus)}</span><b>${esc(cs.name)}</b><span class="small muted">${esc(cs.sector)}</span>
    <span class="small">${s.n ? `${s.ok}/${cs.qs.length} benar` : `${cs.qs.length} soal`}</span></a>`; }).join("")}</div>
  <div id="caseBody" style="margin-top:28px">${c ? "" : '<div class="empty">Pilih satu kasus di atas.</div>'}</div>`;
  if (!c) return;
  const body = $("#caseBody");
  body.innerHTML = `<div class="grid g2" style="align-items:start">
    <article class="doc">
      <div class="doc-head"><b>${esc(c.name)}</b><span class="small muted">${esc(c.unit)} · data fiktif</span></div>
      <p class="read" style="margin-bottom:16px">${esc(c.brief)}</p>
      ${c.tables.map((tb) => `<div class="table-wrap" style="margin-bottom:16px"><table class="fin"><caption>${esc(tb.title)}</caption>
        <thead><tr><th></th>${tb.cols.map((h) => `<th style="text-align:right">${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${tb.rows.map((r) => `<tr class="${/^(Laba bersih|Total aset|Laba kotor|EBIT)$/.test(r[0]) ? "sum" : ""}"><th>${esc(r[0])}</th>${r.slice(1).map((v) => `<td>${typeof v === "number" ? fmt(v, v % 1 ? 1 : 0) : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`).join("")}
    </article>
    <div class="panel"><div class="sec-head"><h3>Pertanyaan analis</h3><button class="link-btn" type="button" id="resetCase">Ulangi kasus</button></div><div id="caseQs"></div></div>
  </div>`;
  renderQuestions($("#caseQs"), c.qs, S.cases[c.id] = S.cases[c.id] || {}, (q) => ({ t: "case", label: c.name, q: q.q }));
  $("#resetCase").addEventListener("click", () => { S.cases[c.id] = {}; save(); render(); });
}

function renderQuestions(el, qs, store, errMeta) {
  el.innerHTML = qs.map((q, i) => `<div class="q" data-i="${i}"><p class="stem">${i + 1}. ${esc(q.q)}</p><div class="opts">${q.o.map((o, j) => `<button type="button" class="opt" data-j="${j}"><b>${LETTERS[j]}</b><span>${esc(o)}</span></button>`).join("")}</div><div class="explain" hidden></div></div>`).join("");
  const paint = (qEl, i) => {
    const q = qs[i]; const a = store[i]; if (a === undefined) return;
    $$(".opt", qEl).forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add("right"); else if (j === a) b.classList.add("wrong"); });
    const ex = $(".explain", qEl); ex.hidden = false; ex.innerHTML = `<b>${a === q.a ? "Benar." : "Belum tepat."}</b> ${esc(q.e)}`;
  };
  $$(".q", el).forEach((qEl) => {
    const i = +qEl.dataset.i; paint(qEl, i);
    $$(".opt", qEl).forEach((b) => b.addEventListener("click", () => {
      const j = +b.dataset.j; store[i] = j;
      if (j !== qs[i].a && errMeta) { const m = errMeta(qs[i]); if (!S.errors.some((e) => e.q === m.q)) S.errors.unshift({ ...m, ans: qs[i].o[qs[i].a], ex: qs[i].e, at: Date.now() }); }
      save(); paint(qEl, i);
    }));
  });
}

// ---------- PRACTICE ----------
function renderPractice(main) {
  const sub = location.hash.split("/")[1] || "kartu";
  main.innerHTML = `<header class="page-head"><h1>Flashcard & kuis</h1><p>Pengulangan berjarak: setiap kartu punya tanggal jatuh tempo. Yang kamu hafal muncul lagi 1, 3, 7, 16, lalu 35 hari kemudian — tepat sebelum lupa. Soal yang salah otomatis masuk catatan kesalahan.</p>
    <div class="seg" role="group" aria-label="Mode latihan">${[["kartu", `Flashcard${dueCount() ? " (" + dueCount() + ")" : ""}`], ["kuis", "Kuis"], ["salah", `Catatan salah (${S.errors.length})`]].map(([k, l]) => `<button type="button" data-sub="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div></header><div id="pBody"></div>`;
  $$("[data-sub]", main).forEach((b) => b.addEventListener("click", () => { location.hash = "latihan/" + b.dataset.sub; }));
  const body = $("#pBody");
  if (sub === "kuis") quizView(body); else if (sub === "salah") errorsView(body); else flashView(body);
}
function topicFilter(val, id) {
  return `<label class="field" style="max-width:320px">Topik<select id="${id}"><option value="all">Semua topik</option>${TOPICS.map((t) => `<option value="${t.id}"${val === t.id ? " selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>`;
}
// Pengulangan berjarak (Leitner + tanggal jatuh tempo). Kotak 1..5 → ulang 1, 3, 7, 16, 35 hari lagi.
const SRS_DAYS = [0, 1, 3, 7, 16, 35], NEW_PER_DAY = 10;
const addDays = (n) => todayKey(new Date(Date.now() + n * DAY));
function cardSt(i) { const v = S.cards[i]; if (v == null) return null; if (typeof v === "number") return (S.cards[i] = { b: v, due: todayKey() }); return v; }
function srsQueue(topic = "all") {
  const t = todayKey(), pool = CARDS.map((c, i) => ({ ...c, i })).filter((c) => topic === "all" || c.t === topic);
  const due = pool.filter((c) => { const st = cardSt(c.i); return st && st.due <= t; }).sort((a, b) => cardSt(a.i).due.localeCompare(cardSt(b.i).due) || cardSt(a.i).b - cardSt(b.i).b);
  const nw = S.srsNew?.d === t ? S.srsNew.n : 0;
  const fresh = pool.filter((c) => !cardSt(c.i)).slice(0, Math.max(0, NEW_PER_DAY - nw));
  return { due, fresh, pool };
}
function dueCount() { return srsQueue().due.length; }
function flashView(body) {
  const { due, fresh, pool } = srsQueue(S.flash.topic);
  const queue = [...due, ...fresh];
  if (S.flash.extra && !queue.length) queue.push(pool[Math.floor(Math.random() * pool.length)]);
  const c = queue.find((x) => x.i === S.flash.idx) || queue[0];
  const t = todayKey();
  const ahead = [1, 2, 3, 4, 5, 6, 7].map((d) => pool.filter((x) => cardSt(x.i)?.due === addDays(d)).length);
  const boxes = [1, 2, 3, 4, 5].map((b) => pool.filter((x) => cardSt(x.i)?.b === b).length);
  const side = `<div class="panel">${topicFilter(S.flash.topic, "fTopic")}
      <div class="srs-kpi"><div><b>${due.length}</b><span>jatuh tempo</span></div><div><b>${fresh.length}</b><span>kartu baru hari ini</span></div><div><b>${boxes[3] + boxes[4]}</b><span>sudah melekat</span></div></div>
      <h3 class="small" style="margin:14px 0 6px">7 hari ke depan</h3><div class="ahead">${ahead.map((n, k) => `<span title="${n} kartu"><i style="height:${Math.min(100, n * 12 + 4)}%"></i><small>${new Date(Date.now() + (k + 1) * DAY).toLocaleDateString("id-ID", { weekday: "narrow" })}</small></span>`).join("")}</div>
      <h3 class="small" style="margin:14px 0 6px">Kotak</h3>${boxes.map((n, k) => `<div class="sec-row" style="grid-template-columns:70px 1fr 28px"><span>Kotak ${k + 1}</span><div class="bar${k >= 3 ? "" : " gold"}"><i style="width:${pool.length ? n / pool.length * 100 : 0}%"></i></div><b>${n}</b></div>`).join("")}
      <p class="small muted" style="margin-top:10px">Lupa → kembali ke kotak 1 (besok). Ragu → tetap, besok lagi. Hafal → naik kotak: 1, 3, 7, 16, 35 hari.</p></div>`;
  if (!c) {
    body.innerHTML = `<div class="grid g2" style="align-items:start"><div class="panel done-today"><b>Semua kartu hari ini selesai.</b><p class="read">Besok ada ${ahead[0]} kartu. Otak menyimpan lebih kuat kalau dijeda — jangan memaksa mengulang hari ini.</p><button class="btn ghost" type="button" id="extra">Latihan tambahan (acak)</button></div>${side}</div>`;
    if (S.flash.stamped !== t) { S.flash.stamped = t; save(); window.RA_STAMP?.("Kartu habis"); }
    $("#extra").addEventListener("click", () => { S.flash.extra = true; flashView(body); });
  } else {
    const st = cardSt(c.i), isNew = !st;
    body.innerHTML = `<div class="grid g2" style="align-items:start">
    <div class="flash">
      <div class="flash-card" id="fc" tabindex="0" role="button" aria-label="Balik kartu">
        <div class="flash-face"><span class="chip">${esc(topicById[c.t].short)} · ${isNew ? "kartu baru" : "kotak " + st.b + "/5"}</span><p>${esc(c.q)}</p><span class="small muted">Jawab dalam kepala dulu, lalu ketuk / spasi untuk membalik</span></div>
        <div class="flash-face back"><span class="chip green">Jawaban</span><p>${esc(c.a)}</p></div>
      </div>
      <div class="grade" hidden id="grade"><button class="btn ghost" type="button" data-g="0"><kbd>1</kbd> Lupa</button><button class="btn ghost" type="button" data-g="1"><kbd>2</kbd> Ragu</button><button class="btn" type="button" data-g="2"><kbd>3</kbd> Hafal</button></div>
      <p class="small muted" style="margin-top:8px">${queue.length} kartu tersisa di antrean hari ini</p>
    </div>${side}</div>`;
    const fc = $("#fc"), gr = $("#grade");
    const flip = () => { fc.classList.toggle("flipped"); gr.hidden = false; };
    fc.addEventListener("click", flip);
    fc.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
    const grade = (g) => {
      if (isNew) S.srsNew = { d: t, n: (S.srsNew?.d === t ? S.srsNew.n : 0) + 1 };
      const b0 = st ? st.b : 1, b = g === 0 ? 1 : g === 1 ? b0 : Math.min(5, (st ? b0 : 0) + 1);
      S.cards[c.i] = { b, due: addDays(g === 2 ? SRS_DAYS[b] : 1) };
      S.flash.idx = -1; save(); fc.classList.add("leave"); setTimeout(() => flashView(body), 180);
    };
    $$("[data-g]", body).forEach((b) => b.addEventListener("click", () => grade(+b.dataset.g)));
    body.onkeydown = (e) => { if (!gr.hidden && ["1", "2", "3"].includes(e.key)) grade(+e.key - 1); };
    fc.focus({ preventScroll: true });
  }
  $("#fTopic").addEventListener("change", (e) => { S.flash.topic = e.target.value; S.flash.idx = -1; S.flash.extra = false; save(); flashView(body); });
}
function quizView(body) {
  const answered = Object.keys(S.quiz).length; const ok = QUIZ.filter((q, i) => S.quiz[i] === q.a).length;
  body.innerHTML = `<div class="panel"><div class="sec-head"><h3>${QUIZ.length} soal gaya Level I (3 pilihan)</h3><span class="small">${answered ? `Skor: ${ok}/${answered} · ${pct(ok / answered, 0)}` : "Belum dikerjakan"} <button class="link-btn" type="button" id="resetQuiz" style="margin-left:10px">Ulangi semua</button></span></div><div id="qz"></div></div>
  <p class="small muted" style="margin-top:12px">Soal ditulis untuk latihan konsep. Untuk soal gaya ujian sebenarnya, pakai practice question & mock resmi di Learning Ecosystem CFA Institute.</p>`;
  renderQuestions($("#qz"), QUIZ, S.quiz, (q) => ({ t: q.t, label: topicById[q.t].short, q: q.q }));
  $("#qz").addEventListener("click", () => setTimeout(() => { const a = Object.keys(S.quiz).length; const o = QUIZ.filter((q, i) => S.quiz[i] === q.a).length; $(".sec-head .small", body).firstChild.textContent = `Skor: ${o}/${a} · ${pct(o / a, 0)} `; }, 0));
  $("#resetQuiz").addEventListener("click", () => { S.quiz = {}; save(); quizView(body); });
}
function errorsView(body) {
  if (!S.errors.length) { body.innerHTML = `<div class="empty">Belum ada soal yang salah. Kerjakan <a href="#latihan/kuis">kuis</a> atau <a href="#kasus">studi kasus</a>.</div>`; return; }
  body.innerHTML = `<div class="panel"><p class="muted small" style="margin-bottom:10px">Baca ulang tiap minggu. Hapus kalau sudah benar-benar paham.</p><ul class="list">${S.errors.map((e, i) => `<li><span class="chip">${esc(e.label)}</span><b>${esc(e.q)}</b><span>Jawaban: ${esc(e.ans)}</span><span class="small muted">${esc(e.ex)}</span><button class="link-btn" type="button" data-del="${i}">Sudah paham, hapus</button></li>`).join("")}</ul></div>`;
  $$("[data-del]", body).forEach((b) => b.addEventListener("click", () => { S.errors.splice(+b.dataset.del, 1); save(); errorsView(body); }));
}

// ---------- FORMULAS ----------
function renderFormulas(main) {
  main.innerHTML = `<header class="page-head"><h1>Lembar rumus</h1><p>${FORMULAS.length} rumus inti Level I, dikelompokkan per topik. Cetak halaman ini untuk ditempel di meja.</p>
    <div class="btn-row"><input type="search" id="fq" placeholder="Cari: duration, WACC, Sharpe…" style="max-width:340px" aria-label="Cari rumus">${topicFilter("all", "ft")}</div></header><div id="fl"></div>`;
  const draw = () => {
    const q = $("#fq").value.toLowerCase(); const t = $("#ft").value;
    const list = FORMULAS.filter((f) => (t === "all" || f.t === t) && (f.n + f.f + f.note).toLowerCase().includes(q));
    const groups = TOPICS.filter((tp) => list.some((f) => f.t === tp.id));
    $("#fl").innerHTML = groups.length ? groups.map((tp) => `<section><h2 style="margin-bottom:12px">${esc(tp.name)}</h2><div class="grid g2">${list.filter((f) => f.t === tp.id).map((f) => `<div class="panel formula"><h3>${esc(f.n)}</h3><div class="f">${f.f}</div>${f.note ? `<p class="small muted">${f.note}</p>` : ""}</div>`).join("")}</div></section>`).join("") : `<div class="empty">Tidak ada rumus yang cocok.</div>`;
  };
  $("#fq").addEventListener("input", draw); $("#ft").addEventListener("change", draw); draw();
}

// ---------- TOOLS ----------
function num(form, n) { return parseFloat(String(form.elements[n].value).replace(",", ".")); }
function field(name, label, value, step = "any") { return `<label class="field">${label}<input type="number" name="${name}" value="${esc(value)}" step="${step}" inputmode="decimal"></label>`; }
function bondPrice(F, c, y, n, m) { const N = Math.round(n * m), r = y / m, cp = F * c / m; let p = 0, w = 0; for (let t = 1; t <= N; t++) { const cf = cp + (t === N ? F : 0); const pv = cf / Math.pow(1 + r, t); p += pv; w += t * pv; } return { p, mac: w / p / m, r }; }

function renderTools(main) {
  const sub = location.hash.split("/")[1] || "obligasi";
  const tabs = [["obligasi", "Obligasi"], ["dcf", "DCF"], ["wacc", "WACC & CAPM"], ["tvm", "Time value"], ["bedah", "Bedah emiten"]];
  main.innerHTML = `<header class="page-head"><h1>Kalkulator analis</h1><p>Alat yang sama dengan yang dipakai di meja riset — angkanya langsung dihitung saat kamu mengetik.</p>
  <div class="seg" role="group" aria-label="Pilih kalkulator" style="flex-wrap:wrap">${tabs.map(([k, l]) => `<button type="button" data-sub="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div></header><div id="tBody"></div>`;
  $$("[data-sub]", main).forEach((b) => b.addEventListener("click", () => { location.hash = "alat/" + b.dataset.sub; }));
  ({ obligasi: bondTool, dcf: dcfTool, wacc: waccTool, tvm: tvmTool, bedah: ratioTool })[sub]($("#tBody"));
}
function bondTool(el) {
  el.innerHTML = `<div class="grid g2" style="align-items:start"><form class="panel calc" id="bf"><h3>Harga, yield, duration</h3><div class="ins">
    ${field("F", "Nilai nominal", 100)}${field("c", "Kupon (%/thn)", 7)}${field("y", "YTM (%/thn)", 6.5)}${field("n", "Tenor (tahun)", 5)}
    <label class="field">Kupon per tahun<select name="m"><option value="2">2 (semesteran)</option><option value="4" selected>4 (kuartalan — umum di obligasi korporasi ID)</option><option value="1">1</option><option value="12">12</option></select></label>
    ${field("dy", "Uji perubahan yield (bp)", 100, 1)}</div><div class="out" id="bo"></div></form>
    <form class="panel calc" id="yf"><h3>Cari YTM dari harga</h3><div class="ins">${field("P", "Harga (% nominal)", 101.5)}${field("c", "Kupon (%/thn)", 7)}${field("n", "Tenor (tahun)", 5)}${field("m", "Kupon per tahun", 4, 1)}</div><div class="out" id="yo"></div>
    <p class="small muted">Dihitung dengan bisection dari arus kas kupon & pokok (harga bersih, tanpa bunga berjalan).</p></form></div>`;
  const b = () => {
    const f = $("#bf"); const F = num(f, "F"), c = num(f, "c") / 100, y = num(f, "y") / 100, n = num(f, "n"), m = num(f, "m"), dy = num(f, "dy") / 10000;
    const { p, mac, r } = bondPrice(F, c, y, n, m);
    const mod = mac / (1 + r); const h = 0.0001;
    const conv = (bondPrice(F, c, y - h, n, m).p + bondPrice(F, c, y + h, n, m).p - 2 * p) / (p * h * h);
    const est = -mod * dy + 0.5 * conv * dy * dy; const actual = bondPrice(F, c, y + dy, n, m).p / p - 1;
    $("#bo").innerHTML = `<div><b>${fmt(p, 3)}</b><span>Harga</span></div><div><b>${fmt(mac, 2)}</b><span>Macaulay duration (thn)</span></div><div><b>${fmt(mod, 2)}</b><span>Modified duration</span></div><div><b>${fmt(conv, 1)}</b><span>Convexity</span></div><div><b>Rp${fmt(mod * p / F * 1e9 * 1e-4 / 1e3, 0)} rb</b><span>PVBP per Rp1 miliar nominal</span></div><div><b>${pct(est, 2)}</b><span>Estimasi Δharga (dur+conv)</span></div><div><b>${pct(actual, 2)}</b><span>Δharga sebenarnya</span></div><div><b>${p > F ? "Premium" : p < F ? "Diskon" : "Par"}</b><span>Posisi harga</span></div>`;
  };
  const yt = () => {
    const f = $("#yf"); const P = num(f, "P"), c = num(f, "c") / 100, n = num(f, "n"), m = num(f, "m");
    let lo = -0.05, hi = 1; for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; bondPrice(100, c, mid, n, m).p > P ? (lo = mid) : (hi = mid); }
    const y = (lo + hi) / 2; $("#yo").innerHTML = `<div><b>${pct(y, 3)}</b><span>YTM (bond-equivalent)</span></div><div><b>${pct(Math.pow(1 + y / m, m) - 1, 3)}</b><span>Effective annual yield</span></div><div><b>${pct(c * 100 / P, 2)}</b><span>Current yield</span></div>`;
  };
  $("#bf").addEventListener("input", b); $("#yf").addEventListener("input", yt); b(); yt();
}
function dcfTool(el) {
  el.innerHTML = `<form class="panel calc" id="df"><h3>DCF dua tahap (FCFF → nilai per saham)</h3><div class="ins">
    ${field("fcf", "FCFF tahun 1 (Rp miliar)", 1000)}${field("g1", "Pertumbuhan tahap 1 (%)", 12)}${field("yrs", "Lama tahap 1 (tahun)", 5, 1)}${field("g", "Pertumbuhan terminal (%)", 5)}${field("w", "WACC (%)", 11)}${field("nd", "Net debt (Rp miliar)", 3000)}${field("sh", "Jumlah saham (juta)", 2000)}${field("px", "Harga pasar (Rp)", 4500)}</div>
    <div class="out" id="do"></div><div class="table-wrap"><table class="fin" id="dsens"></table></div></form>`;
  const calc = (fcf, g1, yrs, g, w) => { let pv = 0, cf = fcf; for (let t = 1; t <= yrs; t++) { if (t > 1) cf *= 1 + g1; pv += cf / Math.pow(1 + w, t); } const tv = cf * (1 + g) / (w - g); const pvtv = tv / Math.pow(1 + w, yrs); return { ev: pv + pvtv, pvtv }; };
  const run = () => {
    const f = $("#df"); const fcf = num(f, "fcf"), g1 = num(f, "g1") / 100, yrs = Math.max(1, Math.round(num(f, "yrs"))), g = num(f, "g") / 100, w = num(f, "w") / 100, nd = num(f, "nd"), sh = num(f, "sh"), px = num(f, "px");
    if (w <= g) { $("#do").innerHTML = `<div><b>WACC harus &gt; g</b><span>Model Gordon tidak berlaku</span></div>`; return; }
    const { ev, pvtv } = calc(fcf, g1, yrs, g, w); const eq = ev - nd; const ps = eq * 1e9 / (sh * 1e6);
    $("#do").innerHTML = `<div><b>${fmt(ev, 0)}</b><span>Enterprise value (Rp miliar)</span></div><div><b>${fmt(eq, 0)}</b><span>Equity value</span></div><div><b>Rp${fmt(ps, 0)}</b><span>Nilai wajar per saham</span></div><div><b>${pct(ps / px - 1, 1)}</b><span>Upside vs harga pasar</span></div><div><b>${pct(pvtv / ev, 0)}</b><span>Porsi terminal value</span></div>`;
    const ws = [-0.01, -0.005, 0, 0.005, 0.01].map((d) => w + d), gs = [-0.01, -0.005, 0, 0.005, 0.01].map((d) => g + d);
    $("#dsens").innerHTML = `<caption>Sensitivitas nilai per saham (Rp): WACC × pertumbuhan terminal</caption><thead><tr><th>WACC \\ g</th>${gs.map((x) => `<th style="text-align:right">${pct(x, 1)}</th>`).join("")}</tr></thead><tbody>${ws.map((wx) => `<tr><th>${pct(wx, 1)}</th>${gs.map((gx) => { if (wx <= gx) return "<td>–</td>"; const v = (calc(fcf, g1, yrs, gx, wx).ev - nd) * 1e9 / (sh * 1e6); return `<td style="${v >= px ? "color:var(--green);font-weight:650" : ""}">${fmt(v, 0)}</td>`; }).join("")}</tr>`).join("")}</tbody>`;
  };
  $("#df").addEventListener("input", run); run();
}
function waccTool(el) {
  el.innerHTML = `<form class="panel calc" id="wf"><h3>Cost of equity (CAPM) & WACC</h3><div class="ins">
    ${field("rf", "Risk-free: yield SUN 10th (%)", 6.6)}${field("b", "Beta", 1.1)}${field("erp", "Equity risk premium (%)", 7)}${field("rd", "Biaya utang sebelum pajak (%)", 8.5)}${field("t", "Tarif pajak (%)", 22)}${field("e", "Nilai pasar ekuitas", 60)}${field("d", "Nilai pasar utang", 40)}</div><div class="out" id="wo"></div>
    <p class="small muted">Tarif PPh badan Indonesia umumnya 22%. ERP Indonesia: lihat data negara di situs Aswath Damodaran (NYU).</p></form>`;
  const run = () => { const f = $("#wf"); const re = (num(f, "rf") + num(f, "b") * num(f, "erp")) / 100; const rd = num(f, "rd") / 100, t = num(f, "t") / 100, E = num(f, "e"), D = num(f, "d"); const V = E + D; const w = E / V * re + D / V * rd * (1 - t);
    $("#wo").innerHTML = `<div><b>${pct(re, 2)}</b><span>Cost of equity</span></div><div><b>${pct(rd * (1 - t), 2)}</b><span>Biaya utang setelah pajak</span></div><div><b>${pct(E / V, 0)} / ${pct(D / V, 0)}</b><span>Bobot E / D</span></div><div><b>${pct(w, 2)}</b><span>WACC</span></div>`; };
  $("#wf").addEventListener("input", run); run();
}
function tvmTool(el) {
  el.innerHTML = `<form class="panel calc" id="tf"><h3>Time value of money</h3><div class="ins">${field("pv", "PV (nilai sekarang)", -100000000)}${field("pmt", "PMT per periode", 0)}${field("r", "Bunga per tahun (%)", 8)}${field("n", "Tahun", 10)}${field("m", "Compounding per tahun", 12, 1)}</div><div class="out" id="to"></div>
  <p class="small muted">Konvensi kalkulator BA II Plus: uang keluar bertanda negatif.</p></form>`;
  const run = () => { const f = $("#tf"); const pv = num(f, "pv"), pmt = num(f, "pmt"), r = num(f, "r") / 100, n = num(f, "n"), m = num(f, "m"); const i = r / m, N = n * m; const g = Math.pow(1 + i, N);
    const fv = -(pv * g + (i ? pmt * (g - 1) / i : pmt * N)); const ear = Math.pow(1 + i, m) - 1;
    $("#to").innerHTML = `<div><b>${fmt(fv, 0)}</b><span>FV</span></div><div><b>${pct(ear, 3)}</b><span>Effective annual rate</span></div><div><b>${pct(Math.exp(r) - 1, 3)}</b><span>EAR jika continuous</span></div><div><b>${fmt(72 / (r * 100), 1)} thn</b><span>Rule of 72: uang 2×</span></div>`; };
  $("#tf").addEventListener("input", run); run();
}
const RATIO_FIELDS = [
  ["rev", "Pendapatan"], ["cogs", "Beban pokok pendapatan"], ["ebit", "Laba usaha (EBIT)"], ["int", "Beban bunga"], ["ni", "Laba bersih (atribusi induk)"], ["da", "Depresiasi & amortisasi"],
  ["cash", "Kas & setara kas"], ["ar", "Piutang usaha"], ["inv", "Persediaan"], ["ca", "Aset lancar"], ["ta", "Total aset"], ["ap", "Utang usaha"], ["cl", "Liabilitas jangka pendek"],
  ["tl", "Total liabilitas"], ["debt", "Total utang berbunga"], ["eq", "Ekuitas (induk)"], ["re", "Saldo laba"], ["cfo", "Arus kas operasi"], ["capex", "Capex (positif)"], ["sh", "Jumlah saham (juta)"], ["px", "Harga saham (Rp)"],
];
function ratioTool(el) {
  const blank = Object.fromEntries(RATIO_FIELDS.map(([k]) => [k, ""]));
  let cur = { name: "", unit: "Rp miliar", ...blank, ...(S.analyses[0] || {}) };
  el.innerHTML = `<div class="grid g2" style="align-items:start">
  <form class="panel calc" id="rf"><h3>Bedah emiten sungguhan</h3>
    <p class="small muted">Buka laporan keuangan tahunan emiten di <a href="https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan" target="_blank" rel="noopener">idx.co.id</a>, salin angkanya ke sini (satuan sama, mis. Rp miliar). Rasio & red flag dihitung otomatis dan analisismu tersimpan.</p>
    <div class="ins"><label class="field">Kode / nama emiten<input type="text" name="name" value="${esc(cur.name)}" placeholder="mis. ABCD 2025"></label>
    ${RATIO_FIELDS.map(([k, l]) => field(k, l, cur[k])).join("")}</div>
    <div class="btn-row"><button class="btn" type="submit">Simpan analisis</button><button class="btn ghost" type="button" id="rfClear">Kosongkan</button></div>
  </form>
  <div class="grid"><div class="panel"><h3 style="margin-bottom:10px">Hasil</h3><div class="out" id="ro"></div></div><div class="panel"><h3 style="margin-bottom:10px">Red flag & catatan</h3><ul class="flags" id="rflags"></ul></div>
  <div class="panel"><h3 style="margin-bottom:6px">Analisis tersimpan</h3><ul class="list" id="rsaved"></ul></div></div></div>`;
  const f = $("#rf");
  const run = () => {
    const v = Object.fromEntries(RATIO_FIELDS.map(([k]) => [k, num(f, k)]));
    const ebitda = v.ebit + v.da, gm = (v.rev - v.cogs) / v.rev, nd = v.debt - v.cash, mcap = v.px * v.sh * 1e6 / 1e9;
    const eps = v.ni * 1e9 / (v.sh * 1e6);
    const z = 1.2 * (v.ca - v.cl) / v.ta + 1.4 * v.re / v.ta + 3.3 * v.ebit / v.ta + 0.6 * mcap / v.tl + 1.0 * v.rev / v.ta;
    const R = [
      ["Gross margin", pct(gm)], ["EBIT margin", pct(v.ebit / v.rev)], ["Net margin", pct(v.ni / v.rev)], ["ROA", pct(v.ni / v.ta)], ["ROE", pct(v.ni / v.eq)],
      ["DuPont", `${pct(v.ni / v.rev)} × ${fmt(v.rev / v.ta, 2)} × ${fmt(v.ta / v.eq, 2)}`], ["Current ratio", fmt(v.ca / v.cl, 2) + "x"], ["Debt/Equity", fmt(v.debt / v.eq, 2) + "x"],
      ["Net debt/EBITDA", fmt(nd / ebitda, 2) + "x"], ["Interest coverage", fmt(v.ebit / v.int, 1) + "x"], ["CFO/Laba bersih", fmt(v.cfo / v.ni, 2) + "x"], ["FCF (CFO − capex)", fmt(v.cfo - v.capex, 0)],
      ["DSO", fmt(v.ar / v.rev * 365, 0) + " hari"], ["DOH", fmt(v.inv / v.cogs * 365, 0) + " hari"], ["DPO", fmt(v.ap / v.cogs * 365, 0) + " hari"],
      ["P/E", fmt(v.px / eps, 1) + "x"], ["P/BV", fmt(mcap / v.eq, 2) + "x"], ["Altman Z", fmt(z, 2)],
    ];
    $("#ro").innerHTML = R.map(([k, x]) => `<div><b>${x.includes("NaN") || x === "–" ? "–" : x}</b><span>${k}</span></div>`).join("");
    const fl = [];
    const add = (bad, t) => fl.push(`<li class="${bad ? "bad" : "ok"}">${t}</li>`);
    if (Number.isFinite(v.cfo / v.ni)) add(v.cfo / v.ni < 0.8, v.cfo / v.ni < 0.8 ? "CFO jauh di bawah laba bersih — cek kualitas laba (piutang, persediaan, pendapatan non-kas)." : "CFO sejalan dengan laba — kualitas laba tampak wajar.");
    if (Number.isFinite(nd / ebitda)) add(nd / ebitda > 3, nd / ebitda > 3 ? "Net debt/EBITDA > 3x — leverage tinggi; cek covenant & jadwal jatuh tempo." : "Leverage terkendali.");
    if (Number.isFinite(v.ebit / v.int)) add(v.ebit / v.int < 3, v.ebit / v.int < 3 ? "Interest coverage < 3x — rentan saat suku bunga naik atau laba turun." : "Kemampuan bayar bunga memadai.");
    if (Number.isFinite(v.ca / v.cl)) add(v.ca / v.cl < 1, v.ca / v.cl < 1 ? "Current ratio < 1 — likuiditas jangka pendek ketat." : "Likuiditas jangka pendek cukup.");
    if (Number.isFinite(z)) add(z < 1.81, z < 1.81 ? "Altman Z < 1,81 — zona distress (model asli untuk manufaktur; kurang cocok untuk bank)." : z < 2.99 ? "Altman Z di zona abu-abu (1,81–2,99)." : "Altman Z di zona aman.");
    if (Number.isFinite(v.cfo - v.capex)) add(v.cfo - v.capex < 0, v.cfo - v.capex < 0 ? "FCF negatif — ekspansi didanai utang/ekuitas; cek apakah dividen tetap dibayar." : "FCF positif.");
    $("#rflags").innerHTML = fl.join("") || `<li>Isi angka untuk melihat catatan.</li>`;
  };
  const listSaved = () => { $("#rsaved").innerHTML = S.analyses.length ? S.analyses.map((a, i) => `<li><b>${esc(a.name || "Tanpa nama")}</b><span class="btn-row"><button class="link-btn" type="button" data-load="${i}">Buka</button><button class="link-btn" type="button" data-rm="${i}">Hapus</button></span></li>`).join("") : `<li class="muted">Belum ada.</li>`;
    $$("[data-load]", el).forEach((b) => b.addEventListener("click", () => { const a = S.analyses[+b.dataset.load]; Object.entries(a).forEach(([k, x]) => { if (f.elements[k]) f.elements[k].value = x; }); run(); }));
    $$("[data-rm]", el).forEach((b) => b.addEventListener("click", () => { S.analyses.splice(+b.dataset.rm, 1); save(); listSaved(); })); };
  f.addEventListener("input", run);
  f.addEventListener("submit", (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const i = S.analyses.findIndex((a) => a.name === d.name); i >= 0 ? (S.analyses[i] = d) : S.analyses.unshift(d); save(); listSaved(); toast("Analisis disimpan."); });
  $("#rfClear").addEventListener("click", () => { f.reset(); RATIO_FIELDS.forEach(([k]) => { f.elements[k].value = ""; }); f.elements.name.value = ""; run(); });
  run(); listSaved();
}

// ---------- CAREER ----------
function renderCareer(main) {
  const cats = [...new Set(INTERVIEW.map((q) => q.c))];
  main.innerHTML = `<header class="page-head"><h1>Karier & interview</h1><p>Peta peran di sekuritas, manajer investasi, dan IB — lengkap dengan bank pertanyaan interview, template pitch, dan checklist membaca prospektus & menganalisis kredit.</p></header>
  <section><h2 style="margin-bottom:14px">Peran yang bisa kamu tuju</h2><div class="grid g2">${ROLES.map((r) => `<article class="panel role"><h3>${esc(r.n)}</h3><dl><dt>Tempat</dt><dd>${esc(r.where)}</dd><dt>Sehari-hari</dt><dd>${esc(r.day)}</dd><dt>Skill</dt><dd>${esc(r.skills)}</dd><dt>Topik CFA</dt><dd>${esc(r.cfa)}</dd></dl></article>`).join("")}</div>
  <div class="note" style="margin-top:16px"><b>Lisensi OJK yang sering diminta:</b> ${LICENSES.map((l) => `<b>${l.n}</b> — ${esc(l.d.split("— ")[1] || l.d)}`).join(" · ")} Lisensi ini, ditambah progres CFA, menjadi pembeda kuat di CV.</div></section>

  <section><div class="sec-head"><h2>Cari lowongan</h2><span class="muted small">Membuka hasil pencarian di situs aslinya</span></div>
  <div class="panel calc"><div class="ins"><label class="field">Kata kunci<select id="jk">${JOB_KEYWORDS.map((k) => `<option${S.jobs.kw === k ? " selected" : ""}>${k}</option>`).join("")}</select></label>
  <label class="field">Lokasi<select id="jl">${JOB_LOCATIONS.map((k) => `<option${S.jobs.loc === k ? " selected" : ""}>${k}</option>`).join("")}</select></label></div>
  <div class="btn-row" id="jb"></div></div></section>

  <section><div class="sec-head"><h2>Gaji indikatif</h2><span class="muted small">Data agregator, self-reported — pakai sebagai patokan kasar</span></div>
  <div class="panel"><div class="table-wrap"><table class="fin"><thead><tr><th>Peran</th><th style="text-align:right">Kisaran</th><th style="text-align:right">Sumber</th></tr></thead><tbody>${SALARIES.map((s) => `<tr><th>${esc(s.r)}</th><td>${esc(s.v)}</td><td><a href="${s.u}" target="_blank" rel="noopener">${esc(s.note)}</a></td></tr>`).join("")}</tbody></table></div>
  <p class="small muted" style="margin-top:10px">Untuk angka lebih akurat: salary guide tahunan Michael Page / Robert Walters Indonesia, atau tanya langsung ke headhunter.</p></div></section>

  <section><div class="sec-head"><h2>Bank pertanyaan interview</h2><div class="seg" role="group" aria-label="Kategori">${["Semua", ...cats].map((c, i) => `<button type="button" data-cat="${c}" aria-pressed="${i === 0}">${c}</button>`).join("")}</div></div>
  <div class="panel" id="iq"></div></section>

  <section class="grid g2" style="align-items:start">
    <div class="panel"><h3 style="margin-bottom:10px">Template stock pitch 2 menit</h3><ol class="list" style="list-style:decimal;padding-left:20px">${PITCH_TEMPLATE.map(([a, b]) => `<li style="display:list-item"><b>${a}.</b> ${esc(b)}</li>`).join("")}</ol></div>
    <div class="panel"><h3 style="margin-bottom:10px">Checklist membaca prospektus IPO</h3><ul class="list checklist">${PROSPECTUS_CHECK.map((x, i) => `<li><input type="checkbox" id="pc${i}" style="accent-color:var(--green);width:18px;height:18px"><label for="pc${i}">${esc(x)}</label></li>`).join("")}</ul></div>
    <div class="panel"><h3 style="margin-bottom:10px">Checklist analisis kredit obligasi</h3><ul class="list checklist">${CREDIT_CHECK.map((x, i) => `<li><input type="checkbox" id="cc${i}" style="accent-color:var(--green);width:18px;height:18px"><label for="cc${i}">${esc(x)}</label></li>`).join("")}</ul></div>
  </section>`;
  const drawQ = (cat) => { $("#iq").innerHTML = INTERVIEW.filter((q) => cat === "Semua" || q.c === cat).map((q) => `<details class="qa"><summary><span class="chip">${esc(q.c)}</span>${esc(q.q)}</summary><div class="ans">${esc(q.a)}</div></details>`).join(""); };
  $$("[data-cat]", main).forEach((b) => b.addEventListener("click", () => { $$("[data-cat]", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); drawQ(b.dataset.cat); }));
  drawQ("Semua");
  const jobs = () => { const k = $("#jk").value, l = $("#jl").value; S.jobs = { kw: k, loc: l }; save();
    const intl = !["Jakarta", "Surabaya"].includes(l);
    $("#jb").innerHTML = JOB_BOARDS.filter((b) => b.region === "all" || (b.region === "id" && !intl) || (b.region === "sg" && l === "Singapore")).map((b) => `<a class="btn ghost sm" href="${b.url(k, l)}" target="_blank" rel="noopener">${b.n}</a>`).join(""); };
  $("#jk").addEventListener("change", jobs); $("#jl").addEventListener("change", jobs); jobs();
}

// ---------- WISDOM ----------
function renderWisdom(main) {
  main.innerHTML = `<header class="page-head"><h1>Kata kandidat</h1><p>Pelajaran yang berulang dari kandidat yang sudah lulus — dirangkum dari Quora, blog, Medium, dan CFA Institute. Tiap poin menautkan sumbernya.</p></header>
  <div class="grid g2">${LESSONS.map((l) => `<article class="panel lesson"><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p><a class="small" href="${l.u}" target="_blank" rel="noopener">${esc(l.src)}</a></article>`).join("")}</div>
  <section><h2 style="margin-bottom:14px">Video & bacaan gratis yang sering direkomendasikan</h2><div class="panel"><ul class="list">${VIDEOS.map((v) => `<li><a href="${v.u}" target="_blank" rel="noopener"><b>${esc(v.n)}</b></a><span class="small muted">${esc(v.d)}</span></li>`).join("")}</ul></div></section>`;
}

// ---------- RESOURCES ----------
function renderResources(main) {
  main.innerHTML = `<header class="page-head"><h1>Sumber resmi & gratis</h1><p>Kurikulum resmi sudah termasuk saat kamu mendaftar ujian. Hindari PDF bajakan: selain melanggar hak cipta, sering versi lama dan tidak sesuai bobot ujian terbaru.</p></header>
  ${RESOURCES.map((g) => `<section><h2 style="margin-bottom:12px">${esc(g.g)}</h2><div class="grid g2">${g.items.map((r) => `<a class="panel" href="${r.u}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;display:grid;gap:4px"><b style="color:var(--green)">${esc(r.n)}</b><span class="small muted">${esc(r.d)}</span></a>`).join("")}</div></section>`).join("")}`;
}

// ---------- sheet / settings / toast ----------
function openSheet(html, wide) {
  const d = $("#sheet"); d.classList.toggle("wide", !!wide);
  $("#sheetBody").innerHTML = `<button class="sheet-x" type="button" data-close aria-label="Tutup">×</button>` + html + `<button class="btn ghost" type="button" data-close>Tutup</button>`;
  const h2 = $("#sheetBody h2"); if (h2) { h2.id = "sheetTitle"; d.setAttribute("aria-labelledby", "sheetTitle"); }
  d.showModal(); (h2 ? (h2.tabIndex = -1, h2) : $(".sheet-x", d)).focus();
  d.addEventListener("close", () => { if (wide && location.hash.split("/").length > 2) history.replaceState(null, "", "#" + location.hash.slice(1).split("/").slice(0, 2).join("/")); }, { once: true });
  $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
  $$("[data-settings]", d).forEach((b) => b.addEventListener("click", () => { d.close(); settings(); }));
  $$("[data-palette]", d).forEach((b) => b.addEventListener("click", () => { d.close(); window.RA_FEATURES?.openPalette(); }));
  $$("[data-help]", d).forEach((b) => b.addEventListener("click", () => { d.close(); window.RA_HELP(); }));
}
$("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") e.target.close(); });
function settings() {
  openSheet(`<h2>Cadangan & pengaturan</h2>
  <p class="muted">${cloud === "on" ? "Progres tersinkron ke Cloudflare — buka di HP atau laptop, datanya sama." : "Progres tersimpan di browser ini. Setelah situs dipasang di Cloudflare dengan KV, progres otomatis sinkron antarperangkat."}</p>
  <div class="btn-row"><button class="btn" type="button" id="exp">Unduh cadangan (.json)</button><button class="btn ghost" type="button" id="impBtn">Pulihkan dari file</button><input type="file" id="imp" accept="application/json" hidden></div>
  <details><summary class="small" style="cursor:pointer;color:var(--red)">Hapus semua progres</summary><p class="small" style="margin:8px 0">Tidak bisa dibatalkan kecuali kamu punya file cadangan.</p><button class="btn sm" style="background:var(--red);border-color:var(--red)" type="button" id="wipe">Ya, hapus semua progres</button></details>`);
  $("#exp").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" })); a.download = `ruang-analis-${todayKey()}.json`; a.click(); });
  $("#impBtn").addEventListener("click", () => $("#imp").click());
  $("#imp").addEventListener("change", async (e) => { try { const d = JSON.parse(await e.target.files[0].text()); S = sanitize(d); save(); $("#sheet").close(); render(); toast("Progres dipulihkan."); } catch { toast("File tidak valid."); } });
  $("#wipe").addEventListener("click", () => { S = defaults(); save(); $("#sheet").close(); render(); toast("Progres dihapus."); });
}
function toast(msg) {
  let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.style.cssText = "position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:10px 18px;border-radius:8px;z-index:60;font-weight:600;max-width:90vw"; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2600);
}

// ---------- TradingView widgets ----------
const dark = () => matchMedia("(prefers-color-scheme: dark)").matches;
function tvScript(container, src, cfg) {
  const w = document.createElement("div"); w.className = "tradingview-widget-container";
  w.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
  const s = document.createElement("script"); s.src = src; s.async = true; s.textContent = JSON.stringify(cfg);
  w.appendChild(s); container.appendChild(w);
}
function tvTicker() { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return tvScript($("#tickerWrap"), "https://s3.tradingview.com/external-embedding/embed-widget-tickers.js", { symbols: TICKER_SYMBOLS.slice(0, 5).map((x) => ({ proName: x.proName, title: x.title })), isTransparent: true, showSymbolLogo: false, colorTheme: dark() ? "dark" : "light", locale: "id" }); tvScript($("#tickerWrap"), "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js", { symbols: TICKER_SYMBOLS, showSymbolLogo: false, isTransparent: true, displayMode: "adaptive", colorTheme: dark() ? "dark" : "light", locale: "id" }); }
function tvMini(container, symbol) { const p = document.createElement("div"); p.className = "panel"; p.style.cssText = "padding:6px;height:200px"; container.appendChild(p); tvScript(p, "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js", { symbol, width: "100%", height: "100%", locale: "id", dateRange: "3M", colorTheme: dark() ? "dark" : "light", isTransparent: true, autosize: true }); }

// ---------- boot ----------
window.RA_HELP = () => openSheet(window.RA_HELP_HTML || "");
var RA = { esc, fmt, pct, $, $$, get S() { return S; }, save, openSheet, toast, todayKey, tvMini };
buildNav();
$("#openSettings").addEventListener("click", settings);
$$("[data-open-palette]").forEach((b) => b.addEventListener("click", () => window.RA_FEATURES?.openPalette()));
checkTimerOnLoad();
pill();
render();
(window.requestIdleCallback || ((f) => setTimeout(f, 300)))(tvTicker);
pullCloud();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
