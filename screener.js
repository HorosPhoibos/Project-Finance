/* Screener multi-lensa: setiap angka bisa diklik untuk melihat asal-usulnya (baris laporan, tahun, aritmetika). */
(() => {
"use strict";
const LABEL = {
  revenue: "Pendapatan", cogs: "Beban pokok pendapatan", grossProfit: "Laba kotor", ebit: "EBIT (laba usaha)", interestExpense: "Beban bunga",
  pretaxIncome: "Laba sebelum pajak", tax: "Beban pajak", netIncome: "Laba bersih atribusi induk", niContinuing: "Laba bersih operasi berlanjut",
  niDiscontinued: "Laba operasi dihentikan (one-off)", eps: "EPS dilaporkan", depreciation: "Depresiasi & amortisasi", ebitda: "EBITDA",
  totalAssets: "Total aset", currentAssets: "Aset lancar", currentLiabilities: "Liabilitas jangka pendek", cash: "Kas & setara kas",
  receivables: "Piutang", inventory: "Persediaan", netPPE: "Aset tetap bersih", totalDebt: "Total utang berbunga", longTermDebt: "Utang jangka panjang",
  totalLiabilities: "Total liabilitas", equity: "Ekuitas induk", retainedEarnings: "Saldo laba", shares: "Jumlah saham beredar",
  cfo: "Arus kas operasi", capex: "Belanja modal (capex)", fcf: "Free cash flow (Yahoo)", dividendsPaid: "Dividen dibayar",
  investingCF: "Arus kas investasi", financingCF: "Arus kas pendanaan", netInterestIncome: "Pendapatan bunga bersih",
};

let DB = null;
const isBank = (s) => /bank/i.test(s.industry || "") || /^Financial/.test(s.sector || "") && /bank|credit/i.test(s.industry || "");
const isFin = (s) => /^Financial/.test(s.sector || "");

// ---------- angka & jejak ----------
function rp(v) {
  if (!Number.isFinite(v)) return "–";
  const a = Math.abs(v), sign = v < 0 ? "−" : "";
  if (a >= 1e12) return `${sign}Rp${(a / 1e12).toLocaleString("id-ID", { maximumFractionDigits: 2 })} T`;
  if (a >= 1e9) return `${sign}Rp${(a / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`;
  if (a >= 1e6) return `${sign}Rp${(a / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  return `${sign}Rp${a.toLocaleString("id-ID", { maximumFractionDigits: 2 })}`;
}
const n2 = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d }) : "–";
const pc = (v, d = 1) => Number.isFinite(v) ? (v * 100).toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d }) + "%" : "–";
const X = (v) => Number.isFinite(v) ? n2(v, 1) + "x" : "–";

function line(s, y, key, note) {
  const v = y?.values?.[key];
  return { label: (LABEL[key] || key) + (note ? ` (${note})` : ""), field: y?.source?.[key] || key, fy: y?.fy, value: v, show: key === "shares" ? (Number.isFinite(v) ? (v / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " miliar lbr" : "–") : rp(v) };
}
const extLine = (label, value, show, field = "quote") => ({ label, field, fy: "kini", value, show });

// Hitung satu metrik dengan jejak lengkap
function metrics(s) {
  const Y = s.years, L = Y.at(-1), P = Y.at(-2), F = Y[0];
  const v = (y, k) => y?.values?.[k];
  const M = {};
  const add = (id, name, value, fmt, formula, lines, arith) => { M[id] = { id, name, value, fmt, formula, lines, arith }; };
  const sh = v(L, "shares") || s.sharesOutstanding;
  const shLine = v(L, "shares") ? line(s, L, "shares") : extLine("Jumlah saham (quote)", sh, (sh / 1e9).toFixed(2) + " miliar lbr");
  const priceLine = extLine("Harga saham terakhir", s.price, rp(s.price));
  const mcap = s.price * sh;
  add("mcap", "Kapitalisasi pasar", mcap, rp, "Harga × jumlah saham", [priceLine, shLine], `${rp(s.price)} × ${shLine.show} = ${rp(mcap)}`);
  const eps = v(L, "netIncome") / sh;
  add("eps", `EPS FY${L.fy}`, eps, rp, "Laba bersih atribusi induk ÷ jumlah saham", [line(s, L, "netIncome"), shLine], `${rp(v(L, "netIncome"))} ÷ ${shLine.show} = ${rp(eps)}/lembar`);
  const bvps = v(L, "equity") / sh;
  add("bvps", "Nilai buku per saham", bvps, rp, "Ekuitas induk ÷ jumlah saham", [line(s, L, "equity"), shLine], `${rp(v(L, "equity"))} ÷ ${shLine.show} = ${rp(bvps)}`);
  add("pe", "PER (P/E)", s.price / eps, X, "Harga ÷ EPS", [priceLine, { label: "EPS (lihat di atas)", field: "dihitung", fy: L.fy, show: rp(eps) }], `${rp(s.price)} ÷ ${rp(eps)} = ${X(s.price / eps)}`);
  const last3 = Y.slice(-3); const avgNI3 = last3.reduce((a, y) => a + v(y, "netIncome"), 0) / last3.length;
  add("pe3", `PER atas laba rata-rata ${last3[0].fy}–${L.fy}`, mcap / avgNI3, X, "Kapitalisasi pasar ÷ rata-rata laba bersih 3 tahun (definisi Graham)", last3.map((y) => line(s, y, "netIncome")), `${rp(mcap)} ÷ ${rp(avgNI3)} = ${X(mcap / avgNI3)}`);
  add("pb", "PBV (P/B)", s.price / bvps, X, "Harga ÷ nilai buku per saham", [priceLine, { label: "BVPS (lihat di atas)", field: "dihitung", fy: L.fy, show: rp(bvps) }], `${rp(s.price)} ÷ ${rp(bvps)} = ${X(s.price / bvps)}`);
  add("pepb", "PER × PBV", (s.price / eps) * (s.price / bvps), (x) => n2(x, 1), "PER × PBV (Graham: ≤ 22,5)", [], `${X(s.price / eps)} × ${X(s.price / bvps)} = ${n2((s.price / eps) * (s.price / bvps), 1)}`);

  // ROE tiap tahun (ekuitas rata-rata)
  const roes = Y.map((y, i) => { const e0 = i ? v(Y[i - 1], "equity") : v(y, "equity"); return v(y, "netIncome") / ((v(y, "equity") + e0) / 2); });
  add("roe", `ROE FY${L.fy}`, roes.at(-1), pc, "Laba bersih ÷ rata-rata ekuitas (awal & akhir tahun)", [line(s, L, "netIncome"), line(s, L, "equity", "akhir"), line(s, P, "equity", "awal")],
    `${rp(v(L, "netIncome"))} ÷ ((${rp(v(L, "equity"))} + ${rp(v(P, "equity"))}) ÷ 2) = ${pc(roes.at(-1))}`);
  add("roeMin", `ROE terendah ${F.fy}–${L.fy}`, Math.min(...roes), pc, "Nilai ROE paling kecil dari semua tahun tersedia", [], Y.map((y, i) => `FY${y.fy}: ${pc(roes[i])}`).join(" · "));
  const nm = v(L, "netIncome") / v(L, "revenue");
  add("nm", "Net margin", nm, pc, "Laba bersih ÷ pendapatan", [line(s, L, "netIncome"), line(s, L, "revenue")], `${rp(v(L, "netIncome"))} ÷ ${rp(v(L, "revenue"))} = ${pc(nm)}`);
  const de = v(L, "totalDebt") / v(L, "equity");
  add("de", "Debt / Equity", de, X, "Total utang berbunga ÷ ekuitas", [line(s, L, "totalDebt"), line(s, L, "equity")], `${rp(v(L, "totalDebt"))} ÷ ${rp(v(L, "equity"))} = ${X(de)}`);
  const cr = v(L, "currentAssets") / v(L, "currentLiabilities");
  add("cr", "Current ratio", cr, X, "Aset lancar ÷ liabilitas jangka pendek", [line(s, L, "currentAssets"), line(s, L, "currentLiabilities")], `${rp(v(L, "currentAssets"))} ÷ ${rp(v(L, "currentLiabilities"))} = ${X(cr)}`);
  const fcfOf = (y) => Number.isFinite(v(y, "cfo")) && Number.isFinite(v(y, "capex")) ? v(y, "cfo") + v(y, "capex") : v(y, "fcf");
  const fcf = fcfOf(L);
  add("fcf", `Free cash flow FY${L.fy}`, fcf, rp, "Arus kas operasi + capex (capex bertanda negatif). Jika emiten menaruh bunga dibayar di arus kas pendanaan, angka ini lebih mendekati FCFF daripada FCFE.", [line(s, L, "cfo"), line(s, L, "capex")],
    Number.isFinite(v(L, "cfo")) ? `${rp(v(L, "cfo"))} + (${rp(v(L, "capex"))}) = ${rp(fcf)}` : `Pakai FCF Yahoo: ${rp(fcf)}`);
  add("fcfYield", "FCF yield", fcf / mcap, pc, "FCF ÷ kapitalisasi pasar", [], `${rp(fcf)} ÷ ${rp(mcap)} = ${pc(fcf / mcap)}`);
  add("fcfAllPos", "FCF positif tiap tahun", Y.every((y) => fcfOf(y) > 0) ? 1 : 0, (x) => x ? "Ya" : "Tidak", "FCF > 0 di semua tahun tersedia", [], Y.map((y) => `FY${y.fy}: ${rp(fcfOf(y))}`).join(" · "));
  add("niAllPos", "Laba positif tiap tahun", Y.every((y) => v(y, "netIncome") > 0) ? 1 : 0, (x) => x ? "Ya" : "Tidak", "Laba bersih > 0 di semua tahun", [], Y.map((y) => `FY${y.fy}: ${rp(v(y, "netIncome"))}`).join(" · "));
  add("divAll", "Dividen tiap tahun", Y.every((y) => v(y, "dividendsPaid") < 0) ? 1 : 0, (x) => x ? "Ya" : "Tidak", "Ada kas keluar untuk dividen di semua tahun", [], Y.map((y) => `FY${y.fy}: ${rp(-(v(y, "dividendsPaid") || 0))}`).join(" · "));
  const g = Math.pow(v(L, "netIncome") / v(F, "netIncome"), 1 / Math.max(1, L.fy - F.fy)) - 1;
  add("epsG", `Pertumbuhan laba/thn ${F.fy}–${L.fy}`, v(F, "netIncome") > 0 && v(L, "netIncome") > 0 ? g : NaN, pc, "CAGR laba bersih = (laba akhir ÷ laba awal)^(1/tahun) − 1", [line(s, F, "netIncome"), line(s, L, "netIncome")], `(${rp(v(L, "netIncome"))} ÷ ${rp(v(F, "netIncome"))})^(1/${L.fy - F.fy}) − 1 = ${pc(g)}`);
  const peg = (s.price / eps) / (g * 100);
  add("peg", "PEG", g > 0 && eps > 0 ? peg : NaN, (x) => n2(x, 2), "PER ÷ (pertumbuhan laba % per tahun)", [], `${X(s.price / eps)} ÷ ${n2(g * 100, 1)} = ${n2(peg, 2)}`);
  const div = -(v(L, "dividendsPaid") || 0);
  add("dy", "Dividend yield (dari laporan)", div / mcap, pc, "Dividen dibayar tahun terakhir ÷ kapitalisasi pasar", [line(s, L, "dividendsPaid")], `${rp(div)} ÷ ${rp(mcap)} = ${pc(div / mcap)}`);
  add("payout", "Payout ratio", div / v(L, "netIncome"), pc, "Dividen dibayar ÷ laba bersih", [], `${rp(div)} ÷ ${rp(v(L, "netIncome"))} = ${pc(div / v(L, "netIncome"))}`);
  add("divCover", "FCF menutup dividen", fcf / div, X, "FCF ÷ dividen dibayar (≥1x artinya dividen didanai kas usaha)", [], `${rp(fcf)} ÷ ${rp(div)} = ${X(fcf / div)}`);
  const ev = mcap + (v(L, "totalDebt") || 0) - (v(L, "cash") || 0);
  add("ev", "Enterprise value", ev, rp, "Kap. pasar + utang − kas", [line(s, L, "totalDebt"), line(s, L, "cash")], `${rp(mcap)} + ${rp(v(L, "totalDebt"))} − ${rp(v(L, "cash"))} = ${rp(ev)}`);
  add("ey", "Earnings yield (EBIT/EV)", v(L, "ebit") / ev, pc, "EBIT ÷ enterprise value", [line(s, L, "ebit")], `${rp(v(L, "ebit"))} ÷ ${rp(ev)} = ${pc(v(L, "ebit") / ev)}`);
  const nwc = Math.max(0, (v(L, "currentAssets") || 0) - (v(L, "currentLiabilities") || 0) - (v(L, "cash") || 0));
  const roc = v(L, "ebit") / (nwc + (v(L, "netPPE") || 0));
  add("roc", "Return on capital (Greenblatt)", roc, pc, "EBIT ÷ (modal kerja bersih tanpa kas + aset tetap bersih). Versi Greenblatt juga mengeluarkan utang bank jangka pendek dari liabilitas lancar — data ini belum memisahkannya, jadi ROC bisa sedikit terlalu tinggi.", [line(s, L, "ebit"), line(s, L, "currentAssets"), line(s, L, "currentLiabilities"), line(s, L, "cash"), line(s, L, "netPPE")],
    `${rp(v(L, "ebit"))} ÷ (${rp(nwc)} + ${rp(v(L, "netPPE"))}) = ${pc(roc)}`);
  const ncav = (v(L, "currentAssets") || NaN) - v(L, "totalLiabilities");
  add("ncavR", "Harga ÷ NCAV per saham", s.price / (ncav / sh), X, "NCAV = aset lancar − total liabilitas. Graham beli bila harga < 2/3 NCAV (< 0,67x)", [line(s, L, "currentAssets"), line(s, L, "totalLiabilities")], `NCAV = ${rp(ncav)} → per saham ${rp(ncav / sh)}; ${rp(s.price)} ÷ ${rp(ncav / sh)} = ${X(s.price / (ncav / sh))}`);
  const gn = Math.sqrt(22.5 * eps * bvps);
  add("graham", "Graham number", gn, rp, "√(22,5 × EPS × BVPS)", [], `√(22,5 × ${rp(eps)} × ${rp(bvps)}) = ${rp(gn)}`);
  add("grahamMos", "Margin of safety vs Graham number", gn / s.price - 1, pc, "Graham number ÷ harga − 1", [], `${rp(gn)} ÷ ${rp(s.price)} − 1 = ${pc(gn / s.price - 1)}`);
  const netCash = (v(L, "cash") || 0) - (v(L, "totalDebt") || 0);
  add("netCash", "Kas bersih ÷ kap. pasar", netCash / mcap, pc, "(Kas − utang berbunga) ÷ kapitalisasi pasar", [line(s, L, "cash"), line(s, L, "totalDebt")], `(${rp(v(L, "cash"))} − ${rp(v(L, "totalDebt"))}) ÷ ${rp(mcap)} = ${pc(netCash / mcap)}`);
  const z = 6.56 * ((v(L, "currentAssets") - v(L, "currentLiabilities")) / v(L, "totalAssets")) + 3.26 * (v(L, "retainedEarnings") / v(L, "totalAssets")) + 6.72 * (v(L, "ebit") / v(L, "totalAssets")) + 1.05 * (v(L, "equity") / v(L, "totalLiabilities"));
  add("z", "Altman Z″-score", isFin(s) ? NaN : z, (x) => n2(x, 2), "Versi Z″ untuk non-manufaktur & pasar berkembang: 6,56·WC/TA + 3,26·RE/TA + 6,72·EBIT/TA + 1,05·Ekuitas/TL (tidak berlaku untuk bank)", [line(s, L, "currentAssets"), line(s, L, "currentLiabilities"), line(s, L, "retainedEarnings"), line(s, L, "ebit"), line(s, L, "totalAssets"), line(s, L, "equity"), line(s, L, "totalLiabilities")], `Z″ = ${n2(z, 2)} (aman > 2,6; abu-abu 1,1–2,6; distress < 1,1)`);
  const avgTA = (v(L, "totalAssets") + v(P, "totalAssets")) / 2;
  const accr = (v(L, "netIncome") - v(L, "cfo")) / avgTA;
  add("accr", "Accrual ratio (Sloan)", accr, pc, "(Laba bersih − arus kas operasi) ÷ rata-rata total aset. Tinggi = laba belum jadi kas", [line(s, L, "netIncome"), line(s, L, "cfo"), line(s, L, "totalAssets", "akhir"), line(s, P, "totalAssets", "awal")], `(${rp(v(L, "netIncome"))} − ${rp(v(L, "cfo"))}) ÷ ${rp(avgTA)} = ${pc(accr)}`);
  add("oneOff", "Porsi laba dari pos one-off", (v(L, "niDiscontinued") || 0) / v(L, "netIncome"), pc, "Laba operasi dihentikan ÷ laba bersih", [line(s, L, "niDiscontinued"), line(s, L, "netIncome")], `${rp(v(L, "niDiscontinued") || 0)} ÷ ${rp(v(L, "netIncome"))} = ${pc((v(L, "niDiscontinued") || 0) / v(L, "netIncome"))}`);
  const pos52 = s.high52 > s.low52 ? (s.price - s.low52) / (s.high52 - s.low52) : NaN;
  add("pos52", "Posisi dalam rentang 52 minggu", pos52, pc, "(Harga − terendah) ÷ (tertinggi − terendah); 0% = di titik terendah", [extLine("Terendah 52 minggu", s.low52, rp(s.low52)), extLine("Tertinggi 52 minggu", s.high52, rp(s.high52)), priceLine], `(${rp(s.price)} − ${rp(s.low52)}) ÷ (${rp(s.high52)} − ${rp(s.low52)}) = ${pc(pos52)}`);
  // Piotroski
  if (P) {
    const roa = (y, py) => v(y, "netIncome") / v(py || y, "totalAssets");
    const tests = [
      ["ROA positif", v(L, "netIncome") > 0], ["Arus kas operasi positif", v(L, "cfo") > 0], ["ROA naik", roa(L, P) > roa(P, Y.at(-3) || P)],
      ["CFO > laba bersih", v(L, "cfo") > v(L, "netIncome")], ["Leverage turun", (v(L, "longTermDebt") || 0) / v(L, "totalAssets") < (v(P, "longTermDebt") || 0) / v(P, "totalAssets")],
      ["Current ratio naik", v(L, "currentAssets") / v(L, "currentLiabilities") > v(P, "currentAssets") / v(P, "currentLiabilities")],
      ["Tidak menerbitkan saham baru", (v(L, "shares") || 0) <= (v(P, "shares") || Infinity)],
      ["Gross margin naik", v(L, "grossProfit") / v(L, "revenue") > v(P, "grossProfit") / v(P, "revenue")],
      ["Asset turnover naik", v(L, "revenue") / v(L, "totalAssets") > v(P, "revenue") / v(P, "totalAssets")],
    ];
    add("fscore", `Piotroski F-score FY${L.fy}`, tests.filter((t) => t[1]).length, (x) => `${x}/9`, "9 uji sederhana: profitabilitas, kas, leverage, likuiditas, efisiensi", [], tests.map(([t, ok]) => `${ok ? "✓" : "✗"} ${t}`).join(" · "));
  }
  // Bank: justified P/BV
  const r = 0.12, gg = 0.05;
  const jpb = (roes.at(-1) - gg) / (r - gg);
  add("jpb", "Justified P/BV ÷ P/BV pasar", jpb / (s.price / bvps), X, "Justified P/BV = (ROE − g) ÷ (r − g), r = 12% (asumsi cost of equity), g = 5%. Memakai ROE tahun terakhir; kurikulum CFA memakai ROE berkelanjutan/ke depan.", [], `(${pc(roes.at(-1))} − 5%) ÷ (12% − 5%) = ${X(jpb)}; dibanding P/BV pasar ${X(s.price / bvps)}`);
  // Reverse DCF: pertumbuhan abadi yang tersirat di harga hari ini
  const cfBase = isFin(s) ? v(L, "netIncome") : fcf, rr = 0.12, roeL = roes.at(-1);
  let gImp;
  if (isFin(s)) { // bank harus menahan laba untuk modal: FCFE = Laba × (1 − g/ROE)
    const val = (g) => cfBase * (1 - g / roeL) * (1 + g) / (rr - g);
    let lo = -0.5, hi = Math.min(rr - 1e-4, roeL - 1e-4);
    for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; val(mid) < mcap ? (lo = mid) : (hi = mid); }
    gImp = (lo + hi) / 2;
  } else gImp = (mcap * rr - cfBase) / (mcap + cfBase);
  add("impliedG", "Pertumbuhan tersirat di harga (reverse DCF)", cfBase > 0 ? gImp : NaN, pc,
    isFin(s) ? "Selesaikan g dari: Kap. pasar = Laba × (1 − g/ROE) × (1+g) ÷ (r − g), r = 12% — bank menahan sebagian laba agar modal (CAR) cukup" : "Selesaikan g dari: Kap. pasar = FCF × (1+g) ÷ (r − g), dengan r = 12%",
    [extLine("Kapitalisasi pasar", mcap, rp(mcap)), { label: isFin(s) ? "Laba bersih" : "Free cash flow", field: "dihitung", fy: L.fy, show: rp(cfBase) }],
    cfBase > 0 ? (isFin(s) ? `Dicari dengan iterasi: g = ${pc(gImp)} per tahun, selamanya (ROE ${pc(roeL)})` : `g = (${rp(mcap)} × 12% − ${rp(cfBase)}) ÷ (${rp(mcap)} + ${rp(cfBase)}) = ${pc(gImp)} per tahun, selamanya`) : "Arus kas negatif — reverse DCF tidak bermakna");
  // Return 1 tahun dari harga mingguan
  if (s.prices?.length > 10) { const p0 = s.prices[0][1], p1 = s.prices.at(-1)[1]; add("ret1y", "Return harga ±1 tahun", p1 / p0 - 1, pc, "Harga terakhir ÷ harga ±52 minggu lalu − 1 (tanpa dividen)", [extLine(`Harga ${s.prices[0][0]}`, p0, rp(p0), "chart"), extLine(`Harga ${s.prices.at(-1)[0]}`, p1, rp(p1), "chart")], `${rp(p1)} ÷ ${rp(p0)} − 1 = ${pc(p1 / p0 - 1)}`); }
  return M;
}

// ---------- lensa ----------
const LENSES = [
  { id: "graham", name: "Graham Defensif", who: "Benjamin Graham, The Intelligent Investor", idea: "Saham besar, keuangan kuat, laba & dividen konsisten, dibeli murah. Untuk investor yang tidak mau ribet.", noFin: false,
    rules: [["mcap", ">=", 10e12, "Ukuran memadai (≥ Rp10 T)"], ["cr", ">=", 2, "Current ratio ≥ 2 (dilewati untuk bank)", "nobank"], ["niAllPos", ">=", 1, "Laba positif tiap tahun"], ["divAll", ">=", 1, "Dividen tiap tahun"], ["epsG", ">", 0, "Laba tumbuh (Graham: +⅓ dalam 10 thn)"], ["pe3", "<=", 15, "PER atas laba rata-rata 3 thn ≤ 15"], ["pepb", "<=", 22.5, "PER × PBV ≤ 22,5"]],
    rank: (m) => m.pepb.value, asc: true, caveat: "Graham meminta 10 tahun laba positif, 20 tahun dividen, dan pertumbuhan laba ±⅓ dalam 10 tahun; data di sini hanya 4 tahun." },
  { id: "netnet", name: "Graham Net-Net", who: "Benjamin Graham, Security Analysis", idea: "Beli perusahaan di bawah nilai likuidasi kasar: aset lancar dikurangi SEMUA utang.", noFin: true,
    rules: [["ncavR", "<", 0.67, "Harga < 2/3 NCAV per saham"], ["ncavR", ">", 0, "NCAV positif"]], rank: (m) => m.ncavR.value, asc: true, caveat: "Hampir selalu kosong di saham besar. Kosong juga informasi: pasar tidak sedang obral." },
  { id: "buffett", name: "Kualitas ala Buffett", who: "Interpretasi umum dari surat tahunan Warren Buffett", idea: "Bisnis hebat (ROE tinggi konsisten, utang rendah, menghasilkan kas) pada harga wajar.", noFin: false,
    rules: [["roeMin", ">=", 0.15, "ROE ≥ 15% setiap tahun"], ["de", "<=", 0.5, "Debt/Equity ≤ 0,5 (dilewati untuk bank)", "nobank"], ["nm", ">=", 0.1, "Net margin ≥ 10%"], ["fcfAllPos", ">=", 1, "FCF positif tiap tahun", "nobank"]],
    rank: (m) => m.fcfYield.value, asc: false, caveat: "Buffett tidak memakai rumus baku; ini kerangka populer, bukan metodenya yang resmi." },
  { id: "magic", name: "Magic Formula", who: "Joel Greenblatt, The Little Book That Beats the Market", idea: "Urutkan saham dari yang paling murah (EBIT/EV) dan paling efisien memakai modal (ROC); ambil gabungan terbaik.", noFin: true,
    rules: [["ey", ">", 0, "Earnings yield positif"], ["roc", ">", 0, "ROC positif"]], rankCombined: ["ey", "roc"], caveat: "Greenblatt mengecualikan bank & utilitas; ditahan 1 tahun lalu diganti." },
  { id: "piotroski", name: "Piotroski F-Score", who: "Joseph Piotroski (2000), Stanford/Chicago", idea: "Di antara saham murah (PBV rendah), pilih yang fundamentalnya sedang membaik.", noFin: true,
    rules: [["fscore", ">=", 7, "F-score ≥ 7"], ["pb", "<=", 2.5, "PBV ≤ 2,5 (sisi 'murah')"]], rank: (m) => m.fscore.value, asc: false, caveat: "Riset asli memakai saham book-to-market tertinggi (20% teratas)." },
  { id: "lynch", name: "GARP ala Lynch", who: "Peter Lynch, One Up on Wall Street", idea: "Growth at a reasonable price: tumbuh cepat tapi PER tidak melebihi pertumbuhannya.", noFin: false,
    rules: [["peg", "<", 1, "PEG < 1"], ["epsG", ">=", 0.1, "Laba tumbuh ≥ 10%/thn"], ["epsG", "<=", 0.5, "Pertumbuhan ≤ 50%/thn (hindari lonjakan sekali)"], ["de", "<=", 0.8, "Debt/Equity ≤ 0,8", "nobank"]],
    rank: (m) => m.peg.value, asc: true, caveat: "Pertumbuhan dihitung dari laba 4 tahun; satu tahun luar biasa bisa menipu PEG." },
  { id: "dividend", name: "Dividen Berkelanjutan", who: "Gaya income investor", idea: "Yield tinggi yang benar-benar dibiayai kas usaha, bukan utang.", noFin: false,
    rules: [["dy", ">=", 0.04, "Dividend yield ≥ 4%"], ["payout", "<=", 0.9, "Payout ≤ 90%"], ["divAll", ">=", 1, "Dividen tiap tahun"], ["divCover", ">=", 1, "FCF ≥ dividen", "nobank"]],
    rank: (m) => m.dy.value, asc: false, caveat: "Yield dihitung dari dividen kas di laporan tahunan terakhir, bukan pengumuman terbaru." },
  { id: "cashrich", name: "Kas Melimpah", who: "Gaya deep value / special situations", idea: "Perusahaan yang kas bersihnya besar dibanding harga sahamnya — bantalan saat krisis, peluang buyback/dividen spesial.", noFin: true,
    rules: [["netCash", ">=", 0.15, "Kas bersih ≥ 15% kap. pasar"], ["niAllPos", ">=", 1, "Laba positif tiap tahun"]], rank: (m) => m.netCash.value, asc: false, caveat: "Kas bisa 'terkunci' (di anak usaha, untuk capex). Baca catatan laporan." },
  { id: "bank", name: "Bank Murah Berkualitas", who: "Kerangka residual income (CFA Level II)", idea: "Bank dengan ROE tinggi yang PBV-nya di bawah nilai wajar menurut rumus justified P/BV.", onlyBank: true,
    rules: [["roe", ">=", 0.13, "ROE ≥ 13%"], ["jpb", ">=", 1, "Justified P/BV ≥ P/BV pasar"]], rank: (m) => m.jpb.value, asc: false, caveat: "Asumsi cost of equity 12% & g 5% — ubah asumsi, hasil berubah. Cek juga NPL & CASA." },
  { id: "contra", name: "Kontrarian Berkualitas", who: "Gaya Templeton / Marks: beli saat pesimisme", idea: "Perusahaan menguntungkan yang harganya sedang dekat titik terendah setahun.", noFin: false,
    rules: [["pos52", "<=", 0.3, "Harga di 30% bawah rentang 52 minggu"], ["roe", ">=", 0.12, "ROE ≥ 12%"], ["niAllPos", ">=", 1, "Laba positif tiap tahun"]], rank: (m) => m.pos52.value, asc: true, caveat: "Harga murah bisa murah karena alasan. Cari tahu KENAPA turun sebelum membeli." },
  { id: "fortress", name: "Benteng (tidur nyenyak)", who: "Gaya defensif / capital preservation", idea: "Neraca super kuat: Z-score aman, kas bersih, likuid.", noFin: true,
    rules: [["z", ">=", 2.6, "Altman Z″ ≥ 2,6 (zona aman)"], ["netCash", ">", 0, "Kas > utang"], ["cr", ">=", 1.5, "Current ratio ≥ 1,5"]], rank: (m) => m.z.value, asc: false, caveat: "Memakai Altman Z″ (1995) untuk non-manufaktur & pasar berkembang, bukan Z asli 1968." },
  { id: "red", name: "Lampu Merah (hindari / teliti)", who: "Forensic accounting", idea: "Bukan daftar beli. Saham dengan tanda bahaya: laba tidak jadi kas, neraca rapuh, atau laba dari pos sekali jadi.", noFin: false, any: true,
    rules: [["accr", ">=", 0.1, "Accrual ratio ≥ 10%"], ["z", "<", 1.1, "Altman Z″ < 1,1 (distress)"], ["de", ">=", 2, "Debt/Equity ≥ 2", "nobank"], ["oneOff", ">=", 0.25, "≥ 25% laba dari operasi dihentikan"]],
    rank: (m) => -(m._hits || 0), asc: true, caveat: "Tanda bahaya ≠ penipuan. Ini daftar 'baca laporannya lebih teliti'." },
];

const OPS = { ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, "<": (a, b) => a < b };
function evaluate(lens) {
  const rows = [];
  for (const s of DB.stocks) {
    if (lens.onlyBank && !isBank(s)) continue;
    if (lens.noFin && isFin(s)) continue;
    const m = s._m;
    const checks = lens.rules.map(([id, op, th, label, flag]) => {
      if (flag === "nobank" && isFin(s)) return { id, label, skip: true };
      const val = m[id]?.value;
      return { id, label, val, ok: Number.isFinite(val) && OPS[op](val, th), na: !Number.isFinite(val) };
    });
    const real = checks.filter((c) => !c.skip);
    const passed = real.filter((c) => c.ok).length;
    const pass = lens.any ? passed > 0 : passed === real.length;
    rows.push({ s, checks, passed, total: real.length, pass });
  }
  let list = rows.filter((r) => r.pass);
  if (lens.rankCombined) {
    const [a, b] = lens.rankCombined;
    const ra = [...list].sort((x, y) => y.s._m[a].value - x.s._m[a].value).map((r) => r.s.code);
    const rb = [...list].sort((x, y) => y.s._m[b].value - x.s._m[b].value).map((r) => r.s.code);
    list.forEach((r) => { r.score = ra.indexOf(r.s.code) + rb.indexOf(r.s.code); });
    list.sort((x, y) => x.score - y.score);
  } else {
    if (lens.any) list.forEach((r) => { r.s._m._hits = r.passed; });
    list.sort((x, y) => { const a = lens.rank(x.s._m), b = lens.rank(y.s._m); return (lens.asc ? a - b : b - a) || 0; });
  }
  const near = rows.filter((r) => !r.pass).sort((a, b) => b.passed / b.total - a.passed / a.total).slice(0, 3);
  return { list, near, universe: rows.length };
}

// ---------- tampilan ----------
let RA;
let pending = null;
function load() {
  if (DB) return Promise.resolve(DB);
  return pending ??= fetch("data/stocks.json").then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((d) => { d.stocks.forEach((s) => { s._m = metrics(s); }); return (DB = d); }).finally(() => { pending = null; });
}

function render(main, ra) {
  RA = ra;
  const [, lensId, code] = location.hash.slice(1).split("/");
  main.innerHTML = `<header class="page-head"><h1>Screener saham</h1><p>Dua belas lensa investor terkenal diterapkan ke saham-saham likuid IDX. Klik angka mana pun untuk melihat dari baris laporan mana ia dihitung.</p></header><div id="scr"><div class="empty">Memuat data…</div></div>`;
  load().then(() => draw(lensId || "graham", code)).catch((e) => { $("#scr").innerHTML = `<div class="empty">Data saham belum bisa dimuat. <button class="btn sm" type="button" id="scrRetry">Coba lagi</button><details class="small" style="margin-top:8px"><summary>Detail teknis</summary>${RA.esc(e.message)} — jalankan tools/screener → npm run update</details></div>`; $("#scrRetry")?.addEventListener("click", () => render(main, ra)); });
}
const $ = (s, el = document) => el.querySelector(s);

function draw(lensId, code) {
  const lens = LENSES.find((l) => l.id === lensId) || LENSES[0];
  const { list, near, universe } = evaluate(lens);
  const top = list.slice(0, 5);
  const esc = RA.esc;
  const when = new Date(DB.generatedAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  $("#scr").innerHTML = `
  <nav class="lens-rail" aria-label="Pilih lensa">${LENSES.map((l) => `<a href="#screener/${l.id}" class="lens-chip${l.id === lens.id ? " on" : ""}${l.id === "red" ? " danger" : ""}"${l.id === lens.id ? ' aria-current="page"' : ""}>${esc(l.name)}</a>`).join("")}</nav>
  <section class="lens-head">
    <div><h2>${esc(lens.name)}</h2><p class="muted small">${esc(lens.who)}</p><p class="read" style="margin-top:8px;max-width:62ch">${esc(lens.idea)}</p></div>
    <ul class="rules">${lens.rules.map((r) => `<li>${esc(r[3])}</li>`).join("")}</ul>
  </section>
  <p class="small muted" style="margin:10px 0 16px">${list.length} dari ${universe} saham lolos · data ${esc(DB.source)}, diperbarui ${when}. ${esc(lens.caveat)}</p>
  ${top.length ? `<ol class="podium">${top.map((r, i) => card(r, i, lens)).join("")}</ol>` : `<div class="empty">Tidak ada saham yang lolos semua syarat hari ini.${near.length ? ` Paling mendekati: ${near.map((r) => `<a href="#screener/${lens.id}/${r.s.code}">${r.s.code}</a> (${r.passed}/${r.total})`).join(", ")}.` : ""}</div>`}
  ${list.length > 5 ? `<details class="more"><summary>Lihat ${list.length - 5} lainnya yang juga lolos</summary><div class="chips">${list.slice(5).map((r) => `<a class="chip" href="#screener/${lens.id}/${r.s.code}">${r.s.code}</a>`).join(" ")}</div></details>` : ""}
  <p class="disclaimer">Untuk belajar, bukan rekomendasi beli/jual. Data Yahoo Finance tidak resmi dan bisa keliru; laporan dalam USD dikonversi dengan kurs hari ini. Selalu cocokkan dengan laporan keuangan asli di IDX sebelum mengambil keputusan.</p>`;
  if (code) { const s = DB.stocks.find((x) => x.code === code); if (s) detail(s, lens); }
}

function card(r, i, lens) {
  const s = r.s, m = s._m, esc = RA.esc;
  const key = ["pe", "pb", "roe", "dy"];
  return `<li class="pick" style="--i:${i}"><a href="#screener/${lens.id}/${s.code}" class="pick-link">
    <span class="rank">${i + 1}</span>
    <span class="pick-main"><b class="ticker-code">${s.code}</b><span class="small muted">${esc(s.name)}</span><span class="small muted">${esc(s.industry || "")}</span></span>
    <span class="pick-price"><b>${rp(s.price)}</b>${Number.isFinite(m.pos52.value) ? `<span class="range52" title="Posisi dalam rentang 52 minggu"><i style="left:${Math.max(0, Math.min(100, m.pos52.value * 100))}%"></i></span>` : ""}</span>
    <span class="pick-stats">${key.map((k) => `<span><small>${({ dy: "Div. yield" })[k] || m[k].name.replace(/ FY\d+| \(.*\)/g, "")}</small><b>${m[k].fmt(m[k].value)}</b></span>`).join("")}</span>
    <span class="checks" aria-label="${r.checks.filter((c) => !c.skip && c.ok).length} dari ${r.checks.filter((c) => !c.skip).length} syarat lolos">${r.checks.filter((c) => !c.skip).map((c) => `<i class="${c.ok ? "ok" : "no"}" title="${esc(c.label)}"></i>`).join("")}<small>${r.checks.filter((c) => !c.skip && c.ok).length}/${r.checks.filter((c) => !c.skip).length}</small></span>
  </a></li>`;
}

function receipt(m) {
  const esc = RA.esc;
  return `<div class="receipt"><div class="r-head"><b>${esc(m.name)}</b><span>${m.fmt(m.value)}</span></div>
    <p class="r-formula">${esc(m.formula)}</p>
    ${m.lines.length ? `<table>${m.lines.map((l) => `<tr><th>${esc(l.label)}<small>${esc(l.field)}${l.fy ? " · FY" + l.fy : ""}</small></th><td>${esc(l.show)}</td></tr>`).join("")}</table>` : ""}
    <p class="r-arith">${esc(m.arith)}</p>${window.RA_WHY?.[m.id] ? `<p class="r-why"><b>Kenapa penting:</b> ${esc(window.RA_WHY[m.id].trap)} <a href="#kenapa-penting">Selengkapnya</a></p>` : ""}</div>`;
}

function detail(s, lens) {
  const esc = RA.esc, m = s._m, L = s.years.at(-1);
  const r = evaluate(lens).list.find((x) => x.s.code === s.code) || { checks: lens.rules.map(([id, op, th, label]) => ({ id, label, ok: OPS[op](m[id]?.value, th) })) };
  const used = [...new Set([...lens.rules.map((x) => x[0]), "eps", "bvps", "roe", "pe", "pb", "fcf", "impliedG"])].filter((k) => m[k]);
  const rowsKeys = Object.keys(LABEL).filter((k) => s.years.some((y) => Number.isFinite(y.values[k])));
  RA.openSheet(`<div class="dossier">
    <div class="sec-head"><div><h2>${s.code} <span class="muted" style="font-weight:500">${esc(s.name)}</span></h2><p class="small muted">${esc(s.sector || "")} · ${esc(s.industry || "")}${s.fxApplied > 1 ? ` · laporan asli USD, dikonversi Rp${n2(s.fxApplied, 0)}/USD` : ""}</p></div>
    <div class="btn-row"><button class="btn sm" type="button" id="watchBtn">${(RA.S.watch || []).some((w) => w.code === s.code) ? "★ Dipantau" : "☆ Pantau"}</button><button class="btn ghost sm" type="button" id="cardBtn">Unduh kartu</button><a class="btn ghost sm" href="#bandingkan/${s.code}">Bandingkan</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://stockbit.com/symbol/${s.code}">Stockbit</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://finance.yahoo.com/quote/${s.code}.JK/financials">Yahoo</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan">Laporan IDX</a></div></div>
    ${s.prices?.length ? `<div class="chart" id="pxChart"></div>` : ""}
    <h3>Lolos lensa ${esc(lens.name)}?</h3>
    <ul class="flags">${r.checks.map((c) => `<li class="${c.skip ? "" : c.ok ? "ok" : "bad"}">${c.skip ? "–" : c.ok ? "✓" : "✗"} ${esc(c.label.replace(/ \(dilewati untuk bank\)/, ""))}${c.skip ? " — tidak berlaku untuk lembaga keuangan" : ` → <b>${m[c.id] ? m[c.id].fmt(m[c.id].value) : "–"}</b>`}</li>`).join("")}</ul>
    <h3>Dari mana angkanya?</h3><p class="small muted">Setiap kartu menunjukkan rumus, baris laporan (nama field Yahoo, tahun buku), lalu aritmetikanya.</p>
    <div class="receipts">${used.map((k) => receipt(m[k])).join("")}</div>
    <details><summary><b>Semua metrik (${Object.keys(m).length})</b></summary><div class="receipts">${Object.keys(m).filter((k) => !used.includes(k) && !k.startsWith("_")).map((k) => receipt(m[k])).join("")}</div></details>
    <h3>Laporan keuangan ringkas</h3>
    <div class="table-wrap"><table class="fin"><thead><tr><th></th>${s.years.map((y) => `<th style="text-align:right">FY${y.fy}</th>`).join("")}</tr></thead><tbody>
    ${rowsKeys.map((k) => `<tr><th title="${esc(L.source[k] || "")}">${esc(LABEL[k])}</th>${s.years.map((y) => `<td>${k === "shares" ? n2(y.values[k] / 1e9, 2) + " M lbr" : rp(y.values[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  </div>`, true);
  if (s.prices?.length) { if (window.LightweightCharts) drawChart($("#pxChart"), s); else $("#pxChart").innerHTML = `<p class="muted small">Grafik tidak tersedia saat ini.</p>`; }
  $("#watchBtn")?.addEventListener("click", (e) => { const on = window.RA_FEATURES?.toggleWatch(s); e.target.textContent = on ? "★ Dipantau" : "☆ Pantau"; });
  $("#cardBtn")?.addEventListener("click", () => window.RA_FEATURES?.shareCard(s, lens, r));
}

function drawChart(el, s) {
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const css = getComputedStyle(document.documentElement);
  const chart = LightweightCharts.createChart(el, { height: 220, layout: { attributionLogo: false, background: { color: "transparent" }, textColor: css.getPropertyValue("--muted").trim(), fontFamily: "Bricolage Grotesque" }, grid: { vertLines: { visible: false }, horzLines: { color: css.getPropertyValue("--line").trim() } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false }, handleScroll: false, handleScale: false });
  const series = chart.addSeries ? chart.addSeries(LightweightCharts.AreaSeries, { lineColor: css.getPropertyValue("--green-2").trim(), topColor: dark ? "rgba(120,188,164,.35)" : "rgba(46,116,97,.25)", bottomColor: "rgba(0,0,0,0)", lineWidth: 2 }) : chart.addAreaSeries({ lineColor: "#2E7461" });
  series.setData(s.prices.map(([t, c]) => ({ time: t, value: c })));
  const gn = s._m.graham.value;
  if (Number.isFinite(gn)) series.createPriceLine({ price: gn, color: css.getPropertyValue("--gold").trim(), lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "Graham number" });
  chart.timeScale().fitContent();
  const ro = new ResizeObserver(() => chart.applyOptions({ width: el.clientWidth })); ro.observe(el);
  document.getElementById("sheet").addEventListener("close", () => { ro.disconnect(); chart.remove(); }, { once: true });
}

window.EXTRA_ROUTES = window.EXTRA_ROUTES || [];
window.EXTRA_ROUTES.push({ id: "screener", label: "Screener saham", icon: "screen", after: "beranda", r: render });
window.RA_SCREENER = { load, metrics, LENSES, evaluate, rp, pc, n2, isFin, get DB() { return DB; } };
})();
