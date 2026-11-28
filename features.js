/* 10 fitur: pencarian ⌘K, adu saham, watchlist, mesin waktu, peta sektor, simulator portofolio,
   jurnal + bias, glosarium, kartu share (reverse DCF ada di screener.js). */
(() => {
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let RA;
const SCR = () => window.RA_SCREENER;
const esc = (s) => RA.esc(s);
const opts = (stocks, sel) => stocks.map((s) => `<option value="${s.code}"${s.code === sel ? " selected" : ""}>${s.code} — ${esc(s.name.replace(/^PT\.? /i, "").replace(/ Tbk\.?$/i, ""))}</option>`).join("");
const sorted = (db) => [...db.stocks].sort((a, b) => a.code.localeCompare(b.code));
const loading = (main, title, sub) => { main.innerHTML = `<header class="page-head"><h1>${title}</h1><p>${sub}</p></header><div id="fx"><div class="empty">Memuat data saham…</div></div>`; return SCR().load(); };

// percentil dalam universe (0..1), arah: +1 makin besar makin baik
function pctRank(db, id, val, dir = 1) {
  const vals = db.stocks.map((s) => s._m[id]?.value).filter(Number.isFinite).sort((a, b) => a - b);
  if (!Number.isFinite(val) || !vals.length) return NaN;
  const i = vals.findIndex((v) => v >= val); const p = (i < 0 ? vals.length : i) / vals.length;
  return dir > 0 ? p : 1 - p;
}
const DIMS = [
  ["Murah", (s, db) => s._m.pe.value > 0 ? pctRank(db, "pe", s._m.pe.value, -1) : 0],
  ["Kualitas", (s, db) => pctRank(db, "roe", s._m.roe.value, 1)],
  ["Sehat", (s, db) => SCR().isFin(s) ? 0.5 : pctRank(db, "de", s._m.de.value, -1)],
  ["Dividen", (s, db) => pctRank(db, "dy", s._m.dy.value, 1)],
  ["Tumbuh", (s, db) => pctRank(db, "epsG", s._m.epsG.value, 1)],
  ["Momentum", (s, db) => pctRank(db, "ret1y", s._m.ret1y?.value, 1)],
];
const COLORS = ["var(--green-2)", "var(--gold)", "var(--red)"];

function radar(series) {
  const N = DIMS.length, R = 110, cx = 150, cy = 140;
  const pt = (i, r) => [cx + r * Math.sin((i / N) * 2 * Math.PI), cy - r * Math.cos((i / N) * 2 * Math.PI)];
  let g = "";
  for (const k of [0.25, 0.5, 0.75, 1]) g += `<polygon points="${DIMS.map((_, i) => pt(i, R * k).join(",")).join(" ")}" class="rd-grid"/>`;
  DIMS.forEach(([l], i) => { const [x, y] = pt(i, R + 18); g += `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" class="rd-grid"/><text x="${x}" y="${y}" class="rd-lbl" text-anchor="middle" dominant-baseline="middle">${l}</text>`; });
  series.forEach(({ vals }, si) => { g += `<polygon class="rd-shape" style="--c:${COLORS[si]}" points="${vals.map((v, i) => pt(i, R * (Number.isFinite(v) ? Math.max(0.04, v) : 0.04)).join(",")).join(" ")}"/>`; });
  return `<svg viewBox="0 0 300 290" class="radar" role="img" aria-label="Grafik radar perbandingan">${g}</svg>`;
}

/* ---------- 1. Adu saham ---------- */
const CMP_ROWS = [["pe", -1], ["pb", -1], ["roe", 1], ["nm", 1], ["de", -1], ["dy", 1], ["epsG", 1], ["fcfYield", 1], ["z", 1], ["impliedG", -1], ["ret1y", 1], ["grahamMos", 1]];
async function bandingkan(main) {
  const db = await loading(main, "Adu saham", "Pilih sampai tiga emiten. Radar menunjukkan peringkat persentil terhadap ±70 saham lain; tabel menandai yang terbaik di tiap baris.");
  const want = (location.hash.split("/")[1] || "BBCA,BBRI").split(",").filter(Boolean);
  const pick = [...want, "", "", ""].slice(0, 3);
  const st = sorted(db);
  const draw = () => {
    const codes = $$("select[data-c]").map((s) => s.value).filter(Boolean);
    history.replaceState(null, "", "#bandingkan/" + codes.join(","));
    const list = codes.map((c) => db.stocks.find((s) => s.code === c)).filter(Boolean);
    $("#cmpOut").innerHTML = list.length ? `<div class="grid g2" style="align-items:center">
      <div class="panel">${radar(list.map((s) => ({ vals: DIMS.map(([, f]) => f(s, db)) })))}
        <div class="legend">${list.map((s, i) => `<span><i style="background:${COLORS[i]}"></i>${s.code}</span>`).join("")}</div></div>
      <div class="panel table-wrap"><table class="fin cmp"><thead><tr><th></th>${list.map((s, i) => `<th style="text-align:right;color:${COLORS[i]}">${s.code}</th>`).join("")}</tr></thead><tbody>
      ${CMP_ROWS.map(([id, dir]) => { const vals = list.map((s) => s._m[id]?.value); const fin = vals.filter(Number.isFinite); const best = fin.length > 1 ? (dir > 0 ? Math.max(...fin) : Math.min(...fin.filter((v) => id !== "pe" || v > 0))) : NaN;
        const m0 = list[0]._m[id]; return `<tr><th>${esc(m0?.name.replace(/ FY\d+/, "") || id)}</th>${list.map((s) => { const m = s._m[id]; const v = m?.value; return `<td class="${v === best ? "best" : ""}"><a href="#screener/graham/${s.code}">${m ? m.fmt(v) : "–"}</a></td>`; }).join("")}</tr>`; }).join("")}
      </tbody></table><p class="small muted" style="margin-top:8px">Klik angka untuk melihat rincian hitungannya.</p></div></div>` : `<div class="empty">Pilih emiten.</div>`;
  };
  $("#fx").innerHTML = `<div class="btn-row" style="margin-bottom:16px">${pick.map((c, i) => `<label class="field" style="flex:1 1 200px">Emiten ${i + 1}<select data-c="${i}"><option value="">—</option>${opts(st, c)}</select></label>`).join("")}</div><div id="cmpOut"></div>`;
  $$("select[data-c]").forEach((s) => s.addEventListener("change", draw)); draw();
}

/* ---------- 2. Watchlist + tesis ---------- */
function spark(prices, w = 120, h = 34) {
  if (!prices?.length) return "";
  const v = prices.map((p) => p[1]), mn = Math.min(...v), mx = Math.max(...v);
  const pts = v.map((x, i) => `${(i / (v.length - 1)) * w},${h - ((x - mn) / (mx - mn || 1)) * h}`).join(" ");
  const up = v.at(-1) >= v[0];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" style="stroke:${up ? "var(--green-2)" : "var(--red)"}"/></svg>`;
}
function toggleWatch(s) {
  const S = RA.S; S.watch = S.watch || [];
  const i = S.watch.findIndex((w) => w.code === s.code);
  if (i >= 0) S.watch.splice(i, 1); else S.watch.unshift({ code: s.code, at: new Date().toISOString().slice(0, 10), priceAt: s.price, thesis: "" });
  RA.save(); RA.toast(i >= 0 ? `${s.code} dihapus dari pantauan` : `${s.code} masuk pantauan`); return i < 0;
}
async function pantau(main) {
  const db = await loading(main, "Pantauan saya", "Saham yang kamu pantau, perubahan harga sejak disimpan, dan tesis investasimu. Tulis alasan sebelum membeli — nanti kamu bisa menilai apakah alasanmu benar.");
  const S = RA.S; S.watch = S.watch || [];
  const draw = () => {
    $("#fx").innerHTML = `<form class="btn-row" id="wAdd" style="margin-bottom:18px;align-items:end"><label class="field" style="flex:1 1 260px">Tambah emiten<select name="c">${opts(sorted(db))}</select></label><button class="btn" type="submit">Pantau</button></form>
    ${S.watch.length ? `<div class="watch">${S.watch.map((w, i) => { const s = db.stocks.find((x) => x.code === w.code); if (!s) return ""; const ch = s.price / w.priceAt - 1;
      return `<article class="panel w-card"><div class="w-top"><a href="#screener/graham/${s.code}" class="ticker-code">${s.code}</a>${spark(s.prices)}<div class="w-px"><b>${SCR().rp(s.price)}</b><span class="${ch >= 0 ? "up" : "down"}">${ch >= 0 ? "+" : ""}${SCR().pc(ch)} sejak ${new Date(w.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span></div></div>
      <div class="w-metrics">${["pe", "pb", "roe", "dy", "impliedG"].map((k) => `<span><small>${esc(s._m[k].name.replace(/ FY\d+| \(.*\)/g, ""))}</small><b>${s._m[k].fmt(s._m[k].value)}</b></span>`).join("")}</div>
      <label class="field">Tesis & catatan<textarea rows="3" data-t="${i}" placeholder="Kenapa saham ini menarik? Apa yang membuat tesismu batal?">${esc(w.thesis)}</textarea></label>
      <button class="link-btn" type="button" data-rm="${i}">Hapus dari pantauan</button></article>`; }).join("")}</div>`
      : `<div class="empty">Belum ada saham dipantau. Tambah dari formulir di atas atau tombol "☆ Pantau" di detail saham.</div>`}`;
    $("#wAdd").addEventListener("submit", (e) => { e.preventDefault(); const c = new FormData(e.target).get("c"); if (!S.watch.some((w) => w.code === c)) toggleWatch(db.stocks.find((s) => s.code === c)); draw(); });
    $$("[data-t]").forEach((t) => t.addEventListener("input", () => { S.watch[+t.dataset.t].thesis = t.value; RA.save(); }));
    $$("[data-rm]").forEach((b) => b.addEventListener("click", () => { S.watch.splice(+b.dataset.rm, 1); RA.save(); draw(); }));
  };
  draw();
}

/* ---------- 3. Mesin waktu ---------- */
function lineChart(series, h = 240) {
  const all = series.flatMap((s) => s.pts.map((p) => p[1])); const mn = Math.min(...all), mx = Math.max(...all); const n = Math.max(...series.map((s) => s.pts.length));
  const W = 600, pad = 4;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${pad + (i / (n - 1)) * (W - 2 * pad)},${pad + (1 - (p[1] - mn) / (mx - mn || 1)) * (h - 2 * pad)}`).join("");
  return `<svg viewBox="0 0 ${W} ${h}" class="lchart" preserveAspectRatio="none" role="img" aria-label="Grafik pertumbuhan nilai">${series.map((s) => `<path d="${path(s.pts)}" style="stroke:${s.c}" class="${s.dash ? "dash" : ""}"/>`).join("")}</svg>`;
}
async function mesinWaktu(main) {
  const db = await loading(main, "Mesin waktu", "Seandainya kamu membeli di masa lalu, berapa nilainya sekarang? Dibandingkan dengan IHSG dan deposito. Belum termasuk dividen & biaya transaksi.");
  const st = sorted(db), S = RA.S; S.tm = S.tm || { code: "BBCA", amt: 10000000, from: 0 };
  const draw = () => {
    const s = db.stocks.find((x) => x.code === $("#tmC").value); const amt = +$("#tmA").value || 0; const fromI = +$("#tmF").value || 0;
    Object.assign(S.tm, { code: s.code, amt, from: fromI }); RA.save();
    const px = s.prices.slice(fromI); const d0 = px[0][0];
    const idx = (db.index || []).filter((p) => p[0] >= d0); const i0 = idx[0]?.[1];
    const weeks = px.length - 1, dep = 0.045;
    const stockPts = px.map(([d, c]) => [d, amt * c / px[0][1]]);
    const idxPts = idx.map(([d, c]) => [d, amt * c / i0]);
    const depPts = px.map(([d], i) => [d, amt * Math.pow(1 + dep, i / 52)]);
    const end = stockPts.at(-1)[1], endI = idxPts.at(-1)?.[1], endD = depPts.at(-1)[1];
    $("#tmOut").innerHTML = `<div class="kv tm-kv"><div><small>${s.code} sekarang</small><b class="${end >= amt ? "up" : "down"}">${SCR().rp(end)}</b><span class="small">${SCR().pc(end / amt - 1)}</span></div>
      <div><small>IHSG</small><b>${endI ? SCR().rp(endI) : "–"}</b><span class="small">${endI ? SCR().pc(endI / amt - 1) : ""}</span></div>
      <div><small>Deposito 4,5%/thn</small><b>${SCR().rp(endD)}</b><span class="small">${SCR().pc(endD / amt - 1)}</span></div>
      <div><small>Periode</small><b>${weeks} minggu</b><span class="small">sejak ${new Date(d0).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span></div></div>
      <div class="panel" style="margin-top:14px">${lineChart([{ pts: depPts, c: "var(--muted)", dash: 1 }, { pts: idxPts, c: "var(--gold)" }, { pts: stockPts, c: "var(--green-2)" }])}
      <div class="legend"><span><i style="background:var(--green-2)"></i>${s.code}</span><span><i style="background:var(--gold)"></i>IHSG</span><span><i style="background:var(--muted)"></i>Deposito</span></div></div>
      <p class="read" style="margin-top:12px">${end > endD ? `${s.code} mengalahkan deposito sebesar ${SCR().rp(end - endD)}.` : `Deposito justru lebih baik ${SCR().rp(endD - end)} — risiko saham tidak dibayar di periode ini.`} ${endI ? (end > endI ? "Saham ini juga mengalahkan pasar (IHSG)." : "Tapi kalah dari IHSG — membeli indeks akan lebih baik.") : ""}</p>`;
  };
  const s0 = db.stocks.find((x) => x.code === S.tm.code) || st[0];
  $("#fx").innerHTML = `<div class="btn-row" style="align-items:end"><label class="field" style="flex:1 1 220px">Emiten<select id="tmC">${opts(st, s0.code)}</select></label>
    <label class="field" style="flex:1 1 160px">Modal (Rp)<input id="tmA" type="number" step="1000000" value="${esc(S.tm.amt)}"></label>
    <label class="field" style="flex:1 1 200px">Beli pada<select id="tmF">${s0.prices.slice(0, -4).map((p, i) => `<option value="${i}"${i === S.tm.from ? " selected" : ""}>${new Date(p[0]).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</option>`).join("")}</select></label></div><div id="tmOut" style="margin-top:16px"></div>`;
  ["#tmC", "#tmA", "#tmF"].forEach((id) => $(id).addEventListener("input", draw)); draw();
}

/* ---------- 4. Peta sektor ---------- */
async function petaSektor(main) {
  const db = await loading(main, "Peta sektor", "Luas kotak = kapitalisasi pasar, warna = return harga ±1 tahun. Ketuk kotak untuk membuka analisisnya.");
  const groups = {};
  db.stocks.forEach((s) => { (groups[s.sector || "Lainnya"] = groups[s.sector || "Lainnya"] || []).push(s); });
  const SEK = { "Financial Services": "Keuangan", "Consumer Defensive": "Konsumer primer", "Consumer Cyclical": "Konsumer non-primer", "Basic Materials": "Bahan baku", Energy: "Energi", "Communication Services": "Telekomunikasi & media", Industrials: "Industri", Healthcare: "Kesehatan", "Real Estate": "Properti", Utilities: "Utilitas", Technology: "Teknologi" };
  const mc = (s) => s._m.mcap.value;
  const color = (r) => !Number.isFinite(r) ? "var(--sunk)" : r >= 0 ? `color-mix(in srgb, var(--green-2) ${Math.min(100, 25 + r * 160)}%, var(--surface))` : `color-mix(in srgb, var(--red) ${Math.min(100, 25 - r * 160)}%, var(--surface))`;
  const ent = Object.entries(groups).sort((a, b) => b[1].reduce((x, s) => x + mc(s), 0) - a[1].reduce((x, s) => x + mc(s), 0));
  $("#fx").innerHTML = `<div class="tmap">${ent.map(([sec, list]) => { const tot = list.reduce((x, s) => x + mc(s), 0); const avg = list.reduce((x, s) => x + (s._m.ret1y?.value || 0) * mc(s), 0) / tot;
    return `<section class="tm-sec" style="flex-grow:${Math.sqrt(tot / 1e12)}"><header><b>${esc(SEK[sec] || sec)}</b><span>${SCR().pc(avg)}</span></header><div class="tm-tiles">${list.sort((a, b) => mc(b) - mc(a)).map((s) => { const r = s._m.ret1y?.value; return `<a href="#screener/graham/${s.code}" class="tm-tile" style="flex-grow:${mc(s) / 1e12};background:${color(r)}" title="${esc(s.name)}"><b>${s.code}</b><span>${Number.isFinite(r) ? (r >= 0 ? "+" : "") + SCR().pc(r, 0) : ""}</span></a>`; }).join("")}</div></section>`; }).join("")}</div>
  <p class="small muted" style="margin-top:12px">Data harga mingguan Yahoo Finance; return tidak termasuk dividen.</p>`;
}

/* ---------- 5. Simulator portofolio ---------- */
function weeklyReturns(prices) { const m = new Map(); for (let i = 1; i < prices.length; i++) m.set(prices[i][0], prices[i][1] / prices[i - 1][1] - 1); return m; }
async function portofolio(main) {
  const db = await loading(main, "Simulator portofolio", "Racik portofolio, lihat risiko & return setahun terakhir, korelasi antarsaham, dan seberapa besar diversifikasi menurunkan risiko — inti Portfolio Management di CFA.");
  const S = RA.S; S.porto = S.porto?.length ? S.porto : [{ code: "BBCA", w: 30 }, { code: "TLKM", w: 25 }, { code: "ICBP", w: 25 }, { code: "ADRO", w: 20 }];
  const st = sorted(db);
  const draw = () => {
    const P = S.porto.filter((p) => db.stocks.some((s) => s.code === p.code) && p.w > 0);
    const tw = P.reduce((a, p) => a + +p.w, 0) || 1;
    const items = P.map((p) => ({ s: db.stocks.find((x) => x.code === p.code), w: p.w / tw }));
    const rets = items.map((it) => weeklyReturns(it.s.prices));
    const dates = [...rets[0]?.keys() || []].filter((d) => rets.every((r) => r.has(d)));
    const port = dates.map((d) => items.reduce((a, it, i) => a + it.w * rets[i].get(d), 0));
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
    const annR = (a) => Math.pow(a.reduce((x, r) => x * (1 + r), 1), 52 / a.length) - 1, annV = (a) => sd(a) * Math.sqrt(52);
    const vols = items.map((_, i) => annV(dates.map((d) => rets[i].get(d))));
    const pV = annV(port), pR = annR(port), wAvgV = items.reduce((a, it, i) => a + it.w * vols[i], 0);
    const ir = weeklyReturns(db.index || []); const idxR = dates.filter((d) => ir.has(d)).map((d) => ir.get(d));
    const corr = (a, b) => { const ma = mean(a), mb = mean(b); let n = 0, da = 0, db2 = 0; a.forEach((x, i) => { n += (x - ma) * (b[i] - mb); da += (x - ma) ** 2; db2 += (b[i] - mb) ** 2; }); return n / Math.sqrt(da * db2); };
    const series = items.map((_, i) => dates.map((d) => rets[i].get(d)));
    const ey = items.reduce((a, it) => a + it.w * (1 / it.s._m.pe.value), 0), dy = items.reduce((a, it) => a + it.w * (it.s._m.dy.value || 0), 0), roe = items.reduce((a, it) => a + it.w * it.s._m.roe.value, 0);
    const sec = {}; items.forEach((it) => { const k = it.s.sector || "Lainnya"; sec[k] = (sec[k] || 0) + it.w; });
    const pc = SCR().pc;
    $("#pfOut").innerHTML = dates.length < 10 ? `<div class="empty">Data harga belum cukup.</div>` : `
    <div class="kv"><div><small>Return ±1 thn</small><b class="${pR >= 0 ? "up" : "down"}">${pc(pR)}</b></div><div><small>Volatilitas (risiko)</small><b>${pc(pV)}</b></div><div><small>Sharpe (Rf 6,5%)</small><b>${SCR().n2((pR - 0.065) / pV, 2)}</b></div>
    <div><small>IHSG return / vol</small><b>${idxR.length ? pc(annR(idxR)) + " / " + pc(annV(idxR)) : "–"}</b></div><div><small>PER tertimbang</small><b>${SCR().n2(1 / ey, 1)}x</b></div><div><small>Dividend yield</small><b>${pc(dy)}</b></div><div><small>ROE tertimbang</small><b>${pc(roe)}</b></div></div>
    <div class="grid g2" style="margin-top:14px;align-items:start">
      <div class="panel"><h3>Efek diversifikasi</h3><p class="read" style="margin:8px 0">Kalau risiko cuma dijumlahkan, volatilitasmu <b>${pc(wAvgV)}</b>. Karena saham-saham ini tidak bergerak persis bersamaan, risiko nyatanya <b>${pc(pV)}</b> — turun <b>${pc(1 - pV / wAvgV)}</b> secara gratis.</p>
        <div class="bar gold" title="Risiko tanpa diversifikasi"><i style="width:100%"></i></div><div class="bar" style="margin-top:6px" title="Risiko portofolio"><i style="width:${pV / wAvgV * 100}%"></i></div>
        <h3 style="margin-top:16px">Sektor</h3>${Object.entries(sec).map(([k, v]) => `<div class="sec-row"><span>${esc(k)}</span><div class="bar"><i style="width:${v * 100}%"></i></div><b>${pc(v, 0)}</b></div>`).join("")}</div>
      <div class="panel table-wrap"><h3>Korelasi mingguan</h3><table class="corr"><tr><th></th>${items.map((it) => `<th>${it.s.code}</th>`).join("")}</tr>${items.map((a, i) => `<tr><th>${a.s.code}</th>${items.map((b, j) => { const c = i === j ? 1 : corr(series[i], series[j]); return `<td style="background:color-mix(in srgb, var(--green-2) ${Math.max(0, c) * 70}%, transparent)">${SCR().n2(c, 2)}</td>`; }).join("")}</tr>`).join("")}</table>
      <p class="small muted" style="margin-top:8px">Mendekati 1 = bergerak bersama (diversifikasi lemah). Mendekati 0 atau negatif = saling menyeimbangkan.</p></div></div>`;
  };
  const rows = () => { $("#pfRows").innerHTML = S.porto.map((p, i) => `<div class="pf-row"><select data-pc="${i}">${opts(st, p.code)}</select><input type="number" min="0" max="100" data-pw="${i}" value="${esc(p.w)}" aria-label="Bobot ${esc(p.code)}"><span>%</span><button class="link-btn" type="button" data-pr="${i}" aria-label="Hapus">Hapus</button></div>`).join("");
    $$("[data-pc]").forEach((e) => e.addEventListener("change", () => { S.porto[+e.dataset.pc].code = e.value; RA.save(); draw(); }));
    $$("[data-pw]").forEach((e) => e.addEventListener("input", () => { S.porto[+e.dataset.pw].w = +e.value; RA.save(); draw(); }));
    $$("[data-pr]").forEach((e) => e.addEventListener("click", () => { S.porto.splice(+e.dataset.pr, 1); RA.save(); rows(); draw(); })); };
  $("#fx").innerHTML = `<div class="panel" style="margin-bottom:14px"><div id="pfRows"></div><button class="btn ghost sm" type="button" id="pfAdd" style="margin-top:10px">Tambah saham</button><p class="small muted" style="margin-top:8px">Bobot otomatis dinormalkan menjadi 100%.</p></div><div id="pfOut"></div>`;
  $("#pfAdd").addEventListener("click", () => { S.porto.push({ code: st[0].code, w: 10 }); RA.save(); rows(); draw(); });
  rows(); draw();
}

/* ---------- 6. Jurnal keputusan + bias ---------- */
const BIASES = [
  ["confirm", "Aku hanya mencari berita/analisis yang mendukung keputusanku", "Confirmation bias", "Tulis 2 alasan terkuat kenapa kamu bisa salah."],
  ["fomo", "Aku membeli karena sedang ramai dibicarakan / harganya sedang naik cepat", "Herding / FOMO", "Kalau besok tidak ada yang membicarakannya, apakah kamu tetap mau memilikinya?"],
  ["anchor", "Aku menahan/menjual karena harga belianku, bukan karena nilai perusahaannya", "Anchoring", "Pasar tidak tahu harga belimu. Nilai ulang dari nol."],
  ["loss", "Aku belum mau jual karena tidak mau 'merealisasikan' rugi", "Loss aversion / disposition effect", "Bayangkan kamu belum punya saham ini — apakah kamu akan membelinya hari ini?"],
  ["over", "Aku yakin sekali ini pasti naik", "Overconfidence", "Tentukan ukuran posisi seolah-olah peluangmu benar hanya 55%."],
  ["recent", "Keputusanku sangat dipengaruhi kejadian minggu/bulan terakhir", "Recency bias", "Lihat data 3–5 tahun, bukan 3 minggu."],
];
async function jurnal(main) {
  const db = await loading(main, "Jurnal keputusan", "Analis hebat mencatat alasan sebelum bertindak, lalu menilai prosesnya — bukan hanya hasilnya. Setiap entri diuji terhadap 6 bias perilaku dari kurikulum CFA. Semua isi halaman ini privat (tersimpan di perangkat & cloud yang dikunci password).");
  const S = RA.S; S.journal = S.journal || []; S.privNote = S.privNote || "";
  const draw = () => {
    $("#fx").innerHTML = `<div class="grid g2" style="align-items:start">
    <form class="panel calc" id="jf"><h3>Entri baru</h3><div class="ins"><label class="field">Emiten<select name="code">${opts(sorted(db))}</select></label><label class="field">Keputusan<select name="act"><option>Beli</option><option>Jual</option><option>Tahan</option><option>Pantau saja</option></select></label></div>
      <label class="field">Alasanku (tesis)<textarea name="why" rows="3" required placeholder="Apa yang kamu lihat yang belum dihargai pasar?"></textarea></label>
      <fieldset class="bias"><legend>Jujur pada diri sendiri — centang yang benar</legend>${BIASES.map(([k, q]) => `<label><input type="checkbox" name="b_${k}"> ${esc(q)}</label>`).join("")}</fieldset>
      <button class="btn" type="submit">Simpan ke jurnal</button></form>
    <div class="grid"><div class="panel"><h3>Catatan kerja pribadi</h3><p class="small muted" style="margin:4px 0 8px">Untuk detail pekerjaan & kontak. Tidak pernah masuk kode atau GitHub.</p><textarea id="privNote" rows="8" style="width:100%">${esc(S.privNote)}</textarea></div>
    <div class="panel"><h3>Riwayat (${S.journal.length})</h3>${S.journal.length ? `<ul class="list">${S.journal.map((j, i) => { const s = db.stocks.find((x) => x.code === j.code); const ch = s ? s.price / j.px - 1 : NaN;
      return `<li><span><b>${j.act} ${j.code}</b> <span class="small muted">${new Date(j.at).toLocaleDateString("id-ID")} @ ${SCR().rp(j.px)}</span> ${Number.isFinite(ch) ? `<span class="chip ${ch >= 0 ? "green" : "red"}">${ch >= 0 ? "+" : ""}${SCR().pc(ch)}</span>` : ""}</span><span class="read small">${esc(j.why)}</span>${j.b.length ? `<span class="small">Bias diakui: ${j.b.map((k) => BIASES.find((x) => x[0] === k)[2]).join(", ")}</span>` : ""}<button class="link-btn" type="button" data-jd="${i}">Hapus</button></li>`; }).join("")}</ul>` : `<p class="muted">Belum ada entri.</p>`}</div></div></div><div id="biasOut"></div>`;
    $("#privNote").addEventListener("input", (e) => { S.privNote = e.target.value; RA.save(); });
    $("#jf").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); const s = db.stocks.find((x) => x.code === f.get("code"));
      const b = BIASES.filter(([k]) => f.get("b_" + k)).map(([k]) => k);
      S.journal.unshift({ code: s.code, act: f.get("act"), why: f.get("why"), px: s.price, at: Date.now(), b }); RA.save(); draw();
      if (b.length) $("#biasOut").innerHTML = `<div class="panel" style="margin-top:14px;border-color:var(--gold)"><h3>Sebelum eksekusi, pertimbangkan</h3><ul class="flags">${b.map((k) => { const x = BIASES.find((y) => y[0] === k); return `<li class="bad"><b>${x[2]}:</b> ${esc(x[3])}</li>`; }).join("")}</ul></div>`;
      else RA.toast("Tersimpan. Tidak ada bias yang kamu akui — tetap uji lagi seminggu lagi."); });
    $$("[data-jd]").forEach((b) => b.addEventListener("click", () => { S.journal.splice(+b.dataset.jd, 1); RA.save(); draw(); }));
  };
  draw();
}

/* ---------- 7. Glosarium ---------- */
const GLOSS = [
  ["Aset", "Semua yang dimiliki perusahaan dan bisa menghasilkan uang.", "Gerobak, kompor, stok beras, uang di laci.", "FSA"],
  ["Liabilitas", "Semua kewajiban yang harus dibayar ke pihak lain.", "Pinjaman koperasi, utang ke pemasok beras.", "FSA"],
  ["Ekuitas", "Sisa milik pemilik setelah semua utang dilunasi: aset − liabilitas.", "Bagian gerobak yang benar-benar milik Pak Joko.", "FSA"],
  ["Pendapatan", "Uang dari penjualan barang/jasa dalam satu periode.", "Total harga semua piring yang terjual.", "FSA"],
  ["HPP / COGS", "Biaya langsung untuk membuat barang yang dijual.", "Beras, telur, minyak per piring.", "FSA"],
  ["Laba kotor", "Pendapatan dikurangi HPP.", "Sisa uang setelah bahan dibayar.", "FSA"],
  ["EBIT", "Laba sebelum bunga dan pajak — hasil bisnis inti.", "Laba setelah sewa & gaji, sebelum cicilan koperasi.", "FSA"],
  ["EBITDA", "EBIT ditambah depresiasi & amortisasi; proksi kas operasi kasar.", "EBIT + penyusutan gerobak.", "FSA / Corporate"],
  ["Depresiasi", "Pembebanan harga aset tetap sedikit demi sedikit selama umur pakainya.", "Gerobak Rp6 jt untuk 5 tahun = Rp100 rb per bulan.", "FSA"],
  ["Piutang", "Penjualan yang uangnya belum diterima.", "Saldo GoFood yang belum cair.", "FSA"],
  ["Persediaan", "Barang yang dibeli untuk dijual/diolah tapi belum terjual.", "Karung beras di gudang.", "FSA"],
  ["Arus kas operasi (CFO)", "Kas yang benar-benar dihasilkan bisnis inti.", "Uang yang benar-benar masuk laci dari jualan.", "FSA"],
  ["Free cash flow", "CFO dikurangi belanja modal; kas bebas untuk pemilik/kreditur.", "Uang tersisa setelah beli kompor baru.", "Corporate / Equity"],
  ["Capex", "Belanja aset tetap untuk kapasitas masa depan.", "Membeli gerobak kedua.", "Corporate"],
  ["Modal kerja", "Aset lancar dikurangi liabilitas lancar.", "Stok + saldo GoFood + kas − utang ke pemasok.", "Corporate"],
  ["ROE", "Laba bersih ÷ ekuitas: seberapa produktif modal pemilik.", "Laba setahun ÷ modal Pak Joko sendiri.", "FSA"],
  ["ROA", "Laba bersih ÷ total aset.", "Laba ÷ semua milik usaha.", "FSA"],
  ["DuPont", "Memecah ROE = margin × perputaran aset × leverage.", "Untung per piring × seberapa sering gerobak dipakai × seberapa banyak pinjaman.", "FSA"],
  ["Leverage", "Pemakaian utang untuk memperbesar hasil (dan risiko).", "Pinjam untuk buka cabang: untung berlipat, rugi juga.", "Corporate"],
  ["EPS", "Laba bersih per lembar saham.", "Laba ÷ 100 lembar patungan.", "Equity"],
  ["PER", "Harga saham ÷ EPS; berapa tahun laba yang dibayar investor.", "Bayar 4 kali laba setahun untuk 1 lembar.", "Equity"],
  ["PBV", "Harga saham ÷ nilai buku per saham.", "Membayar berapa kali nilai 'milik bersih' gerobak.", "Equity"],
  ["Dividend yield", "Dividen per tahun ÷ harga saham.", "Bagi hasil setahun dibanding uang yang kamu setor.", "Equity"],
  ["Market cap", "Harga saham × jumlah lembar.", "Harga seluruh patungan gerobak di pasar.", "Equity"],
  ["Enterprise value", "Market cap + utang − kas; harga membeli seluruh bisnis.", "Harga patungan + pinjaman yang ikut ditanggung − uang di laci.", "Equity / Corporate"],
  ["DCF", "Nilai hari ini dari semua arus kas masa depan.", "Total uang gerobak di masa depan, didiskon ke hari ini.", "Equity / Corporate"],
  ["WACC", "Biaya rata-rata modal dari utang dan ekuitas.", "Return minimum agar koperasi dan teman patungan puas.", "Corporate"],
  ["Beta", "Sensitivitas saham terhadap pergerakan pasar.", "Seberapa terpengaruh gerobak saat ekonomi kampus lesu.", "Portfolio"],
  ["Diversifikasi", "Menggabungkan aset yang tidak bergerak bersamaan untuk menurunkan risiko.", "Jual nasi goreng malam dan kopi pagi.", "Portfolio"],
  ["Korelasi", "Seberapa searah dua aset bergerak (−1 sampai +1).", "Jualan nasi goreng & es teh sama-sama turun saat hujan = korelasi tinggi.", "Quant"],
  ["Sharpe ratio", "Return di atas bebas risiko per unit risiko.", "Untung ekstra dibanding deposito, per seberapa naik-turun penghasilannya.", "Portfolio"],
  ["Yield (obligasi)", "Return tahunan yang didapat bila obligasi dipegang sampai jatuh tempo.", "Bunga pinjaman yang kamu berikan ke Pak Joko, dihitung per tahun.", "Fixed Income"],
  ["Duration", "Sensitivitas harga obligasi terhadap perubahan suku bunga.", "Makin lama pinjaman, makin rugi kalau bunga pasar naik.", "Fixed Income"],
  ["Kupon", "Bunga tetap yang dibayar obligasi.", "Cicilan bunga bulanan dari Pak Joko.", "Fixed Income"],
  ["Sukuk", "Efek syariah berbasis aset/akad (ijarah, mudharabah), bukan bunga.", "Kamu ikut memiliki gerobak dan menerima sewanya.", "Fixed Income"],
  ["Covenant", "Syarat dalam perjanjian utang yang wajib dipenuhi debitur.", "Koperasi melarang Pak Joko berutang lagi melebihi batas.", "Fixed Income"],
  ["Rights issue", "Penawaran saham baru ke pemegang saham lama.", "Teman patungan ditawari tambah setor untuk cabang baru.", "Corporate"],
  ["Stock split", "Memecah satu saham menjadi beberapa; nilai total tidak berubah.", "Satu lembar patungan dipecah jadi 5 lembar kecil.", "Equity"],
  ["Buyback", "Perusahaan membeli kembali sahamnya.", "Pak Joko membeli balik bagian temannya.", "Corporate"],
  ["Going concern", "Asumsi perusahaan tetap beroperasi di masa depan.", "Auditor ragu gerobak masih jualan tahun depan.", "FSA / Audit"],
  ["Opini wajar tanpa modifikasian", "Pendapat auditor bahwa laporan disajikan wajar dalam semua hal material.", "Pemeriksa bilang buku kas Pak Joko rapi.", "FSA / Audit"],
  ["Material nonpublic information", "Informasi penting yang belum diumumkan dan bisa menggerakkan harga.", "Tahu duluan kampus akan tutup sebelum diumumkan.", "Ethics"],
];
function glosarium(main) {
  main.innerHTML = `<header class="page-head"><h1>Glosarium</h1><p>${(window.RA_GLOSS_ALL ? window.RA_GLOSS_ALL() : GLOSS).length} istilah: arti sederhana, analogi gerobak, dan topik CFA-nya.</p><input type="search" id="gq" placeholder="Cari istilah…" aria-label="Cari istilah" style="max-width:360px"></header><div id="gl" class="gloss"></div>`;
  const ALL = window.RA_GLOSS_ALL ? window.RA_GLOSS_ALL() : GLOSS;
  const draw = () => { const q = $("#gq").value.toLowerCase(); const L = ALL.filter((g) => g.join(" ").toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0], "id"));
    $("#gl").innerHTML = L.length ? L.map(([t, d, a, c]) => `<article class="g-item" id="g-${encodeURIComponent(t)}"><h3>${esc(t)}</h3><p>${esc(d)}</p><p class="g-ana">${esc(a)}</p><span class="chip">CFA: ${esc(c)}</span></article>`).join("") : `<div class="empty">Tidak ditemukan.</div>`; };
  $("#gq").addEventListener("input", draw); draw();
  const h = decodeURIComponent(location.hash.split("/")[1] || ""); if (h) { $("#gq").value = h; draw(); }
}

/* ---------- 8. Kartu share (PNG) ---------- */
function shareCard(s, lens, r) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d");
  x.fillStyle = "#173C33"; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = "rgba(233,206,126,.35)"; x.lineWidth = 2; x.strokeRect(36, 36, 1008, 1278);
  for (let k = 0; k < 3; k++) { x.beginPath(); for (let t = 0; t < Math.PI * 40; t += 0.02) { const R = 420 - k * 90, rr = 38 - k * 6, d = 110 - k * 24; const px = 900 + (R - rr) * Math.cos(t) + d * Math.cos(((R - rr) / rr) * t), py = 240 + (R - rr) * Math.sin(t) - d * Math.sin(((R - rr) / rr) * t); t === 0 ? x.moveTo(px, py) : x.lineTo(px, py); } x.strokeStyle = `rgba(233,206,126,${0.12 - k * 0.03})`; x.lineWidth = 1; x.stroke(); }
  const F = "Bricolage Grotesque, system-ui, sans-serif";
  x.fillStyle = "#E9CE7E"; x.font = `700 34px ${F}`; x.fillText("RUANG ANALIS", 90, 130);
  x.fillStyle = "#F4F1E4"; x.font = `800 190px ${F}`; x.fillText(s.code, 84, 330);
  x.font = `500 38px ${F}`; x.fillStyle = "rgba(244,241,228,.8)"; x.fillText(s.name.slice(0, 40), 90, 395);
  x.font = `700 72px ${F}`; x.fillStyle = "#E9CE7E"; x.fillText(SCR().rp(s.price), 90, 500);
  const m = s._m; const keys = ["pe", "pb", "roe", "dy", "nm", "impliedG"];
  keys.forEach((k, i) => { const cx = 90 + (i % 3) * 320, cy = 620 + Math.floor(i / 3) * 170;
    x.fillStyle = "rgba(244,241,228,.08)"; x.fillRect(cx, cy, 290, 140);
    x.fillStyle = "rgba(244,241,228,.7)"; x.font = `500 26px ${F}`; x.fillText(m[k].name.replace(/ FY\d+| \(.*\)/g, "").slice(0, 22), cx + 20, cy + 44);
    x.fillStyle = "#F4F1E4"; x.font = `750 54px ${F}`; x.fillText(m[k].fmt(m[k].value), cx + 20, cy + 112); });
  const ok = r?.checks?.filter((c) => !c.skip) || [];
  x.fillStyle = "#E9CE7E"; x.font = `700 36px ${F}`; x.fillText(`Lensa ${lens.name}: ${ok.filter((c) => c.ok).length}/${ok.length} syarat`, 90, 1020);
  ok.slice(0, 6).forEach((c, i) => { x.fillStyle = c.ok ? "#95CDB8" : "#E58A85"; x.font = `500 28px ${F}`; x.fillText(`${c.ok ? "✓" : "✗"}  ${c.label}`.slice(0, 52), 90, 1075 + i * 40); });
  x.fillStyle = "rgba(244,241,228,.55)"; x.font = `400 24px ${F}`; x.fillText(`Data Yahoo Finance · ${new Date().toLocaleDateString("id-ID")} · edukasi, bukan rekomendasi`, 90, 1290);
  const a = document.createElement("a"); a.download = `ruang-analis-${s.code}.png`; a.href = c.toDataURL("image/png"); a.click();
  RA.toast("Kartu diunduh.");
}

/* ---------- 9. Pencarian ⌘K ---------- */
let palIndex = null;
async function buildIndex() {
  const items = [];
  $$("#nav a").forEach((a) => items.push({ t: a.textContent.trim(), s: "Halaman", h: a.getAttribute("href") }));
  (window.FORMULAS || []).forEach((f) => items.push({ t: f.n, s: "Rumus", h: "#rumus" }));
  (window.RA_GLOSS_ALL ? window.RA_GLOSS_ALL() : GLOSS).forEach((g) => items.push({ t: g[0], s: "Istilah", h: "#glosarium/" + encodeURIComponent(g[0]) }));
  (window.RA_SCANDALS || []).forEach((x) => items.push({ t: x.n, s: "Skandal", h: "#skandal" }));
  try { const db = await SCR().load(); db.stocks.forEach((s) => items.push({ t: `${s.code} ${s.name}`, s: "Saham", h: `#screener/graham/${s.code}` })); } catch {}
  return items;
}
async function openPalette() {
  let d = $("#palette");
  if (!d) { d = document.createElement("dialog"); d.id = "palette"; d.className = "palette"; d.innerHTML = `<input type="search" id="palQ" placeholder="Cari saham, rumus, istilah, halaman…" aria-label="Cari"><ul id="palL" role="listbox"></ul><p class="small muted">↑ ↓ pilih · Enter buka · Esc tutup</p>`; document.body.appendChild(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); }
  palIndex = palIndex || await buildIndex();
  let sel = 0, res = [];
  const draw = () => { const q = $("#palQ").value.toLowerCase().trim();
    res = (q ? palIndex.filter((i) => i.t.toLowerCase().includes(q)).sort((a, b) => a.t.toLowerCase().indexOf(q) - b.t.toLowerCase().indexOf(q)) : palIndex.filter((i) => i.s === "Halaman")).slice(0, 12);
    sel = Math.min(sel, res.length - 1);
    $("#palL").innerHTML = res.map((r, i) => `<li role="option" aria-selected="${i === sel}"><a href="${r.h}"><span>${esc(r.t)}</span><small>${r.s}</small></a></li>`).join("") || `<li class="muted" style="padding:12px">Tidak ditemukan.</li>`;
    $$("#palL a").forEach((a) => a.addEventListener("click", () => d.close())); };
  d.showModal(); $("#palQ").value = ""; draw(); $("#palQ").focus();
  $("#palQ").oninput = () => { sel = 0; draw(); };
  $("#palQ").onkeydown = (e) => { if (e.key === "ArrowDown") { sel = Math.min(sel + 1, res.length - 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); } else if (e.key === "Enter" && res[sel]) { location.hash = res[sel].h.slice(1); d.close(); } };
}
document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); } else if (e.key === "/" && document.activeElement === document.body) { e.preventDefault(); openPalette(); } });

window.EXTRA_ROUTES = window.EXTRA_ROUTES || [];
const wrap = (f) => (m, ra) => { RA = ra; return f(m); };
window.EXTRA_ROUTES.push(
  { id: "pantau", label: "Pantauan saya", icon: "star", after: "beranda", group: "harian", r: wrap(pantau) },
  { id: "jurnal", label: "Jurnal keputusan", icon: "pen", after: "pantau", group: "harian", r: wrap(jurnal) },
  { id: "bandingkan", label: "Adu saham", icon: "versus", after: "screener", group: "pasar", r: wrap(bandingkan) },
  { id: "peta-sektor", label: "Peta sektor", icon: "grid", after: "bandingkan", group: "pasar", r: wrap(petaSektor) },
  { id: "portofolio", label: "Simulator portofolio", icon: "pie", after: "peta-sektor", group: "pasar", r: wrap(portofolio) },
  { id: "mesin-waktu", label: "Mesin waktu", icon: "clock", after: "portofolio", group: "pasar", r: wrap(mesinWaktu) },
  { id: "glosarium", label: "Glosarium", icon: "abc", after: "rumus", group: "belajar", r: wrap(glosarium) },
);
window.RA_GLOSS = GLOSS;
window.RA_FEATURES = { toggleWatch: (s) => toggleWatch(s), shareCard: (s, l, r) => shareCard(s, l, r), openPalette, setRA: (ra) => { RA = ra; } };
})();
