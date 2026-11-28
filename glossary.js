/* Istilah tambahan + penanda istilah otomatis di seluruh situs (arahkan kursor / ketuk untuk melihat artinya). */
(() => {
"use strict";
// [istilah, arti sederhana, analogi gerobak, topik CFA, alias (opsional, dipisah |)]
const MORE = [
  ["IHSG", "Indeks Harga Saham Gabungan: rata-rata tertimbang harga semua saham di BEI.", "Suhu rata-rata seluruh pasar kuliner kampus.", "Equity", ""],
  ["LQ45", "Indeks 45 saham paling likuid dan berkapitalisasi besar di BEI.", "45 warung paling ramai dan paling besar.", "Equity", ""],
  ["Free float", "Porsi saham yang dimiliki publik dan bisa diperdagangkan bebas.", "Bagian patungan yang dipegang orang luar, bukan Pak Joko.", "Equity", ""],
  ["ARA / ARB", "Batas kenaikan (auto rejection atas) dan penurunan (bawah) harga saham dalam sehari di BEI.", "Pasar membatasi harga nasi goreng tidak boleh naik/turun terlalu jauh dalam sehari.", "Equity — market structure", "ARA|ARB|auto rejection"],
  ["Lot", "Satuan perdagangan saham di BEI; 1 lot = 100 lembar.", "Beli patungan minimal satu paket berisi 100 lembar.", "Equity", ""],
  ["T+2", "Penyelesaian transaksi saham: uang dan saham berpindah dua hari bursa setelah transaksi.", "Bayar hari ini, kuitansi resmi diterima lusa.", "Equity", "settlement"],
  ["KSEI", "Kustodian Sentral Efek Indonesia: penyimpan catatan kepemilikan efek secara elektronik.", "Buku besar resmi siapa memiliki berapa lembar patungan.", "Equity", ""],
  ["HMETD", "Hak Memesan Efek Terlebih Dahulu — hak pemegang saham lama membeli saham baru dalam rights issue.", "Teman patungan lama dapat jatah duluan saat ada patungan tambahan.", "Corporate", ""],
  ["PUB", "Penawaran Umum Berkelanjutan: satu kali pendaftaran untuk menerbitkan efek bertahap dalam periode tertentu.", "Izin sekali untuk meminjam beberapa kali dalam dua tahun.", "Fixed Income", "Penawaran Umum Berkelanjutan|obligasi berkelanjutan"],
  ["Wali amanat", "Pihak yang mewakili kepentingan pemegang obligasi terhadap penerbit.", "Ketua perkumpulan pemberi pinjaman yang mengawasi Pak Joko.", "Fixed Income", ""],
  ["Penjamin emisi", "Sekuritas yang menyiapkan, memasarkan, dan (bila full commitment) menjamin terjualnya efek.", "Calo resmi yang mencarikan teman patungan dan menanggung sisa yang tak laku.", "Equity / Fixed Income", "underwriter"],
  ["Bookbuilding", "Masa mengumpulkan minat investor untuk menentukan harga penawaran.", "Tanya-tanya dulu berapa orang mau patungan di harga berapa.", "Equity", ""],
  ["Prospektus", "Dokumen resmi berisi semua informasi material tentang penawaran efek.", "Brosur lengkap + laporan keuangan + risiko sebelum ajak patungan.", "Equity / Fixed Income", ""],
  ["Lock-up", "Larangan pemegang saham lama menjual sahamnya selama periode tertentu setelah IPO.", "Pak Joko berjanji tidak menjual bagiannya enam bulan pertama.", "Equity", ""],
  ["Tender offer", "Penawaran membeli saham dari publik pada harga tertentu.", "Ada yang mengumumkan mau membeli bagian semua teman patungan.", "Corporate", "penawaran tender|MTO"],
  ["Backdoor listing", "Masuk bursa dengan mengambil alih perusahaan yang sudah tercatat.", "Membeli warung yang sudah punya izin, lalu ganti menu.", "Equity", ""],
  ["NPL", "Non-performing loan: kredit bermasalah (menunggak) di bank.", "Teman yang meminjam uang ke Pak Joko dan tidak membayar.", "FSA — banks", "kredit bermasalah"],
  ["CASA", "Dana murah bank dari giro dan tabungan (current account & saving account).", "Uang titipan teman yang tidak minta bunga besar.", "FSA — banks", ""],
  ["NIM", "Net interest margin: selisih bunga yang diterima dan dibayar bank, dibagi aset produktif.", "Untung dari meminjamkan uang dikurangi bunga yang dibayar ke penitip.", "FSA — banks", ""],
  ["LDR", "Loan-to-deposit ratio: kredit dibanding dana pihak ketiga.", "Berapa banyak titipan yang dipinjamkan lagi.", "FSA — banks", ""],
  ["CAR", "Capital adequacy ratio: modal bank dibanding aset berisiko.", "Bantalan uang sendiri untuk menanggung pinjaman macet.", "FSA — banks", ""],
  ["Current ratio", "Aset lancar ÷ liabilitas jangka pendek; kemampuan bayar kewajiban setahun.", "Uang laci + stok + saldo GoFood dibanding tagihan bulan ini.", "FSA", ""],
  ["Altman Z-score", "Skor gabungan beberapa rasio untuk memperkirakan risiko kebangkrutan; versi Z″ dipakai untuk non-manufaktur & pasar berkembang.", "Termometer kesehatan keuangan gerobak.", "FSA / Credit", "Z-score"],
  ["Piotroski F-score", "Skor 0–9 dari sembilan uji sederhana perbaikan fundamental.", "Rapor 9 mata pelajaran kesehatan usaha.", "Equity", "F-score"],
  ["Graham number", "√(22,5 × EPS × nilai buku per saham): batas harga wajar menurut Benjamin Graham.", "Harga tertinggi yang masih masuk akal untuk satu lembar patungan.", "Equity", ""],
  ["Margin of safety", "Selisih antara nilai wajar dan harga beli sebagai bantalan kesalahan.", "Beli gerobak senilai Rp10 jt dengan harga Rp7 jt.", "Equity", ""],
  ["Payout ratio", "Porsi laba yang dibagikan sebagai dividen.", "Berapa bagian untung yang dibagi ke teman patungan.", "Corporate", ""],
  ["Goodwill", "Selisih harga akuisisi di atas nilai wajar aset bersih yang dibeli.", "Membayar lebih untuk nama besar warung lain.", "FSA", ""],
  ["Impairment", "Penurunan nilai aset yang dicatat sebagai rugi karena nilainya tak lagi bisa dipulihkan.", "Mengakui gerobak kedua ternyata tidak laku.", "FSA", "penurunan nilai"],
  ["Accrual", "Pencatatan pendapatan/beban saat terjadi, bukan saat kas berpindah.", "Mencatat penjualan GoFood hari ini walau uangnya cair Kamis.", "FSA", "akrual|accrual ratio"],
  ["Window dressing", "Mempercantik laporan menjelang tanggal tutup buku.", "Merapikan gerobak dan menumpuk uang di laci tepat sebelum difoto.", "FSA — reporting quality", ""],
  ["Restatement", "Penyajian ulang laporan keuangan yang sudah terbit karena salah saji.", "Buku kas bulan lalu ternyata salah dan harus ditulis ulang.", "FSA", "disajikan ulang|penyajian ulang"],
  ["Short seller", "Investor yang meminjam lalu menjual saham karena memperkirakan harganya turun.", "Orang yang bertaruh warung akan sepi.", "Equity", ""],
  ["Reverse split", "Menggabungkan beberapa saham menjadi satu; harga per lembar naik, nilai total sama.", "Lima lembar patungan kecil ditukar satu lembar besar.", "Equity", ""],
  ["Kuasi-reorganisasi", "Menghapus akumulasi rugi terhadap pos ekuitas lain tanpa uang baru.", "Merapikan catatan rugi lama agar bisa mulai bagi hasil lagi.", "FSA", "kuasi reorganisasi"],
  ["PKPU", "Penundaan Kewajiban Pembayaran Utang: proses damai debitur-kreditur di pengadilan niaga.", "Pak Joko minta waktu dan cicilan baru ke semua pemberi pinjaman.", "Fixed Income — credit", ""],
  ["Homologasi", "Pengesahan perjanjian perdamaian PKPU oleh pengadilan.", "Kesepakatan cicilan baru disahkan hakim.", "Fixed Income — credit", ""],
  ["CAPM", "Model return yang diharapkan = bebas risiko + beta × premi risiko pasar.", "Untung minimal = bunga deposito + tambahan karena risiko warung.", "Portfolio", ""],
  ["Alpha", "Return di atas yang seharusnya menurut risikonya.", "Untung ekstra karena resep Pak Joko memang lebih enak.", "Portfolio", ""],
  ["Standar deviasi", "Ukuran seberapa jauh hasil menyebar dari rata-ratanya; proksi risiko.", "Seberapa naik-turun omzet harian.", "Quant", "volatilitas|standard deviation"],
  ["Convexity", "Kelengkungan hubungan harga-yield obligasi; pelengkap duration.", "Koreksi kecil agar perkiraan rugi akibat bunga naik lebih akurat.", "Fixed Income", ""],
  ["Spread", "Selisih yield obligasi korporasi terhadap obligasi pemerintah bertenor sama.", "Bunga ekstra yang diminta karena Pak Joko lebih berisiko dari negara.", "Fixed Income", ""],
  ["Yield curve", "Kurva yield obligasi pada berbagai tenor.", "Daftar bunga pinjaman untuk 1, 5, 10 tahun.", "Fixed Income", "kurva yield"],
  ["Forward", "Kontrak membeli/menjual di masa depan pada harga yang disepakati hari ini.", "Pesan beras bulan depan dengan harga hari ini.", "Derivatives", ""],
  ["Futures", "Kontrak forward standar yang diperdagangkan di bursa dan dihitung untung-ruginya harian.", "Pesanan beras berjangka lewat koperasi resmi, dicatat tiap hari.", "Derivatives", ""],
  ["Opsi", "Hak (bukan kewajiban) membeli (call) atau menjual (put) pada harga tertentu.", "Bayar DP untuk hak membeli gerobak bekas bulan depan — boleh batal.", "Derivatives", "option|call|put"],
  ["Swap", "Pertukaran arus kas antara dua pihak, mis. bunga tetap ditukar bunga mengambang.", "Tukar cicilan tetap dengan cicilan yang ikut bunga pasar.", "Derivatives", ""],
  ["Private equity", "Investasi di perusahaan yang tidak tercatat di bursa.", "Patungan di warung yang belum buka cabang resmi.", "Alternatives", ""],
  ["Cap rate", "NOI properti ÷ nilainya.", "Sewa bersih setahun dibanding harga kios.", "Alternatives", ""],
  ["IPS", "Investment Policy Statement: dokumen tujuan dan batasan investasi klien.", "Catatan tujuan & batas risiko sebelum mengelola uang teman.", "Portfolio", "investment policy statement"],
  ["Pihak berelasi", "Pihak yang punya hubungan kendali/keluarga dengan perusahaan.", "Pak Joko membeli beras dari toko milik adiknya.", "FSA / Ethics", "transaksi afiliasi|related party"],
  ["Opini auditor", "Pernyataan auditor independen tentang kewajaran laporan keuangan.", "Cap 'sudah diperiksa' di buku kas Pak Joko.", "FSA / Audit", "opini wajar"],
  ["Key Audit Matters", "Hal yang paling signifikan menurut auditor dalam auditnya, diungkapkan di laporan auditor.", "Catatan pemeriksa: bagian buku kas yang paling ia teliti.", "FSA / Audit", "KAM"],
];

let GL = null;
function all() {
  if (GL) return GL;
  const base = (window.RA_GLOSS || []).map(([t, d, a, c]) => [t, d, a, c, ""]);
  GL = [...base, ...MORE];
  return GL;
}

// Alias → indeks istilah
function patterns() {
  const list = [];
  all().forEach(([t, , , , extra], i) => {
    const names = new Set();
    t.split(" / ").forEach((x) => names.add(x.replace(/\s*\(.*?\)\s*/g, "").trim()));
    (extra || "").split("|").filter(Boolean).forEach((x) => names.add(x.trim()));
    names.forEach((n) => { if (n.length >= 3) list.push({ n, i, cs: /^[A-Z0-9/+\-]{2,7}$/.test(n) }); });
  });
  return list.sort((a, b) => b.n.length - a.n.length);
}
let PAT = null, RE_CS = null, RE_CI = null;
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function regexes() {
  if (RE_CS) return;
  PAT = patterns();
  const cs = PAT.filter((p) => p.cs).map((p) => escRe(p.n)), ci = PAT.filter((p) => !p.cs).map((p) => escRe(p.n));
  RE_CS = new RegExp(`(?<![\\p{L}\\p{N}])(${cs.join("|")})(?![\\p{L}\\p{N}])`, "u");
  RE_CI = new RegExp(`(?<![\\p{L}\\p{N}])(${ci.join("|")})(?![\\p{L}\\p{N}])`, "iu");
}
const SEL = ".read, .page-head p, .explain-line, .pro p, .ans, .lesson p, .case-card p, .flagline, .sc-cols li, .in-d, .note, .r-formula, .warung, .trap, .real, .role-note, .flow-side li, .r-why, .role dd";
function annotate(root) {
  if (!root || location.hash.startsWith("#glosarium")) return;
  regexes();
  const used = new Set($$(".term", root).map((e) => e.dataset.g));
  for (const el of root.querySelectorAll(SEL)) {
    if (el.dataset.ann) continue; el.dataset.ann = "1";
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement.closest("a, button, .term, input, textarea, select, h1, h2, h3, code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      let text = node.nodeValue, guard = 0;
      while (guard++ < 4) {
        const m1 = RE_CS.exec(text), m2 = RE_CI.exec(text);
        const m = [m1, m2].filter(Boolean).sort((a, b) => a.index - b.index)[0];
        if (!m) break;
        const hit = PAT.find((p) => (p.cs ? p.n === m[1] : p.n.toLowerCase() === m[1].toLowerCase()));
        if (!hit || used.has(String(hit.i))) { text = text.slice(0, m.index) + " ".repeat(m[1].length) + text.slice(m.index + m[1].length); continue; }
        used.add(String(hit.i));
        const before = node.nodeValue.slice(0, m.index), word = node.nodeValue.slice(m.index, m.index + m[1].length), after = node.nodeValue.slice(m.index + m[1].length);
        const span = document.createElement("span"); span.className = "term"; span.tabIndex = 0; span.dataset.g = hit.i; span.textContent = word; span.setAttribute("role", "button"); span.setAttribute("aria-label", `${word}: lihat arti`);
        const rest = document.createTextNode(after);
        node.nodeValue = before; node.after(span, rest);
        break;
      }
    }
  }
}
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Popover
let pop;
function show(el) {
  const g = all()[+el.dataset.g]; if (!g) return;
  pop = pop || Object.assign(document.createElement("div"), { className: "term-pop", role: "tooltip", id: "termPop" });
  if (!pop.isConnected) document.body.appendChild(pop);
  pop.innerHTML = `<b>${g[0]}</b><p>${g[1]}</p><p class="tp-ana">${g[2]}</p><span class="chip">CFA: ${g[3]}</span> <a href="#glosarium/${encodeURIComponent(g[0])}">Glosarium</a>`;
  pop.hidden = false; el.setAttribute("aria-describedby", "termPop");
  const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
  pop.style.width = w + "px";
  const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  const below = r.bottom + 10 + pop.offsetHeight < innerHeight;
  pop.style.left = left + "px"; pop.style.top = (below ? r.bottom + 8 : r.top - pop.offsetHeight - 8) + scrollY + "px";
}
function hide() { if (pop) pop.hidden = true; }
document.addEventListener("mouseover", (e) => { const t = e.target.closest?.(".term"); if (t) show(t); else if (!e.target.closest?.(".term-pop")) hide(); });
document.addEventListener("focusin", (e) => { const t = e.target.closest?.(".term"); if (t) show(t); });
document.addEventListener("click", (e) => { const t = e.target.closest?.(".term"); if (t) { e.preventDefault(); show(t); } else if (!e.target.closest?.(".term-pop")) hide(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
addEventListener("hashchange", hide);

// Amati #main: setiap konten baru dianotasi
addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("main"); if (!main) return;
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => annotate(main), 120); }).observe(main, { childList: true, subtree: true });
  annotate(main);
});
window.RA_GLOSS_ALL = all;
})();
