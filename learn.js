/* "Kenapa angka ini penting?" + "Jalur aksi korporasi" (langkah demi langkah dari 5 sudut pandang). */
(() => {
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let RA;
const esc = (s) => RA.esc(s);

/* ---------------- KENAPA PENTING ---------------- */
// id = id metrik di screener (untuk ditampilkan juga di struk perhitungan)
const WHY = [
  { id: "roe", n: "ROE", q: "Seberapa produktif uang pemilik?",
    warung: "Dua tukang ketoprak sama-sama untung Rp3 juta sebulan. Yang satu modalnya Rp10 juta, satunya Rp60 juta. Untungnya sama, tapi yang pertama jauh lebih pintar memutar uang.",
    trap: "Kalau kamu cuma melihat laba bersih, kamu bisa terkesan dengan perusahaan yang labanya besar padahal modal yang tertanam jauh lebih besar lagi — uangmu di sana bekerja lebih malas daripada di deposito.",
    real: "ROE juga bisa 'terlihat' tinggi karena utang atau karena ekuitas menyusut. Pecah dengan DuPont sebelum percaya.", link: "#screener/buffett" },
  { id: "pe", n: "PER", q: "Berapa tahun laba untuk balik modal?",
    warung: "Gerobak ketoprak yang untung Rp20 juta setahun ditawarkan Rp100 juta. PER-nya 5x: kira-kira 5 tahun balik modal kalau labanya tetap. Ditawarkan Rp400 juta? PER 20x — 20 tahun.",
    trap: "Tanpa PER, kamu bisa membeli saham 'bagus' di harga yang butuh 50 tahun untuk balik modal. Sebaliknya PER rendah bisa jebakan kalau labanya sedang di puncak (batu bara, nikel) atau laba sekali jadi.",
    real: "Di screener, bandingkan PER biasa dengan PER atas laba rata-rata 3 tahun.", link: "#screener/graham" },
  { id: "pb", n: "PBV", q: "Membayar berapa kali 'harta bersih'?",
    warung: "Kos-kosan dengan harta bersih (tanah + bangunan − utang) Rp1 miliar dijual Rp1,5 miliar: PBV 1,5x. Kamu membayar ekstra Rp500 juta untuk kemampuannya menghasilkan sewa.",
    trap: "PBV murah di bawah 1x bisa berarti hartanya tidak menghasilkan (ROE rendah) atau nilainya di buku sudah tidak realistis — misalnya piutang yang tidak tertagih.",
    real: "Untuk bank, PBV dibaca bersama ROE: rumus justified P/BV di lensa 'Bank Murah Berkualitas'.", link: "#screener/bank" },
  { id: "accr", n: "Laba vs kas operasi", q: "Labanya jadi uang beneran, tidak?",
    warung: "Laundry kiloan mencatat omzet besar bulan ini, tapi separuh pelanggannya kantor yang bayar dua bulan lagi. Di buku untung, di laci kosong — gaji karyawan tetap harus dibayar besok.",
    trap: "Ini cara paling klasik membohongi investor: laba naik terus, tapi arus kas operasi tidak ikut naik. Garuda 2018, AISA 2017, dan Enron semuanya punya pola ini.",
    real: "Lensa 'Lampu Merah' menandai saham dengan accrual ratio tinggi.", link: "#skandal" },
  { id: "fcf", n: "Free cash flow", q: "Uang yang benar-benar bebas dipakai?",
    warung: "Bengkel motor untung Rp10 juta setahun, tapi tiap tahun harus beli kompresor dan alat baru Rp9 juta. Uang yang benar-benar bisa dibawa pulang hanya Rp1 juta.",
    trap: "Tanpa FCF, kamu bisa mengira dividen besar itu aman, padahal dibayar dari utang baru. Lihat apakah FCF menutup dividen.",
    real: "Lensa 'Dividen Berkelanjutan' mensyaratkan FCF ≥ dividen.", link: "#screener/dividend" },
  { id: "de", n: "Debt / Equity", q: "Seberapa banyak usaha ini berdiri di atas utang?",
    warung: "Warkop yang dibangun 80% dari pinjaman: saat ramai, pemiliknya kaya cepat. Saat sepi dua bulan, cicilan tetap jalan dan warung bisa disita.",
    trap: "Laba besar dengan utang besar terlihat hebat di tahun bagus — sampai suku bunga naik atau penjualan turun. Sritex adalah contohnya.",
    real: "Untuk bank, utang (tabungan nasabah) adalah bahan baku; pakai rasio lain (CAR, NPL).", link: "#skandal" },
  { id: "cr", n: "Current ratio", q: "Bisa bayar tagihan tahun ini?",
    warung: "Toko kelontong punya stok & uang laci Rp30 juta, tapi tagihan supplier jatuh tempo bulan ini Rp45 juta. Current ratio 0,67 — harus pinjam atau jual murah.",
    trap: "Perusahaan bisa untung tapi bangkrut karena tidak likuid. Laba tidak membayar tagihan; kas yang membayar.",
    real: "Lensa 'Benteng' mensyaratkan current ratio ≥ 1,5.", link: "#screener/fortress" },
  { id: "nm", n: "Margin", q: "Dari tiap Rp100 penjualan, sisa berapa?",
    warung: "Jual es teh Rp5.000, bahannya Rp1.500: margin kotornya tebal. Jual pulsa Rp100.000 dengan untung Rp2.000: margin tipis, harus jual sangat banyak.",
    trap: "Pendapatan tumbuh tidak berarti apa-apa kalau margin menyusut — bisa jadi pertumbuhan dibeli dengan diskon besar (lihat Luckin Coffee).",
    real: "Bandingkan margin antar-emiten sejenis di halaman Adu saham.", link: "#bandingkan" },
  { id: "dy", n: "Dividend yield", q: "Bagi hasil tunai setiap tahun?",
    warung: "Kamu patungan Rp10 juta di warung, tiap tahun dapat bagi hasil Rp600 ribu: yield 6%. Bandingkan dengan deposito setelah pajak.",
    trap: "Yield sangat tinggi sering karena harga sahamnya jatuh — pasar mencium dividen akan dipotong. Cek payout ratio dan apakah FCF menutupnya.",
    real: "Lensa 'Dividen Berkelanjutan'.", link: "#screener/dividend" },
  { id: "ev", n: "Enterprise value", q: "Harga sebenarnya membeli seluruh usaha?",
    warung: "Kios dijual Rp200 juta, tapi masih ada cicilan bank Rp150 juta yang ikut kamu tanggung, dan di laci ada Rp20 juta yang jadi milikmu. Harga sebenarnya Rp330 juta.",
    trap: "Membandingkan dua perusahaan hanya dari kapitalisasi pasar menyesatkan kalau salah satunya penuh utang.",
    real: "Lensa 'Magic Formula' memakai EBIT ÷ EV.", link: "#screener/magic" },
  { id: "z", n: "Altman Z″", q: "Seberapa dekat dengan kebangkrutan?",
    warung: "Termometer kesehatan usaha: gabungan modal kerja, laba ditahan, laba usaha, dan seberapa besar modal dibanding utang.",
    trap: "Perusahaan bisa terlihat stabil di harga saham sampai tiba-tiba suspensi. Z″ yang rendah bertahun-tahun adalah peringatan dini.",
    real: "Lensa 'Lampu Merah' menandai Z″ < 1,1.", link: "#screener/red" },
  { id: "impliedG", n: "Reverse DCF", q: "Harga hari ini sedang berharap apa?",
    warung: "Kalau orang mau membayar Rp1 miliar untuk warung yang untung Rp50 juta setahun, mereka pasti berharap warung itu tumbuh besar. Reverse DCF menghitung seberapa besar harapan itu.",
    trap: "Saham 'bagus' bisa jadi investasi buruk kalau harganya sudah mengasumsikan pertumbuhan yang mustahil — misalnya tumbuh 10% per tahun selamanya.",
    real: "Muncul di setiap detail saham di screener.", link: "#screener/graham/BBCA" },
  { id: "epsG", n: "Pertumbuhan laba", q: "Tumbuh karena bisnis atau karena sekali jadi?",
    warung: "Warung yang laba tahun ini melonjak karena menjual satu gerobak bekas bukan warung yang tumbuh. Tahun depan labanya kembali normal.",
    trap: "Laba dari operasi yang dihentikan atau penjualan aset membuat PER dan PEG terlihat murah. Cari baris 'operasi dihentikan'.",
    real: "Lensa 'Lampu Merah' menandai porsi laba one-off ≥ 25%.", link: "#screener/red" },
];

function kenapa(main) {
  main.innerHTML = `<header class="page-head"><h1>Kenapa angka ini penting?</h1><p>Setiap rasio di laporan keuangan ada karena dulu ada orang yang tertipu tanpa rasio itu. Ini penjelasan versi warung, jebakan yang terjadi kalau kamu melewatkannya, dan di mana melihatnya di data sungguhan.</p></header>
  <div class="why-grid">${WHY.map((w) => `<article class="why" id="why-${w.id}"><h3>${esc(w.n)} <small>${esc(w.q)}</small></h3><p class="warung">${esc(w.warung)}</p><p class="trap"><b>Kalau tidak kamu lihat:</b> ${esc(w.trap)}</p><p class="real">${esc(w.real)} <a href="${w.link}">Lihat</a></p></article>`).join("")}</div>`;
}

/* ---------------- JALUR AKSI KORPORASI ---------------- */
const ROLES = [["emiten", "Emiten"], ["uw", "Penjamin emisi / sekuritas"], ["kap", "KAP (auditor)"], ["hukum", "Konsultan hukum"], ["inv", "Investor / analis"]];
// Setiap langkah: t (judul), d (penjelasan), docs, r (catatan per peran)
const FLOWS = [
  { id: "ipo", n: "IPO (penawaran umum perdana saham)", dur: "±4–9 bulan persiapan; masa penawaran beberapa hari kerja",
    steps: [
      { t: "Persiapan internal & penunjukan profesi penunjang", d: "Perusahaan merapikan tata kelola (komisaris independen, komite audit, sekretaris perusahaan), menyiapkan laporan keuangan audit, dan menunjuk penjamin emisi, KAP, konsultan hukum, notaris, serta penilai (KJPP) bila perlu.", docs: "Perjanjian penjaminan emisi (awal), engagement letter",
        r: { emiten: "Keputusan pemegang saham (RUPS) untuk go public dan perubahan anggaran dasar menjadi Tbk.", uw: "Menilai kelayakan & valuasi awal, menyusun struktur penawaran.", kap: "Audit laporan keuangan (umumnya 3 tahun terakhir) dan menyiapkan comfort letter.", hukum: "Legal due diligence: perizinan, aset, perjanjian material, perkara; menyusun Laporan Uji Tuntas dan Pendapat Hukum.", inv: "Belum ada informasi publik — waspadai rumor." } },
      { t: "Pernyataan pendaftaran ke OJK & permohonan pencatatan ke BEI", d: "Dokumen diajukan bersamaan; OJK menelaah kelengkapan dan kecukupan pengungkapan, BEI memberi persetujuan prinsip pencatatan.", docs: "Pernyataan pendaftaran, draf prospektus, laporan keuangan audit, pendapat hukum",
        r: { emiten: "Menjawab tanggapan OJK dan BEI.", uw: "Mengoordinasikan semua tanggapan.", kap: "Menanggapi pertanyaan atas laporan keuangan; bila periode lewat, laporan perlu diperbarui.", hukum: "Menanggapi pertanyaan hukum; memastikan prospektus konsisten dengan hasil uji tuntas." } },
      { t: "Izin publikasi prospektus ringkas", d: "Setelah OJK memberi izin, prospektus ringkas diumumkan ke publik sehingga investor bisa mulai menilai.", docs: "Prospektus ringkas / prospektus awal",
        r: { inv: "Mulai baca: penggunaan dana, struktur penawaran, risiko, transaksi pihak berelasi. Pakai checklist di halaman Karier." } },
      { t: "Bookbuilding (penawaran awal) lewat e-IPO", d: "Penjamin emisi mengumpulkan minat investor pada rentang harga tertentu; investor memasukkan minat melalui sistem e-IPO.", docs: "Materi public expose, bahan presentasi investor",
        r: { uw: "Roadshow dan pencatatan minat; memberi masukan harga akhir.", inv: "Minat bookbuilding bukan pesanan final; perhatikan permintaan institusi." } },
      { t: "Penetapan harga & pernyataan efektif", d: "Harga final ditetapkan, prospektus final dilengkapi, dan OJK menyatakan pernyataan pendaftaran efektif.", docs: "Prospektus final, addendum perjanjian penjaminan emisi",
        r: { kap: "Comfort letter bring-down bila disyaratkan.", hukum: "Addendum perjanjian dan pendapat hukum final." } },
      { t: "Masa penawaran umum & penjatahan", d: "Investor memesan; bila kelebihan permintaan, dilakukan penjatahan (pasti dan terpusat) sesuai aturan.", docs: "Laporan hasil penjatahan",
        r: { inv: "Ingat: saham hasil penjatahan bisa jauh lebih sedikit dari pesanan saat oversubscribed." } },
      { t: "Pencatatan & perdagangan di BEI", d: "Saham mulai diperdagangkan di pasar sekunder. Emiten kini wajib keterbukaan informasi berkala dan insidentil.", docs: "Laporan realisasi penggunaan dana (berkala)",
        r: { emiten: "Laporkan realisasi penggunaan dana sesuai prospektus.", inv: "Pantau lock-up pemegang saham lama dan realisasi penggunaan dana." } },
    ],
    lessons: ["Jadwal hampir selalu mundur karena laporan keuangan harus diperbarui ketika periode audit kedaluwarsa — rencanakan dari tanggal laporan, bukan dari tanggal ingin IPO.", "Konsistensi antar-dokumen adalah pekerjaan terbesar: angka di prospektus, laporan audit, dan pendapat hukum harus identik.", "Bagian 'penggunaan dana' dan 'transaksi pihak berelasi' adalah yang paling sering ditanyakan investor institusi."],
    check: ["Penggunaan dana: ekspansi vs bayar utang vs divestasi pemegang saham lama", "Valuasi vs peer", "Kualitas laba 3 tahun & CFO", "Lock-up & struktur kepemilikan"] },
  { id: "pub", n: "Obligasi & sukuk berkelanjutan (PUB)", dur: "Pendaftaran sekali, penerbitan bertahap dalam periode PUB (umumnya 2 tahun)",
    steps: [
      { t: "Kelayakan & struktur", d: "Emiten (umumnya sudah menjadi perusahaan terbuka dan memenuhi syarat tertentu, mis. tidak gagal bayar dan peringkat layak investasi — cek POJK terbaru) menentukan target dana total, tahap I, seri, tenor, dan apakah ada sukuk (ijarah / mudharabah).", docs: "Term sheet, struktur seri",
        r: { emiten: "Menetapkan kebutuhan dana & rencana penggunaan.", uw: "Menyusun struktur seri/tenor sesuai minat pasar.", inv: "Perhatikan rasio jumlah dana total vs tahap I." } },
      { t: "Pemeringkatan", d: "Lembaga pemeringkat (mis. Pefindo) menilai kemampuan bayar penerbit dan efeknya. Peringkat memengaruhi kupon.", docs: "Laporan pemeringkatan",
        r: { emiten: "Presentasi manajemen ke pemeringkat.", kap: "Laporan keuangan audit menjadi dasar analisis pemeringkat.", inv: "Baca rating rationale, bukan hanya huruf peringkatnya." } },
      { t: "Penunjukan wali amanat & penyusunan perjanjian", d: "Wali amanat mewakili pemegang obligasi. Perjanjian perwaliamanatan memuat covenant (batas rasio keuangan, negative pledge, dll.). Untuk sukuk, ada akad dan pendapat kesesuaian syariah.", docs: "Perjanjian perwaliamanatan, akta, perjanjian penjaminan emisi, pernyataan kesesuaian syariah",
        r: { hukum: "Menyusun/menelaah perjanjian perwaliamanatan, akad sukuk, dan Pendapat Hukum; legal due diligence.", uw: "Negosiasi covenant agar dapat diterima pasar.", inv: "Covenant adalah pagar pengaman kreditur — baca rasio batasnya." } },
      { t: "Pernyataan pendaftaran PUB ke OJK", d: "Satu kali pendaftaran untuk seluruh program; prospektus memuat informasi penerbit dan tahap I.", docs: "Prospektus, laporan keuangan audit, pendapat hukum, comfort letter",
        r: { kap: "Laporan audit, review atas informasi keuangan di prospektus, dan comfort letter untuk penjamin emisi.", hukum: "Laporan uji tuntas & pendapat hukum." } },
      { t: "Bookbuilding & penetapan kupon/imbal hasil", d: "Penjamin emisi mengumpulkan minat investor (sebagian besar institusi: dana pensiun, asuransi, MI) untuk menetapkan kupon atau nisbah/ujrah sukuk.", docs: "Info memo, materi presentasi",
        r: { uw: "Bandingkan dengan yield SUN & obligasi sebanding (spread).", inv: "Spread terhadap SUN tenor sama adalah kompensasi risiko kreditmu." } },
      { t: "Efektif, penawaran, penjatahan, pencatatan", d: "Setelah efektif, ditawarkan, dijatahkan, lalu dicatat di BEI; kepemilikan disimpan di KSEI.", docs: "Pengumuman hasil penawaran",
        r: { emiten: "Bayar kupon/imbal hasil sesuai jadwal; laporan berkala ke wali amanat." } },
      { t: "Tahap berikutnya (II, III, …)", d: "Penerbitan tahap selanjutnya cukup dengan dokumen tambahan selama periode PUB berlaku, sehingga lebih cepat dan murah.", docs: "Info tambahan / prospektus ringkas tahap berikutnya",
        r: { kap: "Laporan keuangan terbaru mungkin perlu di-review atau diaudit ulang sesuai tanggal penerbitan.", inv: "Pantau apakah rasio keuangan masih jauh dari batas covenant." } },
    ],
    lessons: ["Di sisi KAP, tenggat paling ketat biasanya pada comfort letter — penjamin emisi butuh kepastian bahwa angka di prospektus sesuai pembukuan.", "Sukuk menambah lapisan kerja: akad, aset dasar (underlying asset) untuk ijarah, dan pernyataan kesesuaian syariah.", "Belajar membaca perjanjian perwaliamanatan adalah keunggulan langka bagi analis kredit — gabungan kemampuan hukum dan keuangan."],
    check: ["Peringkat & outlook", "Covenant: rasio batas vs posisi sekarang", "Spread vs SUN & peer", "Penggunaan dana & jadwal jatuh tempo utang lain"] },
  { id: "rights", n: "Rights issue (HMETD)", dur: "±2–4 bulan",
    steps: [
      { t: "Rencana & keterbukaan informasi", d: "Direksi mengumumkan rencana penambahan modal dengan HMETD beserta perkiraan jumlah dan penggunaan dana.", docs: "Keterbukaan informasi, pemanggilan RUPS" , r: { inv: "Hitung dilusi bila kamu tidak menebus." } },
      { t: "RUPS persetujuan", d: "Pemegang saham menyetujui penambahan modal.", docs: "Risalah RUPS", r: { hukum: "Notaris & konsultan hukum memastikan kuorum dan keputusan sah." } },
      { t: "Pernyataan pendaftaran & efektif", d: "OJK menelaah dokumen; prospektus memuat harga pelaksanaan dan rasio HMETD.", docs: "Prospektus HMETD, laporan keuangan, pendapat hukum", r: { kap: "Laporan keuangan & comfort letter bila ada penjamin emisi." } },
      { t: "Cum date, ex date, recording date", d: "Investor yang tercatat pada recording date berhak atas HMETD. Setelah ex date, harga saham terkoreksi secara teoretis.", docs: "Jadwal resmi", r: { inv: "Hitung harga teoretis ex-rights (TERP)." } },
      { t: "Perdagangan & pelaksanaan HMETD", d: "HMETD bisa diperdagangkan atau ditebus dalam periode tertentu. Pembeli siaga (standby buyer) menyerap sisa bila ada.", docs: "Formulir pelaksanaan", r: { inv: "Siapa pembeli siaga? Pengendali menebus atau tidak?" } },
      { t: "Penyerahan saham baru & laporan penggunaan dana", d: "Saham baru dicatat; perusahaan melaporkan realisasi penggunaan dana.", docs: "Laporan realisasi", r: { emiten: "Penggunaan dana harus sesuai prospektus." } },
    ],
    lessons: ["Rights issue untuk membayar utang (bukan ekspansi) adalah sinyal bisnis tidak menghasilkan kas cukup.", "Harga pelaksanaan diskon besar tidak berarti 'murah' — dilusinya juga besar."],
    check: ["Dilusi", "Penggunaan dana", "Standby buyer", "Harga teoretis ex-rights"] },
  { id: "pp", n: "Private placement (tanpa HMETD)", dur: "Lebih cepat dari rights issue",
    steps: [
      { t: "Keputusan & batasan", d: "Emiten menambah modal tanpa memberi hak ke pemegang saham lama, dalam batas jumlah dan syarat tertentu menurut aturan OJK & BEI.", docs: "Keterbukaan informasi", r: { inv: "Kepemilikanmu terdilusi tanpa hak menebus." } },
      { t: "RUPS & harga pelaksanaan", d: "Harga pelaksanaan mengikuti batas minimal tertentu dari harga pasar sesuai ketentuan bursa.", docs: "Risalah RUPS", r: { hukum: "Memastikan pihak yang menerima saham bukan pihak yang dilarang / transaksi afiliasi diungkapkan." } },
      { t: "Pelaksanaan & pencatatan", d: "Saham baru diterbitkan kepada investor tertentu dan dicatatkan.", docs: "Laporan hasil", r: { inv: "Siapa investor barunya? Strategis (nilai tambah) atau hanya penyelamat likuiditas?" } },
    ],
    lessons: ["Investor strategis bisa menjadi katalis positif; private placement berulang ke pihak tak jelas adalah tanda bahaya."], check: ["Identitas investor", "Harga vs pasar", "Dilusi"] },
  { id: "split", n: "Stock split / reverse split", dur: "±1–2 bulan",
    steps: [
      { t: "Rencana & RUPS", d: "Perubahan nilai nominal saham memerlukan persetujuan RUPS dan perubahan anggaran dasar.", docs: "Pemanggilan & risalah RUPS", r: { hukum: "Perubahan anggaran dasar & persetujuan Kemenkumham." } },
      { t: "Jadwal di BEI", d: "Ada periode perdagangan dengan nilai nominal lama dan baru; harga disesuaikan.", docs: "Pengumuman bursa", r: { inv: "Nilai total kepemilikan tidak berubah." } },
      { t: "Pencatatan saham hasil pemecahan/penggabungan", d: "Jumlah lembar di rekening efek disesuaikan otomatis lewat KSEI.", docs: "-", r: { inv: "Reverse split tanpa perbaikan bisnis sering diikuti penurunan harga." } },
    ], lessons: ["Split meningkatkan keterjangkauan dan likuiditas, bukan nilai perusahaan."], check: ["Alasan split", "Likuiditas sebelum vs sesudah"] },
  { id: "buyback", n: "Buyback saham", dur: "Program bisa berjalan hingga beberapa bulan",
    steps: [
      { t: "Keputusan & sumber dana", d: "Buyback umumnya memerlukan RUPS, kecuali dalam kondisi pasar berfluktuasi signifikan yang ditetapkan OJK. Dana tidak boleh mengganggu kegiatan usaha; ada batas jumlah dan free float minimum.", docs: "Keterbukaan informasi, RUPS", r: { inv: "Dibiayai kas atau utang?" } },
      { t: "Pelaksanaan", d: "Pembelian di bursa (atau di luar bursa) dalam periode program, dengan batas harga.", docs: "Laporan pelaksanaan", r: { emiten: "Saham treasuri tidak punya hak suara & dividen." } },
      { t: "Pengalihan / pembatalan saham treasuri", d: "Saham hasil buyback dapat dialihkan kembali atau ditarik dalam jangka waktu tertentu.", docs: "-", r: { kap: "Pencatatan saham treasuri sebagai pengurang ekuitas.", inv: "EPS naik karena lembar berkurang — pisahkan dari kenaikan laba." } },
    ], lessons: ["Buyback di harga mahal menghancurkan nilai; di harga murah dengan kas berlebih, menciptakan nilai."], check: ["Harga vs nilai wajar", "Sumber dana", "Dampak ke EPS & ROE"] },
  { id: "tender", n: "Pengambilalihan & tender offer wajib (MTO)", dur: "Bergantung negosiasi; MTO punya tenggat ketat",
    steps: [
      { t: "Negosiasi & perjanjian jual beli saham", d: "Calon pengendali membeli saham pengendali lama.", docs: "Conditional sales & purchase agreement", r: { hukum: "Due diligence target, syarat pendahuluan, persetujuan regulator/persaingan usaha (KPPU)." } },
      { t: "Pengumuman pengambilalihan", d: "Pengendali baru wajib mengumumkan pengambilalihan dan menyampaikan ke OJK.", docs: "Keterbukaan informasi", r: { inv: "Harga transaksi pengendali menjadi acuan harga MTO." } },
      { t: "Tender offer wajib kepada publik", d: "Pemegang saham publik ditawari menjual pada harga minimal sesuai rumus regulasi (lebih tinggi antara rata-rata harga pasar periode tertentu dan harga akuisisi).", docs: "Pernyataan penawaran tender", r: { inv: "Kamu boleh menjual ke pengendali baru atau tetap memegang." } },
      { t: "Pengalihan kembali (refloat)", d: "Bila kepemilikan publik turun di bawah batas, pengendali wajib mengalihkan kembali saham ke publik dalam jangka waktu tertentu.", docs: "-", r: { uw: "Bisa menjadi transaksi penempatan kembali saham." } },
    ], lessons: ["Harga MTO adalah lantai, bukan nilai wajar.", "Perubahan pengendali sering mengubah strategi dan kebijakan dividen."], check: ["Harga MTO vs nilai", "Rencana pengendali baru", "Free float setelah MTO"] },
  { id: "merger", n: "Merger & akuisisi", dur: "±3–12 bulan",
    steps: [
      { t: "Due diligence & valuasi", d: "Pembeli memeriksa keuangan, hukum, pajak, dan operasional target; penilai independen memberi pendapat kewajaran bila transaksi material.", docs: "Laporan due diligence, laporan penilai & pendapat kewajaran", r: { kap: "Financial due diligence (sering oleh tim transaction advisory).", hukum: "Legal due diligence & struktur transaksi." } },
      { t: "Rancangan penggabungan & RUPS", d: "Rancangan diumumkan, kreditur diberi kesempatan mengajukan keberatan, lalu RUPS masing-masing pihak memutuskan.", docs: "Rancangan penggabungan, ringkasan, pengumuman di surat kabar", r: { inv: "Pemegang saham yang tidak setuju bisa punya hak menjual sahamnya." } },
      { t: "Persetujuan regulator & penutupan", d: "Termasuk notifikasi KPPU bila memenuhi ambang batas.", docs: "Akta penggabungan", r: { hukum: "Notifikasi KPPU, perizinan sektor." } },
      { t: "Integrasi & purchase price allocation", d: "Harga akuisisi dialokasikan ke aset & liabilitas pada nilai wajar; sisanya goodwill.", docs: "Laporan PPA", r: { kap: "Audit PPA & uji impairment goodwill tahunan.", inv: "Pantau goodwill & impairment tahun-tahun berikutnya." } },
    ], lessons: ["Sebagian besar nilai akuisisi hilang di tahap integrasi, bukan di tanda tangan."], check: ["Harga vs nilai wajar aset bersih", "Pendapat kewajaran", "Goodwill ÷ ekuitas"] },
  { id: "delist", n: "Go private / voluntary delisting", dur: "Beberapa bulan",
    steps: [
      { t: "Rencana & RUPS (pemegang saham independen)", d: "Keputusan go private umumnya memerlukan persetujuan pemegang saham independen.", docs: "Keterbukaan informasi, RUPS independen", r: { inv: "Suaramu sebagai pemegang saham independen penting." } },
      { t: "Tender offer kepada publik", d: "Pengendali membeli saham publik; harga mengikuti batas minimal regulasi.", docs: "Pernyataan penawaran tender", r: { inv: "Jika tidak menjual, kamu memegang saham yang tidak lagi diperdagangkan di bursa." } },
      { t: "Pencabutan pencatatan & perubahan status", d: "Saham dikeluarkan dari bursa dan status perusahaan terbuka dicabut sesuai prosedur.", docs: "Pengumuman BEI", r: { hukum: "Perubahan anggaran dasar dari Tbk." } },
    ], lessons: ["Go private sering terjadi saat harga saham di bawah nilai menurut pengendali — tawaran 'premium' belum tentu adil."], check: ["Harga tawaran vs nilai buku & laba", "Alasan go private"] },
  { id: "dividen", n: "Dividen tunai", dur: "±1 bulan dari RUPS ke pembayaran",
    steps: [
      { t: "RUPS tahunan menyetujui penggunaan laba", d: "Dividen final diputuskan RUPS; dividen interim bisa diputuskan direksi bila diatur anggaran dasar dan saldo laba positif.", docs: "Risalah RUPS", r: { kap: "Saldo laba positif harus didukung laporan keuangan audit." } },
      { t: "Cum date → ex date → recording date", d: "Membeli sebelum cum date (di pasar reguler) berhak atas dividen. Pada ex date, harga biasanya turun kira-kira sebesar dividen.", docs: "Jadwal dividen", r: { inv: "Jangan membeli hanya demi dividen — harga ikut turun di ex date." } },
      { t: "Pembayaran", d: "Dividen dibayar ke rekening dana nasabah melalui KSEI setelah dipotong pajak sesuai ketentuan.", docs: "-", r: { inv: "Hitung yield setelah pajak." } },
    ], lessons: ["Dividen yang dibayar dengan utang tidak berkelanjutan."], check: ["Payout ratio", "FCF menutup dividen"] },
  { id: "pkpu", n: "PKPU & restrukturisasi utang", dur: "PKPU sementara hingga tetap; total ±45–270 hari",
    steps: [
      { t: "Permohonan PKPU", d: "Diajukan debitur atau kreditur ke Pengadilan Niaga.", docs: "Permohonan", r: { hukum: "Inti kerja kurator/pengurus dan kuasa hukum." } },
      { t: "PKPU sementara & penunjukan pengurus", d: "Pengadilan mengabulkan PKPU sementara; pengurus dan hakim pengawas ditunjuk; kreditur mendaftarkan tagihan.", docs: "Daftar piutang tetap", r: { kap: "Rekonsiliasi daftar tagihan dengan pembukuan." } },
      { t: "Rencana perdamaian & pemungutan suara", d: "Debitur mengajukan proposal (haircut, perpanjangan, konversi utang jadi saham); kreditur memilih.", docs: "Proposal perdamaian", r: { inv: "Konversi utang ke saham bisa mendilusi pemegang saham lama besar-besaran." } },
      { t: "Homologasi atau pailit", d: "Perdamaian disahkan (homologasi) dan wajib dijalankan. Bila ditolak atau kemudian dilanggar, debitur dapat dinyatakan pailit (lihat Sritex).", docs: "Putusan homologasi", r: { inv: "Status pailit biasanya berakhir buruk bagi pemegang saham." } },
    ], lessons: ["PKPU berulang adalah tanda bisnis yang tidak sanggup memikul utangnya."], check: ["Haircut & tenor baru", "Dilusi dari konversi", "Kemampuan membayar setelah restrukturisasi"] },
];

function jalur(main) {
  const st = RA.S.flow = RA.S.flow || { id: "ipo", role: "kap" };
  const draw = () => {
    const f = FLOWS.find((x) => x.id === st.id) || FLOWS[0];
    main.innerHTML = `<header class="page-head"><h1>Jalur aksi korporasi</h1><p>Langkah demi langkah dari IPO sampai PKPU, dilihat dari lima kursi berbeda. Pilih peranmu, catatan untuk peran itu menyala. Rujukan regulasi dirangkum secara umum — selalu cek POJK & peraturan BEI terbaru.</p></header>
    <div class="flow-pick" role="group" aria-label="Pilih aksi korporasi">${FLOWS.map((x) => `<button type="button" class="lens-chip${x.id === f.id ? " on" : ""}" data-f="${x.id}" aria-pressed="${x.id === f.id}">${esc(x.n.split(" (")[0])}</button>`).join("")}</div>
    <div class="seg persp" role="group" aria-label="Sudut pandang">${ROLES.map(([k, l]) => `<button type="button" data-role="${k}" aria-pressed="${st.role === k}">${l}</button>`).join("")}</div>
    <div class="grid g2" style="align-items:start;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)">
      <section><h2 style="margin-bottom:4px">${esc(f.n)}</h2><p class="small muted" style="margin-bottom:16px">${esc(f.dur)}</p>
      <ol class="flow">${f.steps.map((s) => `<li><div class="st-body"><h3>${esc(s.t)}</h3><p class="read">${esc(s.d)}</p><div class="st-meta"><span class="chip">Dokumen: ${esc(s.docs)}</span></div>
        ${s.r[st.role] ? `<p class="role-note"><b>${esc(ROLES.find((r) => r[0] === st.role)[1])}:</b> ${esc(s.r[st.role])}</p>` : ""}</div></li>`).join("")}</ol></section>
      <aside class="flow-side"><div class="panel"><h3>Pelajaran praktisi</h3><ul class="list">${f.lessons.map((l) => `<li class="read small">${esc(l)}</li>`).join("")}</ul></div>
      <div class="panel"><h3>Yang dicek analis</h3><ul class="flags">${f.check.map((c) => `<li class="ok">${esc(c)}</li>`).join("")}</ul></div>
      <div class="panel"><h3>Payung hukum umum</h3><p class="small read">UU Pasar Modal (UU 8/1995, diubah UU P2SK 4/2023), UU Perseroan Terbatas, peraturan OJK tentang penawaran umum, keterbukaan informasi, transaksi afiliasi & benturan kepentingan, pengambilalihan, serta peraturan pencatatan BEI. Untuk syariah: fatwa DSN-MUI terkait.</p></div></aside>
    </div>`;
    $$("[data-f]", main).forEach((b) => b.addEventListener("click", () => { st.id = b.dataset.f; RA.save(); draw(); }));
    $$("[data-role]", main).forEach((b) => b.addEventListener("click", () => { st.role = b.dataset.role; RA.save(); draw(); }));
  };
  draw();
}

window.RA_WHY = Object.fromEntries(WHY.map((w) => [w.id, w]));
window.EXTRA_ROUTES = window.EXTRA_ROUTES || [];
window.EXTRA_ROUTES.push(
  { id: "kenapa-penting", label: "Kenapa angka ini penting?", icon: "bulb", after: "kelas-nol", r: (m, ra) => { RA = ra; kenapa(m); } },
  { id: "jalur-aksi", label: "Jalur aksi korporasi", icon: "route", after: "kasus", r: (m, ra) => { RA = ra; jalur(m); } },
);
})();
