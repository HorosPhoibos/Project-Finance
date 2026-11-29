/* Halaman tambahan: Kelas Nol, Skandal & aksi korporasi, Wawasan, Buku, dan cuaca di beranda. */
(() => {
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rb = (v) => (v < 0 ? "−" : "") + "Rp" + Math.abs(Math.round(v)).toLocaleString("id-ID");
const rbk = (v) => { if (!v) return "Rp0"; const a = Math.abs(v); const s = v < 0 ? "−" : ""; return a >= 1e6 ? `${s}Rp${(a / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : `${s}Rp${Math.round(a / 1000).toLocaleString("id-ID")} rb`; };
let RA;

/* =====================================================================
   KELAS NOL — belajar analisis lewat satu gerobak nasi goreng
   ===================================================================== */
const CART_SVG = `<svg class="cart-svg" viewBox="0 0 320 200" aria-hidden="true">
  <g class="steam"><path d="M137 52c-6-10 6-14 0-24"/><path d="M155 50c-6-10 6-14 0-24"/><path d="M173 52c-6-10 6-14 0-24"/></g>
  <ellipse cx="155" cy="70" rx="34" ry="8" class="wok"/><path d="M121 70c4 14 64 14 68 0" class="wok"/>
  <rect x="60" y="78" width="190" height="70" rx="8" class="body"/>
  <rect x="72" y="90" width="80" height="44" rx="4" class="glass"/>
  <text x="205" y="116" text-anchor="middle" class="sign">NASGOR</text><text x="205" y="134" text-anchor="middle" class="sign small">PAK JOKO</text>
  <path d="M250 96h40" class="handle"/><circle cx="96" cy="164" r="16" class="wheel"/><circle cx="214" cy="164" r="16" class="wheel"/>
  <circle cx="96" cy="164" r="4" class="hub"/><circle cx="214" cy="164" r="4" class="hub"/>
</svg>`;

const CHAPTERS = [
  { id: "porsi", t: "Satu piring", term: "Gross margin", cfa: "FSA — income statement" },
  { id: "bulan", t: "Satu bulan jualan", term: "Laba bersih", cfa: "FSA — income statement" },
  { id: "neraca", t: "Apa yang dimiliki gerobak", term: "Neraca: aset = utang + modal", cfa: "FSA — balance sheet" },
  { id: "kas", t: "Untung tapi uangnya mana?", term: "Laba ≠ kas (piutang, arus kas)", cfa: "FSA — cash flow" },
  { id: "saham", t: "Patungan gerobak = saham", term: "EPS, PER, dividen", cfa: "Equity" },
  { id: "roe", t: "Modal siapa yang bekerja lebih keras?", term: "ROE & leverage", cfa: "FSA / Corporate Issuers" },
  { id: "nilai", t: "Gerobak ini pantas dihargai berapa?", term: "Valuasi DCF", cfa: "Equity / Corporate Issuers" },
];

function kelasNol(main) {
  const st = RA.S.kelas = RA.S.kelas && RA.S.kelas.v === 2 ? RA.S.kelas : { v: 2, done: (RA.S.kelas || {}).done || {}, price: 15000, cost: 8000, perDay: 60, debt: 0, pe: 4 };
  main.innerHTML = `
  <section class="nol-hero">
    <div class="nol-copy">
      <p class="kicker">Kelas Nol · untuk yang benar-benar mulai dari nol</p>
      <h1>Semua laporan keuangan di dunia bisa dipahami dari satu gerobak nasi goreng.</h1>
      <p class="read">Kenalkan Pak Joko. Jualan di depan kampus. Tujuh bab di bawah memakai usahanya untuk menjelaskan istilah yang dipakai analis di sekuritas — dari laba kotor sampai valuasi. Geser angkanya, lihat apa yang berubah.</p>
      <div class="nol-progress">${CHAPTERS.map((c, i) => `<a href="#bab-${c.id}" class="${st.done[c.id] ? "done" : ""}" title="${c.t}">${i + 1}</a>`).join("")}</div>
    </div>
    <div class="nol-art">${CART_SVG}</div>
  </section>
  ${CHAPTERS.map((c, i) => `<section class="bab" id="bab-${c.id}"><div class="bab-n">${i + 1}</div><div class="bab-body"><header><h2>${c.t}</h2><p class="small"><span class="chip green">${c.term}</span> <span class="chip">CFA: ${c.cfa}</span></p></header><div class="bab-content" data-bab="${c.id}"></div>
  <label class="bab-done"><input type="checkbox" data-done="${c.id}"${st.done[c.id] ? " checked" : ""}> Saya paham bab ini</label></div></section>`).join("")}
  <section class="panel" style="margin-top:40px"><h2>Selanjutnya</h2><p class="read" style="margin:8px 0 14px">Kamu baru saja mempelajari inti Financial Statement Analysis, Equity, dan Corporate Issuers. Coba lihat angka yang sama di perusahaan sungguhan:</p>
  <div class="btn-row"><a class="btn" href="#screener">Buka screener saham</a><a class="btn ghost" href="#kasus/spn">Studi kasus pertama</a><a class="btn ghost" href="#rumus">Lembar rumus</a></div></section>`;
  const C = (id) => $(`[data-bab="${id}"]`, main);

  // Bab 1
  C("porsi").innerHTML = `<p class="read">Pak Joko menjual satu piring nasi goreng. Bahan untuk satu piring: nasi, telur, minyak, bumbu, gas. Uang yang tersisa setelah bahan dibayar disebut <b>laba kotor</b>.</p>
  <div class="lab"><div class="sliders">
    <label class="field">Harga jual per piring <output id="o-price"></output><input type="range" id="price" min="10000" max="30000" step="500" value="${st.price}"></label>
    <label class="field">Biaya bahan per piring <output id="o-cost"></output><input type="range" id="cost" min="5000" max="20000" step="500" value="${st.cost}"></label>
  </div><div class="plate-bar" id="plate"></div></div>
  <p class="explain-line" id="plateTxt"></p>
  <details class="pro"><summary>Versi analis</summary><p>Di laporan laba rugi: <b>Pendapatan − Beban pokok penjualan (HPP/COGS) = Laba kotor</b>. Gross margin = laba kotor ÷ pendapatan. Indofood CBP, Unilever Indonesia, Mayora — semuanya punya baris ini — bedanya mereka menjual miliaran "piring".</p></details>`;
  // Bab 2
  C("bulan").innerHTML = `<p class="read">Sebulan Pak Joko buka 26 hari. Selain bahan, ada biaya yang tetap dibayar walau sepi: sewa lapak, gaji asisten, gas & listrik, dan gerobak yang pelan-pelan aus. Gerobak Rp6 juta dipakai 5 tahun berarti "memakan" Rp100 ribu per bulan — itu <b>depresiasi</b>. Satu lagi yang sering dilupakan: <b>gaji Pak Joko sendiri</b>. Kalau dia bekerja di tempat lain, dia dibayar ±Rp4 juta. Analis selalu memasukkannya, supaya "laba" tidak tercampur upah kerja pemilik.</p>
  <div class="lab"><div class="sliders"><label class="field">Piring terjual per hari <output id="o-perDay"></output><input type="range" id="perDay" min="10" max="120" step="5" value="${st.perDay}"></label></div>
  <div class="waterfall" id="wf"></div></div><p class="explain-line" id="wfTxt"></p>
  <details class="pro"><summary>Versi analis</summary><p>Urutannya persis laporan laba rugi emiten: Pendapatan → HPP → <b>laba kotor</b> → beban usaha (sewa, gaji, depresiasi) → <b>EBIT</b> → bunga → pajak → <b>laba bersih</b>. Biaya tetap membuat laba melonjak saat ramai dan anjlok saat sepi: itu <b>operating leverage</b>.</p></details>`;
  // Bab 3
  C("neraca").innerHTML = `<p class="read">Bayangkan kamu memotret semua milik usaha Pak Joko pada satu hari: gerobak, kompor, stok beras, uang di laci, saldo GoFood yang belum cair. Lalu tanya: semua itu dibiayai uang siapa? Geser pinjaman koperasi: asetnya tetap sama, tapi makin besar pinjaman, makin kecil uang Pak Joko sendiri yang tertanam.</p>
  <div class="lab"><div class="sliders"><label class="field">Pinjaman koperasi <output id="o-debt"></output><input type="range" id="debt" min="0" max="14000000" step="500000" value="${st.debt}"></label></div>
  <div class="scale" id="scale"></div></div>
  <details class="pro"><summary>Versi analis</summary><p><b>Aset = Liabilitas + Ekuitas</b>, selalu. Ekuitas adalah sisa milik pemilik setelah semua utang dibayar. Di bank, "utang" terbesar justru tabungan nasabah (DPK) — itulah kenapa rasio utang bank tidak bisa dibandingkan dengan pabrik.</p></details>`;
  // Bab 4
  C("kas").innerHTML = `<p class="read">Separuh penjualan Pak Joko lewat GoFood, dan uangnya baru masuk beberapa hari kemudian. Di akhir bulan pembukuan mencatat <i>untung</i>, tapi laci kosong karena uangnya masih "nyangkut" dan stok beras baru saja dibeli banyak.</p>
  <div class="timeline">${[["Senin", "Jual 60 piring, 30 via GoFood", "Laba tercatat hari ini"], ["Selasa", "Beli 2 karung beras untuk stok", "Kas keluar, bukan biaya hari ini"], ["Kamis", "Saldo GoFood Senin cair", "Kas masuk, bukan pendapatan baru"]].map(([d, a, b]) => `<div class="tl-item"><b>${d}</b><span>${a}</span><small>${b}</small></div>`).join("")}</div>
  <details class="pro"><summary>Versi analis</summary><p>Saldo GoFood = <b>piutang usaha</b>. Stok beras = <b>persediaan</b>. Laporan arus kas mulai dari laba bersih lalu mengoreksi perubahan piutang & persediaan → <b>arus kas operasi (CFO)</b>. Kalau laba naik terus tapi CFO tidak ikut naik, itu tanda bahaya klasik (lihat kasus AISA & Enron di halaman Skandal).</p></details>`;
  // Bab 5
  C("saham").innerHTML = `<p class="read">Pak Joko ingin buka cabang kedua dan mengajak teman patungan. Usahanya dipecah jadi 100 lembar kepemilikan. Kamu membeli 10 lembar. Selamat, kamu pemegang saham.</p>
  <div class="lab"><div class="sliders"><label class="field">Kamu bayar berapa kali laba? (PER) <output id="o-pe"></output><input type="range" id="pe" min="1" max="20" step="0.5" value="${st.pe}"></label></div><div class="kv" id="sahamKV"></div></div><p class="explain-line" id="sahamTxt"></p>
  <details class="pro"><summary>Versi analis</summary><p><b>EPS</b> = laba bersih ÷ jumlah lembar. <b>PER</b> = harga per lembar ÷ EPS — kira-kira "berapa tahun laba untuk balik modal" kalau laba tidak tumbuh. Saham BBCA dengan PER 20x artinya pasar rela membayar 20 tahun laba hari ini karena yakin labanya terus tumbuh.</p></details>`;
  // Bab 6
  C("roe").innerHTML = `<p class="read">Dua penjual nasi goreng sama-sama untung Rp3 juta sebulan. Pak Joko memakai modal Rp10 juta, Bu Sari memakai Rp30 juta. Siapa yang lebih pintar memakai uang?</p>
  <div class="duel"><div><b>Pak Joko</b><span class="big">360%</span><small>Rp36 jt laba setahun ÷ Rp10 jt modal</small></div><div><b>Bu Sari</b><span class="big">120%</span><small>Rp36 jt laba setahun ÷ Rp30 jt modal</small></div></div>
  <p class="read" style="margin-top:12px">Ukuran ini disebut <b>ROE</b>. Usaha kecil memang sering ROE-nya ratusan persen karena modalnya kecil — itulah kenapa analis membandingkan ROE antar-perusahaan sejenis, bukan dengan bank atau pabrik. Pak Joko lebih efisien. Tapi hati-hati: ROE bisa terlihat tinggi karena modalnya diganti utang. Coba naikkan pinjaman di Bab 3 lalu lihat ROE di sini berubah.</p>
  <div class="kv" id="roeKV"></div>
  <details class="pro"><summary>Versi analis</summary><p>DuPont memecah ROE = margin × perputaran aset × leverage. Unilever Indonesia punya ROE sangat tinggi salah satunya karena ekuitasnya kecil setelah bertahun-tahun membagikan hampir semua laba sebagai dividen — buka UNVR di screener untuk melihat angkanya.</p></details>`;
  // Bab 7
  C("nilai").innerHTML = `<p class="read">Pak Joko mau pensiun dan menjual gerobaknya. Berapa harga yang masuk akal? Jawaban analis: <b>jumlah semua uang yang akan dihasilkan gerobak di masa depan, dihitung ke nilai hari ini</b>. Uang Rp1 juta tahun depan lebih kecil nilainya daripada Rp1 juta hari ini, karena hari ini kamu bisa mendepositokannya.</p>
  <div class="lab"><div class="sliders">
    <label class="field">Laba kas per tahun <output id="o-cf"></output><input type="range" id="cf" min="6000000" max="60000000" step="1000000" value="24000000"></label>
    <label class="field">Bertahan berapa tahun <output id="o-yrs"></output><input type="range" id="yrs" min="1" max="15" value="5"></label>
    <label class="field">Return yang kamu minta (%) <output id="o-r"></output><input type="range" id="r" min="4" max="30" value="15"></label>
  </div><div class="dcf-bars" id="dcf"></div></div><p class="explain-line" id="dcfTxt"></p>
  <details class="pro"><summary>Versi analis</summary><p>Ini adalah <b>discounted cash flow</b>. Return yang diminta = <b>cost of capital</b> (WACC). Makin berisiko usahanya, makin tinggi return yang diminta, makin rendah harga wajarnya. Kalkulator DCF lengkap ada di <a href="#alat/dcf">Kalkulator analis</a>.</p></details>`;

  const days = 26, rent = 1000000, wage = 2000000, util = 600000, dep = 100000, owner = 4000000, taxRate = 0.005;
  const upd = () => {
    const price = +$("#price").value, cost = +$("#cost").value, perDay = +$("#perDay").value, debt = +$("#debt").value;
    Object.assign(st, { price, cost, perDay, debt });
    $("#o-price").textContent = rb(price); $("#o-cost").textContent = rb(cost); $("#o-perDay").textContent = perDay + " piring"; $("#o-debt").textContent = rb(debt);
    const gm = (price - cost) / price;
    $("#plate").innerHTML = `<div class="pb-cost" style="flex:${cost}"><span>Bahan ${rb(cost)}</span></div><div class="pb-gp ${price - cost < 0 ? "neg" : ""}" style="flex:${Math.max(price - cost, 0.001)}"><span>Laba kotor ${rb(price - cost)}</span></div>`;
    $("#plateTxt").innerHTML = price > cost ? `Dari setiap Rp100 yang dibayar pembeli, <b>Rp${Math.round(gm * 100)}</b> tersisa setelah bahan. Itu gross margin <b>${Math.round(gm * 100)}%</b>.` : `Harga di bawah biaya bahan — setiap piring yang terjual justru merugi.`;
    const rev = price * perDay * days, cogs = cost * perDay * days, gp = rev - cogs, opex = rent + wage + util + dep + owner, ebit = gp - opex, interest = debt * 0.01, ebt = ebit - interest, tax = Math.max(0, rev * 12 - 500000000) * taxRate / 12, ni = ebt - tax;
    const steps = [["Pendapatan", rev, "w-in"], ["Bahan (HPP)", -cogs, "w-out"], ["Laba kotor", gp, "w-sub"], ["Sewa, asisten, gas, depresiasi + gaji pemilik", -opex, "w-out"], ["EBIT", ebit, "w-sub"], ["Bunga pinjaman", -interest, "w-out"], ["Pajak final UMKM 0,5%", -tax, "w-out"], ["Laba bersih", ni, "w-total"]];
    const max = Math.max(rev, 1);
    $("#wf").innerHTML = steps.map(([l, v, k]) => `<div class="wf-row ${k}${v < 0 && k !== "w-out" ? " neg" : ""}"><span>${l}</span><div class="wf-track"><i style="width:${Math.min(100, Math.abs(v) / max * 100)}%"></i></div><b>${rbk(v)}</b></div>`).join("");
    $("#wfTxt").innerHTML = ni > 0 ? `Jual ${perDay} piring/hari menghasilkan laba bersih <b>${rbk(ni)}</b> sebulan. Titik impas (break-even) di sekitar <b>${Math.ceil((opex + interest) / (days * (price - cost - price * taxRate)))} piring/hari</b>. Pajak UMKM 0,5% dihitung dari omzet (bukan laba); untuk wajib pajak orang pribadi, omzet sampai Rp500 juta setahun tidak dikenai pajak (PP 55/2022).` : `Rugi ${rbk(ni)}. Biaya tetap belum tertutup — butuh sekitar ${Math.ceil((opex + interest) / Math.max(1, days * (price - cost - price * taxRate)))} piring/hari untuk impas.`;
    // neraca
    const assets = [["Gerobak, kompor & wajan", 12000000], ["Stok beras & bumbu", 1500000], ["Saldo GoFood belum cair", 1200000], ["Uang di laci & rekening", 3000000]];
    const ta = assets.reduce((a, b) => a + b[1], 0), eq = ta - debt;
    $("#scale").innerHTML = `<div class="sc-side"><h4>Aset (yang dimiliki)</h4>${assets.map(([l, v]) => `<div class="blk a" style="flex:${v}"><span>${l}</span><b>${rbk(v)}</b></div>`).join("")}<p><b>Total ${rbk(ta)}</b></p></div>
      <div class="sc-eq">=</div>
      <div class="sc-side"><h4>Dibiayai oleh</h4>${debt ? `<div class="blk d" style="flex:${debt}"><span>Pinjaman koperasi</span><b>${rbk(debt)}</b></div>` : ""}<div class="blk e" style="flex:${eq}"><span>Modal Pak Joko (ekuitas)</span><b>${rbk(eq)}</b></div><p><b>Total ${rbk(ta)}</b></p></div>`;
    // saham
    const pe = +$("#pe").value; st.pe = pe; $("#o-pe").textContent = String(pe).replace(".", ",") + "x"; const shares = 100, eps = (ni * 12) / shares, pricePer = Math.max(0, eps * pe);
    $("#sahamKV").innerHTML = `<div><small>Laba bersih setahun</small><b>${rbk(ni * 12)}</b></div><div><small>Jumlah lembar</small><b>100</b></div><div><small>EPS (laba per lembar)</small><b>${rbk(eps)}</b></div><div><small>Kamu beli per lembar</small><b>${rbk(pricePer)}</b></div><div><small>Earnings yield (1/PER)</small><b>${eps > 0 ? Math.round(100 / pe) + "%" : "–"}</b></div><div><small>Punyamu: 10 lembar</small><b>${rbk(eps * 10)}/thn</b></div>`;
    $("#sahamTxt").innerHTML = eps > 0 ? `Membayar ${String(pe).replace(".", ",")}x laba berarti uangmu "balik" dalam ±${Math.round(pe)} tahun bila laba stabil. Usaha kecil biasanya dihargai murah (PER rendah) karena berisiko: bisa digusur, bisa sepi, sangat bergantung pada satu orang. Saham besar di BEI rata-rata dihargai belasan kali laba karena lebih stabil dan bisa tumbuh.` : `Usaha sedang rugi — EPS negatif, PER tidak bisa dihitung. Analis lalu melihat nilai aset atau prospek pemulihan.`;
    const roe = (ni * 12) / Math.max(1, eq);
    $("#roeKV").innerHTML = `<div><small>Laba setahun (dari Bab 2)</small><b>${rbk(ni * 12)}</b></div><div><small>Modal sendiri (dari Bab 3)</small><b>${rbk(eq)}</b></div><div><small>ROE Pak Joko</small><b>${Math.round(roe * 100)}%</b></div>`;
    // dcf
    const cf = +$("#cf").value, yrs = +$("#yrs").value, r = +$("#r").value / 100;
    $("#o-cf").textContent = rbk(cf); $("#o-yrs").textContent = yrs + " tahun"; $("#o-r").textContent = (r * 100) + "%";
    let pv = 0; const bars = [];
    for (let t = 1; t <= yrs; t++) { const p = cf / Math.pow(1 + r, t); pv += p; bars.push(p); }
    $("#dcf").innerHTML = bars.map((p, i) => `<div class="dcf-col" title="Tahun ${i + 1}: ${rbk(p)}"><i style="height:${p / cf * 100}%"></i><i class="ghost" style="height:${100 - p / cf * 100}%"></i><small>${i + 1}</small></div>`).join("");
    $("#dcfTxt").innerHTML = `Total uang yang akan dihasilkan: ${rbk(cf * yrs)}. Nilainya hari ini hanya <b>${rbk(pv)}</b> — itu harga wajar maksimal gerobak menurut asumsimu. Bagian abu-abu tiap batang adalah "potongan" karena menunggu.`;
    RA.save();
  };
  $$("input[type=range]", main).forEach((i) => i.addEventListener("input", upd));
  { const ni0 = (() => { const rev = st.price * st.perDay * 26, gp = rev - st.cost * st.perDay * 26; return (gp - 7700000) * 12; })(); const cfEl = $("#cf"); if (cfEl && ni0 > 0) cfEl.value = Math.round(ni0 / 1e6) * 1e6; }
  $$("[data-done]", main).forEach((c) => c.addEventListener("change", () => { st.done[c.dataset.done] = c.checked; RA.save(); if (c.checked) window.RA_STAMP?.("Bab selesai"); $$(".nol-progress a", main)[CHAPTERS.findIndex((x) => x.id === c.dataset.done)].classList.toggle("done", c.checked); }));
  upd();
}

/* =====================================================================
   SKANDAL & AKSI KORPORASI
   ===================================================================== */
const SCANDALS = [
  { n: "Garuda Indonesia — laporan 2018", c: "ID", y: "2019", tag: "Pengakuan pendapatan",
    what: "Laporan 2018 mencatat laba sekitar US$5 juta, sebagian besar berkat pendapatan kerja sama in-flight connectivity dengan Mahata ±US$239,9 juta — padahal belum ada pembayaran sepanjang 2018. Dua komisaris menolak menandatangani. OJK, Kemenkeu, dan BEI menjatuhkan sanksi; laporan disajikan ulang menjadi rugi ±US$175 juta, dan izin akuntan publiknya dibekukan setahun.",
    flags: ["Pendapatan besar dari satu kontrak baru tanpa kas masuk", "Piutang/aset kontrak melonjak sementara CFO tidak ikut", "Komisaris menolak tanda tangan — dissent adalah sinyal keras"],
    tests: ["CFO ÷ laba bersih", "Perubahan piutang vs pendapatan", "Baca catatan pengakuan pendapatan (PSAK 72)"], cfa: "FSA — revenue recognition, financial reporting quality",
    src: [["CNBC Indonesia", "https://www.cnbcindonesia.com/market/20190629120802-17-81567/kemenkeu-ojk-bei-kompak-sanksi-garuda-karena-lapkeu-2018"], ["The Jakarta Post", "https://www.thejakartapost.com/news/2019/07/26/garuda-books-loss-in-restated-2018-financial-report"]] },
  { n: "Tiga Pilar Sejahtera (AISA) — 2017", c: "ID", y: "2019", tag: "Penggelembungan aset",
    what: "Investigasi EY atas permintaan manajemen baru menemukan dugaan overstatement ±Rp4 triliun di piutang, persediaan, dan aset tetap, serta penjualan Rp662 miliar yang digelembungkan di segmen makanan, termasuk aliran dana ke pihak terafiliasi manajemen lama. Setelah disajikan ulang, rugi 2017 membengkak menjadi lebih dari Rp5 triliun dengan ekuitas negatif.",
    flags: ["Piutang & persediaan tumbuh lebih cepat dari penjualan", "Transaksi dengan distributor yang terafiliasi direksi", "Laba tinggi, kas operasi lemah, utang terus naik"],
    tests: ["DSO & DOH tren", "Accrual ratio", "Beneish M-score (DSRI, AQI)"], cfa: "FSA — financial reporting quality; Ethics — related parties",
    src: [["CNBC Indonesia", "https://www.cnbcindonesia.com/market/20190327082221-17-63104/astaga-tiga-pilar-disebutgelembungkan-"], ["Katadata", "https://katadata.co.id/happyfajrian/finansial/5e9a495cb39ca/tps-food-sajikan-ulang-lapkeu-2017-rugi-membengkak-jadi-rp-5-triliunnm"]] },
  { n: "Hanson International (MYRX) — 2016", c: "ID", y: "2019", tag: "Full accrual properti",
    what: "Pendapatan penjualan kavling siap bangun (Kasiba) di Serpong senilai bruto Rp732 miliar diakui sekaligus dengan metode full accrual, padahal syaratnya belum terpenuhi dan PPJB-nya tidak diungkapkan. OJK mendenda perusahaan Rp500 juta, Dirut Benny Tjokrosaputro Rp5 miliar, dan membekukan izin partner auditornya.",
    flags: ["Lonjakan pendapatan properti yang tidak sejalan dengan serah terima", "Pengungkapan PPJB tidak ada", "Pengendali yang sama kemudian terseret kasus Jiwasraya & Asabri"],
    tests: ["Pendapatan diterima di muka vs pendapatan diakui", "CFO vs laba", "Kualitas pengungkapan"], cfa: "FSA — revenue recognition (real estate)",
    src: [["OJK — pengumuman sanksi", "https://ojk.go.id/id/berita-dan-kegiatan/pengumuman/Pages/OJK-Tetapkan-Sanksi-Administratif-terhadap-PT-Hanson-Internasional-Tbk,-Benny--Tjokrosaputro,-Adnan-Tabrani,-dan-Sherly-Jok.aspx"], ["Kontan", "https://investasi.kontan.co.id/news/alasan-ojk-kenakan-sanksi-hanson-international-berikut-bos-dan-akuntan-publiknya"]] },
  { n: "Jiwasraya", c: "ID", y: "2018–2020", tag: "Investasi ke saham gorengan",
    what: "Asuransi BUMN menjual produk tabungan berimbal hasil tinggi, lalu menempatkan dana di saham dan reksa dana berkualitas rendah yang harganya digerakkan pihak tertentu. BPK menghitung kerugian negara Rp16,81 triliun. Benny Tjokrosaputro dan Heru Hidayat divonis seumur hidup (dikuatkan MA).",
    flags: ["Imbal hasil dijanjikan jauh di atas pasar", "Portofolio terkonsentrasi di saham tidak likuid", "Reksa dana dengan aset dasar yang sama dengan pengendali"],
    tests: ["Duration & liquidity mismatch aset-liabilitas", "Konsentrasi portofolio", "Valuasi Level 3"], cfa: "Portfolio Mgmt, Ethics, Fixed Income (ALM)",
    src: [["Hukumonline", "https://www.hukumonline.com/berita/a/pembuktian-terbalik-penyitaan-aset-dua-terdakwa-jiwasraya-lt5f9764a09c067/"], ["Antara", "https://bengkulu.antaranews.com/berita/179666/ma-tetap-vonis-seumur-hidup-terhadap-benny-tjokro-dan-heru-hidayat"]] },
  { n: "Asabri", c: "ID", y: "2021–2022", tag: "Saham nominee",
    what: "Pola mirip Jiwasraya: saham dijual di bawah harga perolehan ke perusahaan nominee, lalu dibeli kembali oleh Asabri lewat reksa dana yang dikendalikan pihak yang sama. BPK menghitung kerugian negara Rp22,79 triliun. Satu hakim menyampaikan dissenting opinion: angka itu dinilai baru potensi kerugian, belum kerugian nyata.",
    flags: ["Transaksi bolak-balik dengan pihak yang sama", "Reksa dana dengan sedikit unit holder", "Harga saham bergerak tanpa fundamental"],
    tests: ["Turnover portofolio", "Related-party mapping", "Perbandingan harga transaksi vs pasar"], cfa: "Ethics — market manipulation; PM",
    src: [["Detik", "https://finance.detik.com/moneter/d-5359010/skandal-jiwasraya-asabri-terungkap-mana-paling-bikin-negara-tekor"], ["Bisnis", "https://kabar24.bisnis.com/read/20230119/16/1619691/setelah-duo-koruptor-asabri-divonis-nihil-lalu-apa"]] },
  { n: "Indofarma (INAF)", c: "ID", y: "2024", tag: "Transaksi fiktif & window dressing",
    what: "Pemeriksaan BPK menemukan indikasi fraud di Indofarma dan anak usahanya: transaksi fiktif, window dressing laporan keuangan, sampai pinjaman online atas nama karyawan (±Rp1,26 miliar). Nilai indikasi kerugian berbeda antar-laporan (OJK menyebut ±Rp294,8 miliar; sumber lain Rp371–437 miliar) — angka pastinya belum seragam.",
    flags: ["Pendapatan dari pihak yang sulit diverifikasi", "Arus kas operasi negatif berulang", "Pendanaan dari sumber tidak lazim"],
    tests: ["CFO tren", "Piutang terhadap pendapatan", "Altman Z"], cfa: "FSA — reporting quality; Corporate governance",
    src: [["Bisnis", "https://market.bisnis.com/read/20240604/192/1771070/modus-fraud-indofarma-transaksi-fiktif-pinjol-hingga-windows-dressing"], ["Kontan", "https://investasi.kontan.co.id/news/bpk-laporkan-indofarma-inaf-lakukan-transaksi-fiktif-hingga-terlilit-pinjol"]] },
  { n: "Sritex (SRIL)", c: "ID", y: "2024", tag: "Gagal bayar & pailit",
    what: "Raksasa tekstil Solo dinyatakan pailit Pengadilan Niaga Semarang (Oktober 2024) setelah gagal memenuhi kewajiban perjanjian homologasi 2022; kasasinya ditolak MA. Utangnya ±US$1,6 miliar (±Rp25 triliun) per Juni 2024, banyak dalam dolar.",
    flags: ["Net debt/EBITDA tinggi dan naik", "Utang USD dengan pendapatan sebagian Rupiah", "Restrukturisasi (PKPU) berulang"],
    tests: ["Interest coverage", "Net debt/EBITDA", "Jadwal jatuh tempo vs kas"], cfa: "Fixed Income — credit analysis",
    src: [["Kompas", "https://www.kompas.com/tren/read/2024/10/24/173000065/mengapa-sritex-bisa-pailit-ini-penyebab-dan-kronologinya"], ["Bisnis", "https://finansial.bisnis.com/read/20241223/90/1826317/pailit-sritex-inkrah-inilah-10-bank-dengan-utang-berjaminan-terbesar-citicorp-bank-jateng-hingga-stanchart"]] },
  { n: "Enron", c: "US", y: "2001", tag: "Special purpose entities",
    what: "Raksasa energi memindahkan utang dan kerugian ke entitas khusus (SPE) yang dikelola CFO-nya sendiri, serta memakai mark-to-market untuk mengakui laba kontrak jangka panjang di depan. Bangkrut Desember 2001; auditor Arthur Andersen ikut runtuh. Lahirlah Sarbanes-Oxley Act 2002.",
    flags: ["Laba naik, CFO jauh di bawah laba", "Transaksi rumit dengan pihak berelasi", "Catatan kaki yang tidak bisa dipahami analis berpengalaman"],
    tests: ["CFO ÷ laba bersih", "Off-balance-sheet obligations", "Accrual ratio"], cfa: "FSA — off-balance sheet; Ethics",
    src: [["Wikipedia — Enron scandal", "https://en.wikipedia.org/wiki/Enron_scandal"]] },
  { n: "WorldCom", c: "US", y: "2002", tag: "Biaya dijadikan aset",
    what: "Biaya sewa jaringan (line costs) miliaran dolar dicatat sebagai belanja modal, sehingga laba terlihat tinggi dan biaya 'disimpan' di neraca. Ditemukan oleh tim audit internal (Cynthia Cooper). Total salah saji akhirnya sekitar US$11 miliar.",
    flags: ["Capex naik padahal industri melambat", "Margin stabil saat pesaing anjlok", "Aset tetap tumbuh tanpa ekspansi nyata"],
    tests: ["Capex ÷ pendapatan vs peer", "Asset quality index (Beneish)", "Margin vs peer"], cfa: "FSA — capitalization vs expensing",
    src: [["Wikipedia — WorldCom scandal", "https://en.wikipedia.org/wiki/WorldCom_scandal"]] },
  { n: "Wirecard", c: "DE", y: "2020", tag: "Kas yang tidak ada",
    what: "Perusahaan pembayaran anggota DAX melaporkan €1,9 miliar kas di rekening perwalian (escrow) di Filipina — ternyata tidak pernah ada. Financial Times sudah bertahun-tahun memberitakan kejanggalannya; regulator Jerman (BaFin) malah sempat menyelidiki para jurnalisnya.",
    flags: ["Kas besar dipegang pihak ketiga, bukan bank sendiri", "Laba dari mitra pihak ketiga di negara yang sulit diaudit", "Akuisisi kecil yang sering dan tidak transparan"],
    tests: ["Konfirmasi kas langsung ke bank", "CFO ÷ laba", "Pertumbuhan piutang mitra"], cfa: "FSA — reporting quality; Ethics",
    src: [["Wikipedia — Wirecard scandal", "https://en.wikipedia.org/wiki/Wirecard_scandal"]] },
  { n: "Luckin Coffee", c: "CN", y: "2020", tag: "Penjualan fiktif",
    what: "Jaringan kopi China mengakui sekitar RMB2,2 miliar penjualan 2019 dikarang oleh COO dan karyawan. Laporan anonim yang dipublikasikan Muddy Waters menghitung pesanan dari ribuan video kunjungan toko. Saham dikeluarkan dari Nasdaq.",
    flags: ["Penjualan per toko melonjak tak wajar", "Belanja iklan dilaporkan jauh di atas data pihak ketiga", "Diskon besar tapi margin membaik"],
    tests: ["Data alternatif (traffic, struk)", "Unit economics per toko", "Beneish DSRI & SGI"], cfa: "Equity — industry & company analysis",
    src: [["Wikipedia — Luckin Coffee", "https://en.wikipedia.org/wiki/Luckin_Coffee"]] },
  { n: "Toshiba", c: "JP", y: "2015", tag: "Budaya 'challenge'",
    what: "Laba dilebih-lebihkan sekitar ¥152 miliar selama tujuh tahun, terutama lewat estimasi percentage-of-completion yang terlalu optimistis. Investigasi independen menemukan tekanan target dari puncak manajemen ('challenge').",
    flags: ["Kontrak jangka panjang dengan estimasi margin yang terus membaik", "Target laba selalu tercapai pas-pasan", "Tata kelola: komite audit lemah"],
    tests: ["Contract assets vs pendapatan", "Earnings smoothing", "Kualitas komite audit"], cfa: "FSA — long-term contracts; Corporate governance",
    src: [["Wikipedia — Toshiba accounting scandal", "https://en.wikipedia.org/wiki/Toshiba#2015_Accounting_scandal"]] },
  { n: "Olympus", c: "JP", y: "2011", tag: "Tobashi & fee M&A",
    what: "Kerugian investasi sejak 1990-an (±US$1,7 miliar) disembunyikan lewat 'tobashi' — memindahkan aset rugi ke entitas di luar konsolidasi — lalu ditutup dengan fee penasihat dan harga akuisisi yang digelembungkan. Terbongkar oleh CEO asingnya, Michael Woodford, yang kemudian dipecat.",
    flags: ["Fee penasihat M&A di luar kewajaran (±1/3 nilai transaksi)", "Goodwill besar dari akuisisi kecil yang langsung di-write-off", "CEO pengungkap dipecat"],
    tests: ["Goodwill ÷ ekuitas", "Write-off segera setelah akuisisi", "Analisis biaya transaksi"], cfa: "FSA — business combinations & goodwill",
    src: [["Wikipedia — Olympus scandal", "https://en.wikipedia.org/wiki/Olympus_scandal"]] },
  { n: "Satyam Computer", c: "IN", y: "2009", tag: "Kas dan bunga fiktif",
    what: "Pendiri Ramalinga Raju mengaku lewat surat bahwa sekitar Rs7.000 crore (±US$1 miliar) kas dan bunga di neraca tidak pernah ada. Dijuluki 'Enron-nya India'.",
    flags: ["Kas sangat besar tapi perusahaan tidak membayar dividen atau buyback", "Bunga atas kas lebih rendah dari wajar", "Rencana akuisisi perusahaan milik keluarga pendiri"],
    tests: ["Yield bunga atas kas", "Kas vs kebijakan dividen", "Related-party transactions"], cfa: "FSA — reporting quality",
    src: [["Wikipedia — Satyam scandal", "https://en.wikipedia.org/wiki/Satyam_scandal"]] },
  { n: "Steinhoff", c: "ZA/DE", y: "2017", tag: "Transaksi fiktif lintas grup",
    what: "Raksasa ritel (pemilik Mattress Firm, Pepco) mengumumkan 'irregularities' akuntansi; sahamnya jatuh sekitar 90% dalam beberapa hari. Investigasi PwC menemukan transaksi fiktif dan tidak wajar sekitar €6,5 miliar selama 2009–2017.",
    flags: ["Laba dari transaksi dengan pihak terkait di luar konsolidasi", "Struktur grup sangat rumit lintas negara", "Pajak yang dibayar jauh lebih kecil dari laba dilaporkan"],
    tests: ["Cash tax paid vs tax expense", "Struktur grup", "CFO vs laba"], cfa: "FSA — income taxes; Corporate governance",
    src: [["Wikipedia — Steinhoff International", "https://en.wikipedia.org/wiki/Steinhoff_International"]] },
  { n: "Evergrande", c: "CN", y: "2021–2024", tag: "Leverage properti",
    what: "Pengembang properti terbesar China gagal bayar obligasi dolar 2021 dengan kewajiban lebih dari US$300 miliar, dan diperintahkan likuidasi oleh pengadilan Hong Kong pada Januari 2024. Regulator China (CSRC) juga menyatakan unit daratannya menggelembungkan pendapatan ±RMB564 miliar pada 2019–2020.",
    flags: ["Pendanaan dari uang muka pembeli & produk wealth management", "Utang jangka pendek jauh melebihi kas", "Diversifikasi ke bisnis yang tidak terkait (mobil listrik, klub bola)"],
    tests: ["'Three red lines' (liabilitas/aset, net gearing, kas/utang pendek)", "Interest coverage", "Refinancing wall"], cfa: "Fixed Income — credit; FSA",
    src: [["Wikipedia — Evergrande Group", "https://en.wikipedia.org/wiki/Evergrande_Group"]] },
  { n: "Archegos Capital", c: "US", y: "2021", tag: "Leverage lewat total return swap",
    what: "Family office Bill Hwang memegang posisi saham raksasa lewat total return swap di beberapa bank, sehingga tidak ada yang melihat total eksposurnya. Saat harga turun, margin call memicu penjualan paksa; bank-bank rugi lebih dari US$10 miliar (Credit Suisse ±US$5,5 miliar).",
    flags: ["Konsentrasi ekstrem", "Derivatif menyembunyikan kepemilikan", "Bank bersaing melonggarkan syarat margin"],
    tests: ["Eksposur bruto vs ekuitas", "Konsentrasi counterparty", "Stress test"], cfa: "Derivatives — swaps; Risk management",
    src: [["Wikipedia — Archegos", "https://en.wikipedia.org/wiki/Archegos_Capital_Management"]] },
  { n: "FTX", c: "BS/US", y: "2022", tag: "Dana nasabah dipakai sendiri",
    what: "Bursa kripto memindahkan dana nasabah ke perusahaan trading terafiliasinya (Alameda Research), dengan token buatan sendiri (FTT) sebagai jaminan. Runtuh dalam beberapa hari pada November 2022; pendirinya divonis bersalah 2023 dan dihukum 25 tahun penjara.",
    flags: ["Aset neraca berupa token terbitan sendiri", "Tidak ada pemisahan dana nasabah", "Tata kelola nyaris nol: tanpa dewan independen"],
    tests: ["Komposisi aset (kualitas jaminan)", "Segregasi dana nasabah", "Related-party exposure"], cfa: "Alternatives — digital assets; Ethics",
    src: [["Wikipedia — Bankruptcy of FTX", "https://en.wikipedia.org/wiki/Bankruptcy_of_FTX"]] },
  { n: "Silicon Valley Bank", c: "US", y: "2023", tag: "Risiko suku bunga (duration)",
    what: "Bank menaruh lonjakan deposito startup ke obligasi jangka panjang. Saat suku bunga naik, nilai obligasi held-to-maturity anjlok (kerugian belum terealisasi miliaran dolar) — tidak tampak di laba. Nasabah menarik ±US$42 miliar dalam satu hari; bank ditutup 10 Maret 2023.",
    flags: ["Kerugian belum terealisasi HTM mendekati ekuitas", "Deposito tidak dijamin & terkonsentrasi di satu industri", "Duration aset jauh lebih panjang dari liabilitas"],
    tests: ["Unrealized loss HTM ÷ ekuitas", "Duration gap", "Rasio deposito tak dijamin"], cfa: "Fixed Income — duration; FSA — investments",
    src: [["Wikipedia", "https://en.wikipedia.org/wiki/Collapse_of_Silicon_Valley_Bank"]] },
  { n: "Parmalat", c: "IT", y: "2003", tag: "Rekening bank palsu",
    what: "Produsen susu Italia mengklaim €3,95 miliar di rekening Bank of America milik anak usahanya di Kepulauan Cayman — dokumennya dipalsukan. Total lubang keuangan ternyata belasan miliar euro.",
    flags: ["Kas besar sekaligus utang besar (kenapa pinjam kalau kaya kas?)", "Anak usaha di yurisdiksi tax haven", "Penerbitan obligasi terus-menerus"],
    tests: ["Kas & utang bruto bersamaan tinggi", "Bunga dibayar vs bunga diterima", "Struktur grup"], cfa: "FSA — reporting quality",
    src: [["Wikipedia — Parmalat", "https://en.wikipedia.org/wiki/Parmalat"]] },
  { n: "NMC Health", c: "UK/AE", y: "2020", tag: "Utang tersembunyi",
    what: "Operator rumah sakit di UEA yang tercatat di FTSE 100 ternyata punya utang lebih dari US$4 miliar yang tidak dilaporkan, setelah laporan short seller Muddy Waters (2019) mempertanyakan arus kas dan nilai asetnya.",
    flags: ["Arus kas jauh di bawah laba", "Capex & piutang terus naik", "Pemegang saham utama menggadaikan sahamnya"],
    tests: ["CFO ÷ EBITDA", "Pledged shares", "Konfirmasi utang bank"], cfa: "FSA — debt disclosure",
    src: [["Wikipedia — NMC Health", "https://en.wikipedia.org/wiki/NMC_Health"]] },
];

const ACTIONS = [
  { n: "Stock split & reverse split", ex: "BBCA melakukan stock split 1:5 pada 2021.", what: "Satu lembar dipecah jadi beberapa (split) atau digabung (reverse). Nilai perusahaan tidak berubah; hanya harga per lembar. Reverse split di saham 'gocap' sering jadi sinyal perusahaan ingin keluar dari harga minimum — cek fundamentalnya.", flag: "Reverse split tanpa perbaikan bisnis biasanya diikuti penurunan harga lagi.", cfa: "Equity — corporate actions" },
  { n: "Rights issue (HMETD)", ex: "BBRI menerbitkan HMETD ±Rp96 triliun pada 2021 untuk membentuk holding ultra mikro.", what: "Perusahaan menawarkan saham baru ke pemegang saham lama dengan harga diskon. Kalau tidak ditebus, kepemilikanmu terdilusi.", flag: "Rights issue berulang untuk membayar utang (bukan ekspansi) = bisnis tidak menghasilkan cukup kas. Cek siapa pembeli siaga (standby buyer).", cfa: "Corporate Issuers — capital structure" },
  { n: "Backdoor listing", ex: "Pola umum: perusahaan privat membeli mayoritas emiten kecil, lalu memasukkan bisnisnya ke cangkang itu.", what: "Cara masuk bursa tanpa IPO. Lebih cepat, tapi pengungkapan dan due diligence lebih tipis dibanding prospektus IPO.", flag: "Harga cangkang sering naik ekstrem sebelum pengumuman — waspadai informasi orang dalam.", cfa: "Equity — market organization" },
  { n: "Tender offer & mandatory tender offer", ex: "Di Indonesia, pengendali baru umumnya wajib melakukan penawaran tender kepada pemegang saham publik (aturan OJK tentang pengambilalihan).", what: "Pembeli menawarkan membeli saham publik pada harga tertentu. Harga MTO punya batas bawah menurut regulasi.", flag: "Tender offer sukarela dengan harga rendah bisa jadi langkah awal go private.", cfa: "Corporate Issuers — M&A" },
  { n: "Go private / voluntary delisting", ex: "Pengendali membeli kembali saham publik lalu menarik saham dari bursa.", what: "Investor minoritas harus menjual atau terjebak dengan saham yang tidak lagi diperdagangkan.", flag: "Perhatikan apakah harga penawaran adil dibanding nilai buku dan laba.", cfa: "Ethics — fair dealing; Corporate governance" },
  { n: "Kuasi-reorganisasi", ex: "Dipakai emiten yang punya saldo laba negatif menahun.", what: "Akumulasi rugi 'dihapus' dengan cara dikompensasikan ke tambahan modal disetor/selisih revaluasi, agar perusahaan bisa membagi dividen lagi.", flag: "Tidak ada uang baru yang masuk. Hanya angka di ekuitas yang dirapikan.", cfa: "FSA — equity" },
  { n: "Buyback saham", ex: "OJK sempat mengizinkan buyback tanpa RUPS saat pasar bergejolak (mis. 2020).", what: "Perusahaan membeli sahamnya sendiri. EPS naik karena jumlah lembar turun, dan ROE naik karena ekuitas mengecil.", flag: "Buyback dengan utang saat harga mahal menghancurkan nilai. Cek apakah EPS naik karena laba atau karena lembar berkurang.", cfa: "Corporate Issuers — payout policy" },
  { n: "Transaksi afiliasi (pihak berelasi)", ex: "Diatur OJK; transaksi material wajib diungkapkan dan kadang butuh persetujuan pemegang saham independen.", what: "Emiten bertransaksi dengan perusahaan milik pengendalinya: sewa gedung, pembelian bahan, pinjaman.", flag: "Uang bisa 'bocor' ke pengendali lewat harga yang tidak wajar. Baca catatan pihak berelasi setiap laporan tahunan.", cfa: "Ethics; Corporate governance" },
  { n: "PKPU & homologasi", ex: "Garuda Indonesia menyelesaikan PKPU dengan perjanjian perdamaian (homologasi) pada 2022.", what: "Penundaan kewajiban pembayaran utang: perusahaan dan kreditur menyusun rencana damai di pengadilan niaga. Gagal menjalankannya bisa berujung pailit (kasus Sritex).", flag: "Haircut utang dan konversi utang jadi saham (debt-to-equity swap) bisa mendilusi pemegang saham lama secara besar.", cfa: "Fixed Income — credit; Corporate Issuers" },
  { n: "Goodwill & impairment", ex: "Lihat kasus Olympus.", what: "Goodwill = harga akuisisi dikurangi nilai wajar aset bersih teridentifikasi yang dibeli (bukan nilai buku). Selisih di atas nilai buku lebih dulu dialokasikan ke kenaikan nilai wajar aset & aset tak berwujud. Jika akuisisi gagal, goodwill di-impair — rugi besar sekali pukul.", flag: "Manajemen bisa menunda impairment agar laba tetap cantik. Bandingkan goodwill dengan ekuitas dan kinerja unit yang dibeli.", cfa: "FSA — intercorporate investments (Level II)" },
  { n: "Papan pemantauan khusus (full call auction)", ex: "BEI memindahkan saham dengan kondisi tertentu (mis. harga sangat rendah, ekuitas negatif, opini auditor tertentu) ke papan khusus.", what: "Perdagangan memakai mekanisme lelang berkala, bukan pencocokan berkelanjutan.", flag: "Masuk papan ini adalah sinyal masalah fundamental atau likuiditas.", cfa: "Equity — market structure" },
  { n: "Saham digadaikan (pledged shares)", ex: "Sering terungkap di laporan kepemilikan atau keterbukaan informasi.", what: "Pengendali menjaminkan sahamnya untuk pinjaman. Jika harga jatuh, bank bisa menjual paksa (forced sell).", flag: "Gadai besar + harga turun = risiko spiral penjualan (lihat juga Archegos).", cfa: "Equity; Risk" },
];

const INSIGHTS = [
  ["Laba naik, kas turun", "Perusahaan bisa untung di atas kertas tapi kehabisan uang, karena labanya tertahan di piutang dan persediaan. Selalu taruh laba bersih di sebelah arus kas operasi."],
  ["ROE 100% belum tentu hebat", "ROE bisa raksasa karena ekuitasnya kecil — misalnya setelah bertahun-tahun membagikan hampir seluruh laba atau buyback. Pecah dengan DuPont: dari margin, perputaran, atau utang?"],
  ["PER rendah di puncak siklus adalah jebakan", "Batu bara, nikel, CPO: laba tertinggi membuat PER terlihat murah tepat sebelum harga komoditas berbalik. Pakai laba rata-rata satu siklus."],
  ["Bank berutang itu normal", "Bagi bank, tabungan nasabah adalah 'bahan baku'. Debt/equity bank 6–8x bukan tanda bahaya; yang penting kualitas kredit (NPL), modal (CAR), dan biaya dana (dipengaruhi porsi CASA)."],
  ["Laporan dalam USD, saham dalam Rupiah", "Banyak emiten tambang dan energi melapor dalam dolar. Kalau Rupiah melemah, nilai Rupiah labanya naik walau bisnisnya tidak berubah."],
  ["Laba sekali jadi menipu PER", "Penjualan anak usaha atau aset bisa menggandakan laba satu tahun. Cari baris 'operasi yang dihentikan' atau 'keuntungan pelepasan' sebelum menghitung PER."],
  ["Kapitalisasi pasar bukan harga perusahaan", "Untuk membeli seluruh perusahaan kamu juga menanggung utangnya dan mendapat kasnya. Itulah enterprise value (EV)."],
  ["Free float kecil = harga mudah digerakkan", "Saham yang beredar di publik sedikit bisa naik-turun ekstrem dengan modal kecil. Cek free float dan rata-rata nilai transaksi harian."],
  ["Dividen dari utang", "Kalau dividen lebih besar dari free cash flow bertahun-tahun, selisihnya dibayar dari kas cadangan atau pinjaman. Itu tidak bisa berlangsung selamanya."],
  ["Screener punya survivorship bias", "Daftar saham hari ini hanya berisi yang selamat. Perusahaan yang sudah delisting tidak muncul — padahal di sanalah pelajaran terbesar."],
  ["Harga belimu tidak penting bagi pasar", "Anchoring: banyak orang menahan saham rugi 'menunggu balik modal'. Pasar tidak tahu harga belimu. Tanyakan: kalau hari ini aku belum punya, apakah aku akan membelinya?"],
  ["Inflasi dan pajak diam-diam memotong return", "Bunga deposito 4,5% dipotong pajak final 20% menjadi 3,6%. Dengan inflasi 3%, daya belimu hanya tumbuh ±0,6% setahun. Selalu hitung return riil setelah pajak."],
  ["Opini auditor dan Key Audit Matters", "Halaman opini auditor adalah halaman paling murah untuk dibaca dan paling sering dilewati. Opini 'wajar dengan pengecualian' atau paragraf 'Ketidakpastian Material Terkait Kelangsungan Usaha' adalah alarm."],
  ["Kas besar + utang besar = curiga", "Kenapa perusahaan yang kaya kas meminjam mahal? Parmalat dan Satyam punya pola ini."],
  ["Pertumbuhan tidak gratis", "Pertumbuhan hanya menciptakan nilai jika return atas modal (ROIC) di atas biaya modal (WACC). Tumbuh dengan ROIC rendah justru menghancurkan nilai."],
  ["Likuiditas hilang saat paling dibutuhkan", "SVB, Jiwasraya, Archegos: semuanya terlihat baik sampai semua orang ingin keluar di saat yang sama."],
];

const BOOKS = [
  { t: "2027 CFA® Program Curriculum, Level I Box Set", a: "CFA Institute", pub: "Macmillan Learning / Worth Publishers (cetak)", focus: "Kurikulum resmi 10 topik Level I", lvl: "Level I · semua topik", note: "Sumber utama ujian. Versi digital sudah termasuk di Learning Ecosystem saat mendaftar ujian — buku cetak hanya bila kamu suka kertas.", u: "https://store.macmillanlearning.com/us/product/2027-CFA-Program-Curriculum-Level-I-Box-Set/p/889559013C", check: "Edisi 2027 diterbitkan Macmillan Learning/Worth; edisi 2026 oleh Wiley." },
  { t: "SchweserNotes / CFA Level I, II, III bundle", a: "Kaplan Schweser", pub: "Kaplan", focus: "Ringkasan per LOS + QBank + mock", lvl: "Level I–III", note: "Paling populer untuk merangkum kurikulum yang tebal. Pastikan tahun materi sesuai tahun ujianmu.", u: "https://www.schweser.com/cfa", check: "Perlu dicek: nama paket mengikuti tahun ujian." },
  { t: "Standards of Practice Handbook (12th ed.)", a: "CFA Institute", pub: "CFA Institute", focus: "Code of Ethics & Standards I–VII, dengan contoh kasus", lvl: "Level I–III · Ethics", note: "Contoh kasusnya mirip soal ujian Ethics. Dibaca dua kali: awal dan bulan terakhir.", u: "https://www.cfainstitute.org/standards/professionals/code-ethics-standards", check: "Perlu dicek: nomor edisi." },
  { t: "CFA Level 3 Study Guide 2026", a: "Zain Academy", pub: "Zain Academy", focus: "Portfolio management Level III, 124 mind map, ringkasan rumus", lvl: "Level III", note: "Pelengkap visual untuk Level III; bukan pengganti kurikulum.", u: "https://www.google.com/search?q=Zain+Academy+CFA+Level+3+Study+Guide+2026", check: "Perlu dicek: judul & edisi." },
  { t: "International Financial Statement Analysis (4th ed.)", a: "Thomas R. Robinson et al.", pub: "CFA Institute Investment Series / Wiley, 2020", focus: "FSA berbasis IFRS & US GAAP", lvl: "Level I–II · FSA", note: "Sangat relevan karena PSAK Indonesia mengadopsi IFRS. Bab kualitas pelaporan wajib dibaca.", u: "https://www.wiley.com/en-us/search?pq=International%20Financial%20Statement%20Analysis" },
  { t: "Investment Valuation (4th ed.)", a: "Aswath Damodaran", pub: "Wiley, 2025", focus: "DCF, relative valuation, kasus khusus", lvl: "Level I–II · Equity", note: "Kitab valuasi. Damodaran juga membagikan data ERP negara (termasuk Indonesia) gratis di situsnya.", u: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/inv4E/preface.html" },
  { t: "Investments", a: "Zvi Bodie, Alex Kane & Alan J. Marcus", pub: "McGraw Hill", focus: "Teori portofolio, CAPM, alokasi aset", lvl: "Level I–III · Portfolio Mgmt", note: "Buku teks standar program MBA/MM. Pakai edisi terbaru.", u: "https://www.mheducation.com/search.html?searchQuery=Bodie%20Kane%20Marcus%20Investments" },
  { t: "The Handbook of Fixed Income Securities (9th ed.)", a: "Frank J. Fabozzi", pub: "McGraw Hill, 2021", focus: "Obligasi, utang negara, kurva yield, struktur kredit", lvl: "Level I–III · Fixed Income", note: "Rujukan lengkap; baca bab yang relevan saja (bukan dari depan ke belakang).", u: "https://www.mheducation.com/search.html?searchQuery=Handbook%20of%20Fixed%20Income%20Securities" },
  { t: "Options, Futures, and Other Derivatives (11th ed.)", a: "John C. Hull", pub: "Pearson, 2021", focus: "Derivatif, hedging, Black-Scholes, binomial", lvl: "Level I–III · Derivatives", note: "Standar emas derivatif. Untuk Level I cukup bab forward, futures, swap, dan opsi dasar.", u: "https://www.pearson.com/en-us/search.html?q=Options%20Futures%20and%20Other%20Derivatives" },
  { t: "Quantitative Investment Analysis, Workbook (4th ed.)", a: "CFA Institute Investment Series", pub: "Wiley, 2020", focus: "Statistik, regresi, big data/ML — soal latihan", lvl: "Level I–II · Quant", note: "Bank soal tambahan untuk Quant, yang bobotnya naik di 2027.", u: "https://www.wiley.com/en-us/search?pq=Quantitative%20Investment%20Analysis%20Workbook" },
];

function skandal(main) {
  const sub = location.hash.split("/")[1] || "skandal";
  const esc = RA.esc;
  main.innerHTML = `<header class="page-head"><h1>Skandal & aksi korporasi</h1><p>Analis hebat belajar paling banyak dari kegagalan orang lain. Setiap kasus: apa yang terjadi, tanda bahaya di laporan keuangan, uji forensik yang bisa menangkapnya, dan topik CFA-nya.</p>
  <div class="seg" role="group">${[["skandal", `Skandal (${SCANDALS.length})`], ["aksi", `Aksi korporasi (${ACTIONS.length})`]].map(([k, l]) => `<button type="button" data-sub="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div></header><div id="skBody"></div>`;
  $$("[data-sub]", main).forEach((b) => b.addEventListener("click", () => { location.hash = "skandal/" + b.dataset.sub; }));
  if (sub === "aksi") {
    $("#skBody").innerHTML = `<div class="grid g2">${ACTIONS.map((a) => `<article class="panel case-card"><h3>${esc(a.n)}</h3><p class="read">${esc(a.what)}</p><p class="small"><b>Contoh:</b> ${esc(a.ex)}</p><p class="flagline">${esc(a.flag)}</p><span class="chip">CFA: ${esc(a.cfa)}</span></article>`).join("")}</div>`;
    return;
  }
  const regions = ["Semua", "Indonesia", "Global"];
  $("#skBody").innerHTML = `<div class="seg small-seg" role="group" style="margin-bottom:16px">${regions.map((r, i) => `<button type="button" data-reg="${r}" aria-pressed="${i === 0}">${r}</button>`).join("")}</div><div class="scandals" id="scList"></div>
  <p class="disclaimer">Fakta diambil dari pemberitaan dan rilis regulator yang ditautkan di tiap kasus. Angka yang berbeda antar-sumber ditandai. Ringkasan ditulis ulang, bukan kutipan.</p>`;
  const draw = (reg) => {
    const list = SCANDALS.filter((s) => reg === "Semua" || (reg === "Indonesia" ? s.c === "ID" : s.c !== "ID"));
    $("#scList").innerHTML = list.map((s) => `<article class="scandal">
      <div class="sc-meta"><span class="sc-flag">${esc(s.c)}</span><span>${esc(s.y)}</span></div>
      <div class="sc-main"><h3>${esc(s.n)}</h3><span class="chip red">${esc(s.tag)}</span><p class="read">${esc(s.what)}</p>
      <div class="sc-cols"><div><h4>Tanda bahaya</h4><ul>${s.flags.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div><div><h4>Uji yang bisa menangkapnya</h4><ul>${s.tests.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div></div>
      <p class="small"><span class="chip">CFA: ${esc(s.cfa)}</span> · Sumber: ${s.src.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join(", ")}</p></div></article>`).join("");
  };
  $$("[data-reg]", main).forEach((b) => b.addEventListener("click", () => { $$("[data-reg]", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(b.dataset.reg); }));
  draw("Semua");
}

function wawasan(main) {
  const esc = RA.esc;
  main.innerHTML = `<header class="page-head"><h1>Hal yang jarang dipikirkan</h1><p>${INSIGHTS.length} cara pandang yang membedakan analis biasa dan analis tajam. Ketuk kartu untuk membalik.</p></header>
  <div class="insights">${INSIGHTS.map(([t, d], i) => `<button type="button" class="insight" style="--h:${(i * 37) % 360}"><span class="in-n">${String(i + 1).padStart(2, "0")}</span><b>${esc(t)}</b><span class="in-d">${esc(d)}</span></button>`).join("")}</div>`;
  $$(".insight", main).forEach((b) => b.addEventListener("click", () => b.classList.toggle("open")));
}

function buku(main) {
  const esc = RA.esc;
  main.innerHTML = `<header class="page-head"><h1>Rak buku</h1><p>Daftar bacaan pilihanmu, dipetakan ke topik dan level CFA. Tautan mengarah ke penerbit atau halaman resmi. Yang bertanda kuning perlu kamu cek edisinya.</p></header>
  <div class="shelf">${BOOKS.map((b) => `<article class="book"><div class="spine" aria-hidden="true"><span>${esc(b.a.split(/[ ,&]/)[0])}</span></div><div class="book-body">
    <h3>${esc(b.t)}</h3><p class="small muted">${esc(b.a)} · ${esc(b.pub)}</p><p class="read" style="margin:8px 0">${esc(b.note)}</p>
    <p class="small"><span class="chip green">${esc(b.lvl)}</span> <span class="chip">${esc(b.focus)}</span></p>
    ${b.check ? `<p class="note small" style="margin-top:8px">${esc(b.check)}</p>` : ""}
    <a class="small" href="${b.u}" target="_blank" rel="noopener">Halaman penerbit / resmi</a></div></article>`).join("")}</div>`;
}

/* =====================================================================
   CUACA (Open-Meteo, tanpa API key) untuk beranda
   ===================================================================== */
const CITIES = [["Jakarta", -6.2, 106.85], ["Bekasi", -6.24, 107.0], ["Bogor", -6.6, 106.8], ["Tangerang", -6.18, 106.63], ["Depok", -6.4, 106.82]];
const WCODE = (c) => c === 0 ? "Cerah" : c <= 2 ? "Cerah berawan" : c === 3 ? "Berawan" : c <= 48 ? "Berkabut" : c <= 57 ? "Gerimis" : c <= 67 ? "Hujan" : c <= 82 ? "Hujan deras" : c <= 99 ? "Badai petir" : "–";
async function weather(el) {
  if (!el) return;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${CITIES.map((c) => c[1]).join(",")}&longitude=${CITIES.map((c) => c[2]).join(",")}&current=temperature_2m,weather_code,precipitation_probability&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FJakarta&forecast_days=1`;
    const r = await fetch(u); if (!r.ok) throw new Error(r.status); const d = await r.json(); const arr = Array.isArray(d) ? d : [d];
    el.innerHTML = arr.map((w, i) => `<div class="wx${i === 0 ? " main" : ""}"><span class="wx-city">${CITIES[i][0]}</span><b>${Math.round(w.current.temperature_2m)}°</b><span>${WCODE(w.current.weather_code)}</span><small>${Math.round(w.daily.temperature_2m_min[0])}°–${Math.round(w.daily.temperature_2m_max[0])}° · hujan ${w.current.precipitation_probability ?? "–"}%</small></div>`).join("");
  } catch { el.innerHTML = `<p class="muted small">Cuaca tidak bisa dimuat sekarang.</p>`; }
}

window.EXTRA_ROUTES = window.EXTRA_ROUTES || [];
window.EXTRA_ROUTES.push(
  { id: "kelas-nol", label: "Kelas Nol", icon: "cart", after: "beranda", r: (m, ra) => { RA = ra; kelasNol(m); } },
  { id: "skandal", label: "Skandal & aksi korporasi", icon: "alert", after: "kasus", r: (m, ra) => { RA = ra; skandal(m); } },
  { id: "wawasan", label: "Hal yang jarang dipikirkan", icon: "bulb", after: "skandal", r: (m, ra) => { RA = ra; wawasan(m); } },
  { id: "buku", label: "Rak buku", icon: "book", after: "sumber", r: (m, ra) => { RA = ra; buku(m); } },
);
window.RA_WEATHER = weather;
window.RA_INSIGHTS = INSIGHTS;
window.RA_SCANDALS = SCANDALS;
})();
