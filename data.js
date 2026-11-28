// Konten belajar CFA. Bobot ujian & daftar modul adalah ringkasan kurikulum terbaru;
// selalu cocokkan dengan topic outline resmi di cfainstitute.org sebelum ujian.

const TOPICS = [
  { id: "eth", name: "Ethical & Professional Standards", short: "Ethics", w: { 1: [15, 20], 2: [10, 15], 3: [10, 15] },
    modules: ["Ethics and Trust in the Investment Profession", "Code of Ethics and Standards of Professional Conduct", "Guidance for Standards I–VII", "Introduction to the Global Investment Performance Standards (GIPS)", "Ethics Application"] },
  { id: "qm", name: "Quantitative Methods", short: "Quant", w: { 1: [6, 9], 2: [5, 10], 3: null },
    modules: ["Rates and Returns", "Time Value of Money in Finance", "Statistical Measures of Asset Returns", "Probability Trees and Conditional Expectations", "Portfolio Mathematics", "Simulation Methods", "Estimation and Inference", "Hypothesis Testing", "Parametric and Non-Parametric Tests of Independence", "Simple Linear Regression", "Introduction to Big Data Techniques"] },
  { id: "eco", name: "Economics", short: "Economics", w: { 1: [6, 9], 2: [5, 10], 3: null },
    modules: ["Firms and Market Structures", "Understanding Business Cycles", "Fiscal Policy", "Monetary Policy", "Introduction to Geopolitics", "International Trade", "Capital Flows and the FX Market", "Exchange Rate Calculations"] },
  { id: "fsa", name: "Financial Statement Analysis", short: "FSA", w: { 1: [11, 14], 2: [10, 15], 3: null },
    modules: ["Introduction to Financial Statement Analysis", "Analyzing Income Statements", "Analyzing Balance Sheets", "Analyzing Statements of Cash Flows I", "Analyzing Statements of Cash Flows II", "Analysis of Inventories", "Analysis of Long-Term Assets", "Topics in Long-Term Liabilities and Equity", "Analysis of Income Taxes", "Financial Reporting Quality", "Financial Analysis Techniques", "Introduction to Financial Statement Modeling"] },
  { id: "ci", name: "Corporate Issuers", short: "Corporate", w: { 1: [6, 9], 2: [5, 10], 3: null },
    modules: ["Organizational Forms, Corporate Issuer Features, and Ownership", "Investors and Other Stakeholders", "Corporate Governance: Conflicts, Mechanisms, Risks, and Benefits", "Working Capital and Liquidity", "Capital Investments and Capital Allocation", "Capital Structure", "Business Models"] },
  { id: "eq", name: "Equity Investments", short: "Equity", w: { 1: [11, 14], 2: [10, 15], 3: null },
    modules: ["Market Organization and Structure", "Security Market Indexes", "Market Efficiency", "Overview of Equity Securities", "Company Analysis: Past and Present", "Industry and Competitive Analysis", "Company Analysis: Forecasting", "Equity Valuation: Concepts and Basic Tools"] },
  { id: "fi", name: "Fixed Income", short: "Fixed Income", w: { 1: [11, 14], 2: [10, 15], 3: null },
    modules: ["Fixed-Income Instrument Features", "Fixed-Income Cash Flows and Types", "Fixed-Income Issuance and Trading", "Fixed-Income Markets for Corporate Issuers", "Fixed-Income Markets for Government Issuers", "Fixed-Income Bond Valuation: Prices and Yields", "Yield and Yield Spread Measures for Fixed-Rate Bonds", "Yield and Yield Spread Measures for Floating-Rate Instruments", "The Term Structure of Interest Rates", "Interest Rate Risk and Return", "Yield-Based Bond Duration Measures and Properties", "Yield-Based Bond Convexity and Portfolio Properties", "Curve-Based and Empirical Fixed-Income Risk Measures", "Credit Risk", "Credit Analysis for Government Issuers", "Credit Analysis for Corporate Issuers", "Fixed-Income Securitization", "Asset-Backed Security Instrument and Market Features", "Mortgage-Backed Security Instrument and Market Features"] },
  { id: "der", name: "Derivatives", short: "Derivatives", w: { 1: [5, 8], 2: [5, 10], 3: null },
    modules: ["Derivative Instrument and Derivative Market Features", "Forward Commitment and Contingent Claim Features and Instruments", "Derivative Benefits, Risks, and Issuer and Investor Uses", "Arbitrage, Replication, and the Cost of Carry in Pricing Derivatives", "Pricing and Valuation of Forward Contracts", "Pricing and Valuation of Futures Contracts", "Pricing and Valuation of Interest Rate and Other Swaps", "Pricing and Valuation of Options", "Option Replication Using Put–Call Parity", "Valuing a Derivative Using a One-Period Binomial Model"] },
  { id: "alt", name: "Alternative Investments", short: "Alternatives", w: { 1: [7, 10], 2: [5, 10], 3: null },
    modules: ["Alternative Investment Features, Methods, and Structures", "Alternative Investment Performance and Returns", "Investments in Private Capital: Equity and Debt", "Real Estate and Infrastructure", "Natural Resources", "Hedge Funds", "Introduction to Digital Assets"] },
  { id: "pm", name: "Portfolio Management", short: "Portfolio", w: { 1: [8, 12], 2: [10, 15], 3: null },
    modules: ["Portfolio Management: An Overview", "Portfolio Risk and Return: Part I", "Portfolio Risk and Return: Part II", "Basics of Portfolio Planning and Construction", "The Behavioral Biases of Individuals", "Introduction to Risk Management"] },
];

// Level III (struktur core + pathway)
const L3_AREAS = [
  { id: "l3aa", name: "Asset Allocation", w: [15, 20] },
  { id: "l3pc", name: "Portfolio Construction", w: [15, 20] },
  { id: "l3pm", name: "Performance Measurement", w: [5, 10] },
  { id: "l3dr", name: "Derivatives & Risk Management", w: [10, 15] },
  { id: "l3eth", name: "Ethical & Professional Standards", w: [10, 15] },
  { id: "l3path", name: "Pathway pilihan: Portfolio Mgmt / Private Markets / Private Wealth", w: [30, 35] },
];

const FORMULAS = [
  { t: "qm", n: "Future value (majemuk diskret)", f: "FV = PV × (1 + r/m)<sup>m·N</sup>", note: "m = frekuensi compounding per tahun." },
  { t: "qm", n: "Continuous compounding", f: "FV = PV × e<sup>r·N</sup>", note: "EAR = e<sup>r</sup> − 1." },
  { t: "qm", n: "Effective annual rate", f: "EAR = (1 + r/m)<sup>m</sup> − 1", note: "Bandingkan suku bunga dengan frekuensi berbeda." },
  { t: "qm", n: "Geometric mean return", f: "R<sub>G</sub> = [(1+R<sub>1</sub>)(1+R<sub>2</sub>)…(1+R<sub>n</sub>)]<sup>1/n</sup> − 1", note: "Selalu ≤ arithmetic mean." },
  { t: "qm", n: "Sharpe ratio", f: "S = (R<sub>p</sub> − R<sub>f</sub>) / σ<sub>p</sub>", note: "Excess return per unit total risk." },
  { t: "qm", n: "Coefficient of variation", f: "CV = s / X̄", note: "Risiko per unit return; makin kecil makin baik." },
  { t: "qm", n: "Bayes' formula", f: "P(A|B) = P(B|A) × P(A) / P(B)", note: "Update probabilitas setelah info baru." },
  { t: "qm", n: "Korelasi", f: "ρ<sub>XY</sub> = Cov(X,Y) / (σ<sub>X</sub> σ<sub>Y</sub>)", note: "Range −1 sampai +1." },
  { t: "qm", n: "Uji t untuk mean", f: "t = (X̄ − μ<sub>0</sub>) / (s / √n)", note: "df = n − 1." },
  { t: "qm", n: "Slope regresi sederhana", f: "b̂<sub>1</sub> = Cov(X,Y) / Var(X)", note: "Intercept: b̂<sub>0</sub> = Ȳ − b̂<sub>1</sub>X̄." },
  { t: "eco", n: "Price elasticity of demand", f: "E<sub>p</sub> = %ΔQ<sub>d</sub> / %ΔP", note: "|E| > 1 elastis." },
  { t: "eco", n: "Fiscal multiplier", f: "1 / [1 − c(1 − t)]", note: "c = MPC, t = tarif pajak." },
  { t: "eco", n: "Forward rate (covered interest parity)", f: "F<sub>f/d</sub> = S<sub>f/d</sub> × (1 + i<sub>f</sub>·τ) / (1 + i<sub>d</sub>·τ)", note: "Mata uang dengan bunga lebih tinggi diperdagangkan forward discount." },
  { t: "fsa", n: "Current ratio", f: "Current assets / Current liabilities", note: "" },
  { t: "fsa", n: "Quick ratio", f: "(Cash + ST marketable securities + Receivables) / Current liabilities", note: "" },
  { t: "fsa", n: "DuPont 3 komponen", f: "ROE = (NI/Sales) × (Sales/Assets) × (Assets/Equity)", note: "Margin × turnover × leverage." },
  { t: "fsa", n: "Cash conversion cycle", f: "CCC = DSO + DOH − DPO", note: "" },
  { t: "fsa", n: "FCFF dari CFO", f: "FCFF = CFO + Int(1 − t) − FCInv", note: "Di IFRS, cek klasifikasi bunga dibayar (operasi atau pendanaan)." },
  { t: "fsa", n: "FCFE dari CFO", f: "FCFE = CFO − FCInv + Net borrowing", note: "Berlaku jika bunga dibayar masuk CFO. Banyak emiten IFRS menaruhnya di pendanaan — kurangi bunga×(1−t) dulu." },
  { t: "ci", n: "WACC", f: "WACC = w<sub>d</sub> r<sub>d</sub>(1 − t) + w<sub>p</sub> r<sub>p</sub> + w<sub>e</sub> r<sub>e</sub>", note: "Pakai bobot nilai pasar target." },
  { t: "ci", n: "NPV", f: "NPV = Σ CF<sub>t</sub> / (1 + r)<sup>t</sup> − CF<sub>0</sub>", note: "Terima proyek jika NPV > 0." },
  { t: "ci", n: "Degree of operating leverage", f: "DOL = %ΔEBIT / %ΔSales", note: "" },
  { t: "eq", n: "Gordon growth model", f: "V<sub>0</sub> = D<sub>1</sub> / (r − g)", note: "Hanya valid jika r > g." },
  { t: "eq", n: "Justified forward P/E", f: "P<sub>0</sub>/E<sub>1</sub> = (D<sub>1</sub>/E<sub>1</sub>) / (r − g)", note: "Payout ratio / (r − g)." },
  { t: "eq", n: "Sustainable growth rate", f: "g = b × ROE", note: "b = retention ratio." },
  { t: "eq", n: "CAPM", f: "E(R<sub>i</sub>) = R<sub>f</sub> + β<sub>i</sub>[E(R<sub>m</sub>) − R<sub>f</sub>]", note: "" },
  { t: "fi", n: "Harga obligasi", f: "P = Σ PMT / (1 + r)<sup>t</sup> + FV / (1 + r)<sup>N</sup>", note: "r = YTM per periode." },
  { t: "fi", n: "Modified duration", f: "ModDur = MacDur / (1 + r)", note: "r = yield per periode." },
  { t: "fi", n: "Perubahan harga (duration + convexity)", f: "%ΔP ≈ −ModDur × Δy + ½ × Convexity × (Δy)<sup>2</sup>", note: "" },
  { t: "fi", n: "Money duration & PVBP", f: "MoneyDur = ModDur × P<sub>full</sub>;  PVBP = (PV<sub>−</sub> − PV<sub>+</sub>) / 2", note: "PV dihitung pada yield ±1bp." },
  { t: "fi", n: "Expected loss", f: "EL = PD × LGD", note: "LGD = EAD × (1 − recovery rate)." },
  { t: "der", n: "Forward price (no-arbitrage)", f: "F<sub>0</sub>(T) = S<sub>0</sub>(1 + r)<sup>T</sup>", note: "Tambah biaya carry, kurangi benefit (dividen, coupon)." },
  { t: "der", n: "Put–call parity", f: "S<sub>0</sub> + p<sub>0</sub> = c<sub>0</sub> + X / (1 + r)<sup>T</sup>", note: "Fiduciary call = protective put." },
  { t: "der", n: "Binomial risk-neutral probability", f: "π = (1 + r − d) / (u − d)", note: "c<sub>0</sub> = [π c<sub>u</sub> + (1−π) c<sub>d</sub>] / (1 + r)." },
  { t: "alt", n: "Cap rate (real estate)", f: "Cap rate = NOI / Value", note: "Value = NOI / cap rate." },
  { t: "pm", n: "Varians portofolio 2 aset", f: "σ<sub>p</sub><sup>2</sup> = w<sub>1</sub><sup>2</sup>σ<sub>1</sub><sup>2</sup> + w<sub>2</sub><sup>2</sup>σ<sub>2</sub><sup>2</sup> + 2w<sub>1</sub>w<sub>2</sub>ρ<sub>12</sub>σ<sub>1</sub>σ<sub>2</sub>", note: "Diversifikasi bekerja saat ρ < 1." },
  { t: "pm", n: "Beta", f: "β<sub>i</sub> = Cov(R<sub>i</sub>, R<sub>m</sub>) / σ<sub>m</sub><sup>2</sup>", note: "" },
  { t: "pm", n: "Treynor & Jensen's alpha", f: "T = (R<sub>p</sub> − R<sub>f</sub>) / β<sub>p</sub>;  α = R<sub>p</sub> − [R<sub>f</sub> + β<sub>p</sub>(R<sub>m</sub> − R<sub>f</sub>)]", note: "" },
  { t: "pm", n: "M-squared", f: "M<sup>2</sup> = (R<sub>p</sub> − R<sub>f</sub>) × σ<sub>m</sub>/σ<sub>p</sub> − (R<sub>m</sub> − R<sub>f</sub>)", note: "Versi M² relatif terhadap pasar." },
];

const CARDS = [
  { t: "eth", q: "Ada berapa Standards of Professional Conduct, dan apa saja judulnya?", a: "Tujuh: I Professionalism, II Integrity of Capital Markets, III Duties to Clients, IV Duties to Employers, V Investment Analysis, Recommendations & Actions, VI Conflicts of Interest, VII Responsibilities as a CFA Member or Candidate." },
  { t: "eth", q: "Jika hukum lokal lebih longgar dari Code & Standards, mana yang diikuti?", a: "Ikuti yang lebih ketat. Jika hukum lebih ketat, ikuti hukum." },
  { t: "eth", q: "Standard II(A): kapan 'mosaic theory' boleh dipakai?", a: "Kesimpulan dibangun dari informasi publik ditambah informasi non-publik yang tidak material." },
  { t: "eth", q: "Prioritas transaksi menurut Standard VI(B)?", a: "Transaksi klien dan employer didahulukan sebelum transaksi pribadi (VI(B)). Klien didahulukan dari employer berdasarkan Standard III(A) Loyalty, Prudence, and Care." },
  { t: "eth", q: "Apa itu GIPS secara singkat?", a: "Standar sukarela global untuk menghitung dan menyajikan kinerja investasi secara adil dan lengkap, diterapkan di level firm." },
  { t: "qm", q: "Kapan arithmetic mean lebih tepat dari geometric mean?", a: "Untuk estimasi return satu periode ke depan. Geometric untuk compound return historis beberapa periode." },
  { t: "qm", q: "Type I vs Type II error?", a: "Type I: menolak H₀ yang benar (probabilitas = α). Type II: gagal menolak H₀ yang salah. Power = 1 − P(Type II)." },
  { t: "qm", q: "Apa arti R² di regresi sederhana?", a: "Proporsi variasi variabel dependen yang dijelaskan oleh variabel independen; sama dengan korelasi² di regresi sederhana." },
  { t: "qm", q: "Positive skew: urutan mean, median, mode?", a: "Mode < median < mean (ekor kanan panjang menarik mean ke atas)." },
  { t: "eco", q: "Ciri monopolistic competition?", a: "Banyak penjual, produk terdiferensiasi, hambatan masuk rendah, ada sedikit pricing power; jangka panjang laba ekonomi nol." },
  { t: "eco", q: "Bank sentral menaikkan policy rate. Efek umum ke mata uang domestik?", a: "Cenderung menguat (aliran modal masuk), ceteris paribus." },
  { t: "eco", q: "Fase business cycle saat inventory-to-sales ratio naik tajam?", a: "Akhir ekspansi menuju kontraksi: penjualan melambat sementara stok menumpuk." },
  { t: "fsa", q: "Saat harga naik, FIFO vs LIFO: mana yang memberi COGS lebih rendah?", a: "FIFO → COGS lebih rendah, laba & persediaan lebih tinggi. (LIFO tidak diizinkan di IFRS.)" },
  { t: "fsa", q: "Bunga yang dibayar di cash flow statement: IFRS vs US GAAP?", a: "US GAAP: operating. IFRS (IAS 7): operating atau financing (pilihan). Catatan: IFRS 18 / PSAK 118 yang berlaku 2027 mengubah aturan ini untuk sebagian besar entitas non-keuangan." },
  { t: "fsa", q: "Deferred tax liability muncul ketika…", a: "Taxable income < pretax income karena beda temporer (mis. depresiasi pajak lebih cepat); pajak dibayar nanti." },
  { t: "fsa", q: "Kapitalisasi biaya vs dibebankan: efek ke CFO?", a: "Kapitalisasi → CFO lebih tinggi (arus kas pindah ke investing), laba awal lebih tinggi." },
  { t: "ci", q: "Mengapa WACC pakai biaya utang setelah pajak?", a: "Bunga mengurangi pajak (tax shield), jadi biaya efektif utang = r_d × (1 − t)." },
  { t: "ci", q: "NPV vs IRR bertentangan untuk proyek mutually exclusive. Pilih yang mana?", a: "Ikuti NPV: langsung mengukur tambahan nilai bagi pemegang saham." },
  { t: "eq", q: "Tiga bentuk efficient market hypothesis?", a: "Weak (harga mencerminkan data harga historis), semi-strong (+ semua info publik), strong (+ info privat)." },
  { t: "eq", q: "Price-weighted index: saham mana paling berpengaruh?", a: "Saham dengan harga per lembar tertinggi, bukan kapitalisasi terbesar." },
  { t: "eq", q: "Kapan pakai P/B daripada P/E?", a: "Saat laba negatif atau sangat volatil, dan untuk perusahaan dengan aset likuid seperti bank." },
  { t: "fi", q: "Hubungan harga dan yield obligasi?", a: "Berlawanan arah dan konveks: harga naik lebih banyak saat yield turun dibanding turunnya harga saat yield naik dengan besar yang sama." },
  { t: "fi", q: "Obligasi diperdagangkan premium berarti…", a: "Coupon rate > YTM (market discount rate)." },
  { t: "fi", q: "Macaulay duration obligasi zero-coupon?", a: "Sama dengan sisa jatuh temponya." },
  { t: "fi", q: "Callable bond punya convexity…", a: "Negatif pada yield rendah (harga tertahan dekat call price)." },
  { t: "fi", q: "Empat C analisis kredit?", a: "Capacity, Collateral, Covenants, Character." },
  { t: "der", q: "Forward vs futures: dua perbedaan utama?", a: "Futures distandardisasi, diperdagangkan di bursa dan di-mark-to-market harian lewat clearinghouse; forward OTC dan custom dengan risiko counterparty." },
  { t: "der", q: "Nilai long forward di jatuh tempo?", a: "S_T − F₀(T)." },
  { t: "der", q: "Kenapa harga opsi naik saat volatilitas naik?", a: "Payoff asimetris: upside tak terbatas, downside terbatas pada premi." },
  { t: "alt", q: "Apa itu hurdle rate dan high-water mark di hedge fund?", a: "Hurdle: return minimum sebelum incentive fee. High-water mark: fee hanya atas keuntungan di atas nilai tertinggi sebelumnya." },
  { t: "alt", q: "J-curve di private equity?", a: "Return awal negatif (fee & biaya) lalu naik saat portofolio matang dan exit terjadi." },
  { t: "pm", q: "Systematic vs unsystematic risk: mana yang diberi kompensasi?", a: "Hanya systematic risk (tidak bisa didiversifikasi), diukur dengan beta." },
  { t: "pm", q: "Isi utama Investment Policy Statement (IPS)?", a: "Objectives (return & risk) dan constraints: liquidity, time horizon, tax, legal/regulatory, unique circumstances." },
  { t: "pm", q: "Cognitive error vs emotional bias?", a: "Cognitive: salah proses/olah info (lebih mudah dikoreksi). Emotional: dari perasaan/impuls (lebih sulit, sering diakomodasi)." },
  { t: "pm", q: "Kemiringan Capital Market Line?", a: "Sharpe ratio portofolio pasar: (E(R_m) − R_f) / σ_m." },
];

// Soal latihan orisinal, 3 opsi seperti format ujian.
const QUIZ = [
  { t: "qm", q: "Investasi Rp100 juta, 8% per tahun compounding kuartalan selama 2 tahun. Nilai akhirnya mendekati:", o: ["Rp116,6 juta", "Rp117,2 juta", "Rp116,0 juta"], a: 1, e: "100 × (1 + 0,08/4)^8 = 100 × 1,1717 ≈ Rp117,2 juta." },
  { t: "qm", q: "Return tahunan 10%, −5%, 20%. Geometric mean return mendekati:", o: ["7,8%", "8,3%", "8,0%"], a: 0, e: "(1,10 × 0,95 × 1,20)^(1/3) − 1 = 1,254^(1/3) − 1 ≈ 7,8%. Arithmetic mean = 8,3% (selalu ≥ geometric)." },
  { t: "qm", q: "Menurunkan tingkat signifikansi α dari 5% ke 1% (n tetap) akan:", o: ["Menurunkan peluang Type II error", "Menaikkan peluang Type II error", "Tidak mengubah power uji"], a: 1, e: "α lebih kecil = lebih sulit menolak H₀, jadi peluang gagal menolak H₀ yang salah (Type II) naik." },
  { t: "eth", q: "Analis mendengar info merger non-publik dari keluarga direktur, lalu membeli saham target. Standar yang paling jelas dilanggar:", o: ["III(B) Fair Dealing", "II(A) Material Nonpublic Information", "VI(A) Disclosure of Conflicts"], a: 1, e: "Bertransaksi atas dasar informasi material non-publik melanggar II(A)." },
  { t: "eth", q: "Menurut Standard VI(B), urutan prioritas transaksi adalah:", o: ["Employer, klien, pribadi", "Klien, employer, pribadi", "Klien, pribadi, employer"], a: 1, e: "VI(B): transaksi klien dan employer didahulukan sebelum transaksi pribadi. Urutan klien di atas employer berasal dari Standard III(A)." },
  { t: "eco", q: "Jika elastisitas harga permintaan −0,4, kenaikan harga akan:", o: ["Menaikkan total revenue", "Menurunkan total revenue", "Tidak mengubah total revenue"], a: 0, e: "Permintaan inelastis (|E| < 1): persentase penurunan kuantitas lebih kecil dari kenaikan harga." },
  { t: "fsa", q: "Saat harga naik dan persediaan stabil, dibanding FIFO, LIFO menghasilkan:", o: ["Gross margin lebih tinggi", "Persediaan akhir lebih rendah", "Pajak penghasilan lebih tinggi"], a: 1, e: "LIFO membebankan biaya terbaru ke COGS; persediaan akhir dinilai dengan biaya lama yang lebih rendah." },
  { t: "fsa", q: "Net profit margin 5%, asset turnover 1,6x, equity multiplier 2,5x. ROE:", o: ["20%", "8%", "12,5%"], a: 0, e: "DuPont: 5% × 1,6 × 2,5 = 20%." },
  { t: "ci", q: "Target bobot 40% utang (r_d 8%), 60% ekuitas (r_e 14%), tarif pajak 25%. WACC:", o: ["11,6%", "10,8%", "10,2%"], a: 1, e: "0,4 × 8% × 0,75 + 0,6 × 14% = 2,4% + 8,4% = 10,8%." },
  { t: "eq", q: "D₀ = 2.000, g = 5%, r = 12%. Nilai saham menurut Gordon growth:", o: ["28.571", "30.000", "40.000"], a: 1, e: "D₁ = 2.100; V₀ = 2.100 / (0,12 − 0,05) = 30.000." },
  { t: "eq", q: "Pada price-weighted index, pengaruh terbesar dimiliki saham dengan:", o: ["Kapitalisasi pasar terbesar", "Harga per lembar tertinggi", "Free float terbesar"], a: 1, e: "Bobot sebanding dengan harga per lembar." },
  { t: "fi", q: "Obligasi coupon 6% dengan YTM 7% diperdagangkan:", o: ["Di atas par (premium)", "Di par", "Di bawah par (discount)"], a: 2, e: "Coupon < yield pasar → harga di bawah par." },
  { t: "fi", q: "ModDur 6,0, convexity 50. Yield naik 100bp. Perkiraan perubahan harga:", o: ["−5,75%", "−6,25%", "−6,00%"], a: 0, e: "−6,0 × 0,01 + ½ × 50 × 0,01² = −6,0% + 0,25% = −5,75%." },
  { t: "der", q: "S₀ = 100, r = 4% per tahun, tanpa biaya carry. Forward 1 tahun no-arbitrage:", o: ["96,00", "104,00", "100,00"], a: 1, e: "F₀ = 100 × 1,04 = 104." },
  { t: "der", q: "Put–call parity: fiduciary call setara dengan:", o: ["Protective put", "Covered call", "Short straddle"], a: 0, e: "c₀ + X/(1+r)^T = S₀ + p₀: call + bond = saham + put." },
  { t: "alt", q: "Properti dengan NOI Rp1,2 miliar dan cap rate 8% bernilai:", o: ["Rp9,6 miliar", "Rp15 miliar", "Rp12 miliar"], a: 1, e: "Value = NOI / cap rate = 1,2 / 0,08 = Rp15 miliar." },
  { t: "pm", q: "Dua aset bobot 50/50, σ masing-masing 20%, korelasi 0. Standar deviasi portofolio mendekati:", o: ["20,0%", "10,0%", "14,1%"], a: 2, e: "σ² = 0,25 × 0,04 × 2 = 0,02 → σ ≈ 14,1%." },
  { t: "pm", q: "Investor menahan saham rugi terlalu lama agar tidak 'merealisasikan' kerugian. Bias ini:", o: ["Loss aversion", "Anchoring", "Availability"], a: 0, e: "Loss aversion (bias emosional) — rasa sakit rugi lebih besar dari senangnya untung." },
];

const RESOURCES = [
  { g: "Resmi dari CFA Institute", items: [
    { n: "CFA Program — halaman utama", u: "https://www.cfainstitute.org/programs/cfa-program", d: "Jadwal ujian, biaya, syarat pendaftaran." },
    { n: "Exam topic outlines & bobot", u: "https://www.cfainstitute.org/programs/cfa-program/candidate-resources", d: "Sumber kebenaran untuk bobot topik dan daftar learning module." },
    { n: "Learning Ecosystem", u: "https://www.cfainstitute.org/programs/cfa-program/candidate-resources", d: "Kurikulum resmi, practice question, dan mock exam — sudah termasuk saat kamu mendaftar ujian." },
    { n: "Code of Ethics & Standards", u: "https://www.cfainstitute.org/standards/professionals/code-ethics-standards", d: "Teks lengkap Code & Standards, gratis dibaca." },
  ]},
  { g: "Gratis untuk fondasi", items: [
    { n: "Khan Academy — Finance & Capital Markets", u: "https://www.khanacademy.org/economics-finance-domain/core-finance", d: "Bunga, saham, obligasi, opsi — penjelasan visual." },
    { n: "Khan Academy — Statistics & Probability", u: "https://www.khanacademy.org/math/statistics-probability", d: "Bekal Quant: distribusi, hypothesis testing, regresi." },
    { n: "Khan Academy — Macroeconomics", u: "https://www.khanacademy.org/economics-finance-domain/macroeconomics", d: "Kebijakan moneter & fiskal, kurs." },
    { n: "MIT OpenCourseWare 15.401 Finance Theory I", u: "https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/", d: "Kuliah MIT gratis: valuation, risk & return, CAPM." },
    { n: "IFRS Foundation — Standards", u: "https://www.ifrs.org/issued-standards/list-of-standards/", d: "Rujukan akuntansi untuk FSA." },
  ]},
  { g: "Data & latihan", items: [
    { n: "FRED (Federal Reserve)", u: "https://fred.stlouisfed.org/", d: "Data makro gratis untuk melatih intuisi ekonomi." },
    { n: "Bank Indonesia — Statistik", u: "https://www.bi.go.id/id/statistik/default.aspx", d: "Data suku bunga & kurs Indonesia." },
    { n: "IDX — Laporan keuangan emiten", u: "https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan", d: "Latih rasio FSA pakai laporan perusahaan sungguhan." },
  ]},
];

// ===== Karier & interview analis (sekuritas / MI / IB) =====
const ROLES = [
  { n: "Equity Research Analyst", where: "Sekuritas (riset), buy-side MI", day: "Model keuangan emiten, update laporan kuartalan, menulis initiation note & earnings note, pitch ke sales & klien institusi.", skills: "FSA, valuasi (DCF, multiples), industri, menulis ringkas.", cfa: "Equity, FSA, Corporate Issuers, Ethics." },
  { n: "Fixed Income / Credit Analyst", where: "Sekuritas (DCM/riset FI), MI pendapatan tetap, bank, lembaga pemeringkat", day: "Analisis kemampuan bayar penerbit, covenant, rating, spread; pantau kurva SUN & obligasi korporasi.", skills: "Cash flow, leverage & coverage, duration, yield curve, struktur obligasi/sukuk.", cfa: "Fixed Income, FSA, Economics." },
  { n: "Investment Banking (ECM / DCM)", where: "Divisi IB sekuritas / penjamin emisi", day: "IPO, rights issue, penerbitan obligasi: due diligence, valuasi, menyusun prospektus, bookbuilding, koordinasi OJK/BEI.", skills: "Valuasi, modeling, dokumen prospektus, stamina detail.", cfa: "Corporate Issuers, Equity, FI, FSA, Ethics." },
  { n: "Portfolio Manager / Analis MI", where: "Manajer investasi (reksa dana, DPK)", day: "Alokasi aset, pilih saham/obligasi, kelola risiko & benchmark, laporan kinerja.", skills: "Portfolio theory, asset allocation, performance attribution.", cfa: "Portfolio Mgmt (inti Level III), semua topik." },
  { n: "Sales / Dealer / Trader", where: "Sekuritas (institutional & retail), treasury bank", day: "Eksekusi order, market color harian, relasi klien, ide trading.", skills: "Pasar, komunikasi, cepat ambil keputusan.", cfa: "Equity, FI, Derivatives, Ethics." },
  { n: "Risk Analyst", where: "Bank, MI, sekuritas, asuransi", day: "VaR, stress test, limit, risiko kredit & pasar.", skills: "Quant, statistik, derivatif.", cfa: "Quant, Derivatives, FI, PM." },
];

const LICENSES = [
  { n: "WPPE", d: "Wakil Perantara Pedagang Efek — izin perorangan OJK untuk kegiatan broker/dealer." },
  { n: "WPEE", d: "Wakil Penjamin Emisi Efek — untuk kegiatan underwriting (IPO, obligasi)." },
  { n: "WMI", d: "Wakil Manajer Investasi — untuk mengelola portofolio di manajer investasi." },
];

// Bank pertanyaan interview + kerangka jawaban (ditulis ulang, bukan kutipan)
const INTERVIEW = [
  { c: "Akuntansi", q: "Jelaskan bagaimana tiga laporan keuangan saling terhubung.", a: "Laba bersih dari laporan laba rugi menjadi baris pertama CFO di laporan arus kas dan menambah laba ditahan di neraca. Arus kas mengubah saldo kas di neraca. Capex menambah aset tetap; depresiasi mengurangi aset tetap, mengurangi laba, lalu ditambahkan kembali di CFO." },
  { c: "Akuntansi", q: "Depresiasi naik Rp10 (pajak 25%). Apa efeknya ke tiga laporan?", a: "Laba rugi: EBIT −10, laba bersih −7,5. Arus kas: laba −7,5, depresiasi +10 → kas +2,5. Neraca: kas +2,5, aset tetap −10 → aset −7,5; ekuitas (laba ditahan) −7,5. Seimbang." },
  { c: "Valuasi", q: "Walk me through a DCF.", a: "Proyeksikan unlevered FCF 5–10 tahun (EBIT×(1−t) + D&A − capex − ΔNWC). Hitung terminal value (Gordon growth atau exit multiple). Diskon semua ke hari ini dengan WACC → enterprise value. Kurangi net debt (dan tambah aset non-operasi) → equity value, bagi jumlah saham → nilai per saham. Selalu tunjukkan sensitivitas WACC × g." },
  { c: "Valuasi", q: "Enterprise value vs equity value?", a: "EV = nilai bisnis operasi untuk semua penyedia modal; Equity value = bagian pemegang saham. EV ≈ equity value + utang + preferred + minority interest − kas. Multiple berbasis EV (EV/EBITDA) dipasangkan dengan metrik sebelum bunga; P/E dengan laba setelah bunga." },
  { c: "Valuasi", q: "Kapan P/E tidak cocok? Apa alternatifnya untuk bank Indonesia?", a: "P/E bermasalah jika laba negatif/siklikal atau beda struktur modal. Untuk bank, pakai P/BV dikaitkan dengan ROE (justified P/BV = (ROE − g)/(r − g)), plus cek NIM, cost of credit, CASA, LDR, NPL & coverage." },
  { c: "Valuasi", q: "Bagaimana kamu menentukan cost of equity untuk emiten IDX?", a: "CAPM: Rf dari yield SUN 10 tahun (Rupiah), beta dari regresi terhadap IHSG atau beta peer yang di-unlever/relever, equity risk premium Indonesia (sumber umum: Damodaran). Jelaskan asumsi dan uji sensitivitasnya." },
  { c: "Fixed income", q: "Yield naik, apa yang terjadi pada harga obligasi dan kenapa?", a: "Harga turun karena arus kas tetap didiskon dengan tingkat lebih tinggi. Besarnya ≈ −ModDur × Δy, dengan koreksi convexity positif. Obligasi tenor panjang & kupon rendah lebih sensitif." },
  { c: "Fixed income", q: "Bagaimana kamu menganalisis kredit penerbit obligasi korporasi?", a: "4C: capacity (EBITDA/interest, debt/EBITDA, FFO/debt, DSCR), collateral, covenants (batas leverage, negative pledge), character (manajemen, rekam jejak). Ditambah industri, likuiditas & jadwal jatuh tempo, struktur (senior/subordinated), rating PEFINDO/Fitch Indonesia, dan spread vs SUN." },
  { c: "Fixed income", q: "Apa itu kurva yield terbalik dan maknanya?", a: "Yield tenor pendek > tenor panjang. Biasanya pasar memperkirakan suku bunga turun ke depan (perlambatan ekonomi), sering dianggap sinyal resesi, tapi bukan kepastian." },
  { c: "Pasar modal Indonesia", q: "Jelaskan tahapan IPO di Indonesia.", a: "Persiapan (audit, tata kelola, tunjuk penjamin emisi, legal, KJPP) → pernyataan pendaftaran ke OJK & permohonan pencatatan ke BEI → izin publikasi prospektus ringkas → bookbuilding (lewat e-IPO) & penentuan harga → pernyataan efektif OJK → masa penawaran umum → penjatahan → pencatatan & perdagangan di BEI." },
  { c: "Pasar modal Indonesia", q: "Apa saja yang kamu cek pertama di prospektus IPO?", a: "Penggunaan dana (ekspansi vs bayar utang vs divestasi pemegang saham lama), struktur penawaran & dilusi, valuasi vs peer (P/E, EV/EBITDA), kualitas laba 3 tahun, transaksi pihak berelasi, faktor risiko, lock-up pemegang saham lama, kualitas penjamin emisi, dan rencana dividen." },
  { c: "Pasar modal Indonesia", q: "Bedanya penjaminan full commitment dan best effort?", a: "Full commitment: penjamin emisi wajib membeli sisa efek yang tidak terjual (risiko di underwriter). Best effort: penjamin hanya berusaha menjual, sisa tidak wajib dibeli." },
  { c: "Pitch", q: "Pitch satu saham ke kami dalam 2 menit.", a: "Kerangka: (1) rekomendasi & target harga + upside, (2) 2–3 tesis utama yang belum dihargai pasar, (3) valuasi & asumsi kunci, (4) katalis dengan timeline, (5) risiko utama & apa yang membuatmu salah. Tutup dengan satu kalimat kenapa sekarang." },
  { c: "Pitch", q: "Sektor apa yang menurutmu menarik di Indonesia sekarang, dan kenapa?", a: "Siapkan satu sektor dengan data: driver makro (suku bunga BI, kurs, konsumsi), posisi siklus, 2 emiten favorit + 1 yang dihindari, dan risiko. Interviewer menilai proses berpikir, bukan jawaban benar." },
  { c: "Behavioral", q: "Kenapa kamu ambil CFA dan apa yang sudah kamu pelajari?", a: "Hubungkan dengan pengalaman nyata (mis. pernah terlibat menyusun prospektus/obligasi) → sadar butuh fondasi valuasi & etika → contoh konkret topik CFA yang langsung terpakai. Tunjukkan progres terukur (level, jam belajar, skor mock)." },
  { c: "Behavioral", q: "Ceritakan saat analisismu ternyata salah.", a: "Pakai STAR: situasi, asumsi yang kamu pegang, apa yang terjadi, apa yang kamu ubah di proses (mis. menambah skenario downside, cek sensitivitas). Interviewer cari kejujuran & perbaikan proses." },
  { c: "Etika", q: "Kamu dapat info material non-publik dari teman di emiten. Apa yang kamu lakukan?", a: "Jangan bertransaksi atau menyebarkan (CFA Standard II(A), juga UU Pasar Modal soal insider trading). Laporkan ke compliance, minta saham itu dimasukkan restricted list bila perlu." },
];

const PITCH_TEMPLATE = [
  ["Rekomendasi", "BUY / HOLD / SELL, target harga 12 bulan, upside %."],
  ["Tesis 1–3", "Apa yang pasar lewatkan? Didukung angka (pertumbuhan, margin, ROE)."],
  ["Valuasi", "DCF + multiples vs peer; asumsi WACC, g, margin; sensitivitas."],
  ["Katalis", "Laporan kuartal, ekspansi, regulasi, aksi korporasi — dengan perkiraan waktu."],
  ["Risiko", "3 risiko utama + indikator yang kamu pantau; kapan tesis batal."],
  ["Ringkasan", "Satu kalimat: kenapa saham ini, kenapa sekarang."],
];

const PROSPECTUS_CHECK = [
  "Penggunaan dana: berapa % untuk ekspansi produktif vs bayar utang vs pemegang saham lama yang divestasi",
  "Struktur penawaran: jumlah saham baru, % dilusi, rentang harga bookbuilding",
  "Valuasi tersirat: P/E, EV/EBITDA, P/BV vs emiten sejenis di BEI",
  "Kualitas laba 3 tahun: pertumbuhan, margin, CFO vs laba bersih, piutang & persediaan",
  "Utang & covenant: jatuh tempo, rasio leverage, jaminan",
  "Transaksi pihak berelasi & tata kelola: komisaris independen, komite audit",
  "Faktor risiko utama (baca, jangan dilewati)",
  "Lock-up pemegang saham lama & rencana kebijakan dividen",
  "Penjamin emisi: full commitment atau best effort, rekam jejak IPO sebelumnya",
  "Pendapat KJPP / penilai (jika ada) dan opini auditor",
];

const CREDIT_CHECK = [
  "Debt/EBITDA dan Net debt/EBITDA — tren 3–5 tahun",
  "EBITDA/Interest (interest coverage) dan DSCR",
  "FFO/Debt, CFO setelah capex",
  "Profil jatuh tempo vs kas & akses pendanaan (refinancing risk)",
  "Covenant: batas leverage, negative pledge, change of control",
  "Seniority & jaminan; struktur sukuk bila syariah",
  "Rating PEFINDO / Fitch Indonesia & outlook",
  "Spread terhadap SUN tenor sama vs obligasi peer dengan rating sama",
  "Risiko kurs: utang USD vs pendapatan Rupiah",
  "Kualitas pemegang saham & dukungan grup/pemerintah (BUMN)",
];

// Pelajaran dari pengalaman kandidat (ringkasan parafrase, sumber ditautkan)
const LESSONS = [
  { t: "Latihan soal sejak hari pertama", d: "Banyak kandidat yang lulus bilang kuncinya bukan membaca teori sampai tuntas, tapi baca sekali lalu langsung kerjakan soal, dan ulangi.", src: "Quora — strategi CFA Level 1 sambil kerja", u: "https://www.quora.com/What-is-the-best-study-strategy-for-CFA-Level-1-while-working-full-time" },
  { t: "Konsisten > maraton", d: "Pola umum orang kantoran: 1–2 jam di hari kerja, sesi panjang di akhir pekan. Total sekitar 300 jam, atau ±10 jam/minggu selama 8 bulan.", src: "Quora — apakah 8 bulan cukup", u: "https://www.quora.com/Are-8-months-enough-for-the-CFA-level-1" },
  { t: "Jangan resign untuk belajar", d: "Kandidat yang sudah charterholder menyarankan CFA dikerjakan sambil kerja; keluar kerja jarang sepadan.", src: "Alpha Architect — How to crush the CFA exams", u: "https://alphaarchitect.com/how-to-crush-the-cfa-exams-on-your-first-attempt-part-i/" },
  { t: "Mock resmi paling mirip ujian asli", d: "Beberapa kandidat menilai mock exam resmi CFA Institute paling mendekati gaya soal ujian; soal pihak ketiga kadang lebih sulit tanpa perlu.", src: "UWorld — insights before the CFA exam", u: "https://finance.uworld.com/blog/cfa/insights-needed-before-the-cfa-exam/" },
  { t: "Rencana mundur, target ±70% di mock", d: "CFA Institute menyarankan menyusun rencana mundur dari tanggal ujian. Komunitas kandidat sering memakai skor ±70% di mock sebagai patokan siap — CFA Institute tidak mengumumkan nilai lulus resmi.", src: "CFA Institute — tips passing Level I", u: "https://www.cfainstitute.org/discover/tips-for-passing-cfa-program-level-i-exam" },
  { t: "Sisihkan beberapa minggu terakhir untuk mock", d: "Kandidat yang belajar cepat menyisakan berminggu-minggu hanya untuk mock exam berwaktu dan membahas kesalahan.", src: "Medium — Susan Shu, study plan", u: "https://medium.com/@susan_shu/how-i-passed-the-cfa-level-1-exam-in-6-weeks-a-study-plan-bc1b9e02ec5e" },
  { t: "Catat kesalahan (error log)", d: "Simpan setiap soal salah: topik, kenapa salah (konsep / hitungan / baca soal). Ulangi log ini tiap minggu.", src: "Quora — strategi lulus sambil kerja", u: "https://www.quora.com/What-are-the-best-strategies-to-pass-the-CFA-while-working-full-time" },
  { t: "Ethics jangan ditaruh terakhir saja", d: "Ada yang menyarankan Ethics di akhir agar segar, ada yang menyebar sepanjang jadwal. Kompromi: pelajari awal, ulangi di bulan terakhir.", src: "Quora — urutan belajar Level 1", u: "https://www.quora.com/What-is-the-best-order-to-study-CFA-level-1-I-know-that-ethics-should-be-last" },
  { t: "Fondasi dulu, bukan hafalan", d: "Kandidat dengan skor tinggi menekankan memahami konsep agar review cepat, alih-alih menghafal ribuan detail.", src: "CFA Institute — tips passing Level I (2)", u: "https://www.cfainstitute.org/discover/tips-for-passing-cfa-program-level-i-exam-2" },
  { t: "Pass rate rendah — siapkan diri", d: "Rata-rata kelulusan Level I sekitar 40-an persen dalam satu dekade terakhir. Mulai minimal 4–6 bulan sebelum ujian.", src: "Rankia Indonesia — CFA", u: "https://rankia.id/chartered-financial-analyst-1/" },
];

const VIDEOS = [
  { n: "IFT (Irfanullah Financial Training)", d: "Video per topik Level I gratis di YouTube, kuat di Ethics, Quant, FSA.", u: "https://www.youtube.com/results?search_query=IFT+CFA+Level+I" },
  { n: "Mark Meldrum", d: "Penjelasan konsep mendalam; banyak video Level I gratis.", u: "https://www.youtube.com/results?search_query=Mark+Meldrum+CFA+Level+1" },
  { n: "AnalystPrep", d: "Video Level I gratis per learning module.", u: "https://www.youtube.com/results?search_query=AnalystPrep+CFA+Level+1" },
  { n: "FinQuiz — playlist Level I", d: "Playlist kursus Level I lengkap di YouTube.", u: "https://www.finquiz.com/cfa-level-1-full-course-playlist/" },
  { n: "300hours", d: "Artikel gratis: perubahan kurikulum, pass rate, strategi.", u: "https://300hours.com/cfa-curriculum-changes-2027/" },
];

// ===== Studi kasus (perusahaan FIKTIF, angka dibuat konsisten untuk latihan) =====
const CASES = [
  {
    id: "spn", name: "PT Sinar Pangan Nusantara Tbk", sector: "Konsumer (makanan kemasan)", unit: "Rp miliar", focus: "FSA · rasio · kualitas laba",
    brief: "Emiten makanan kemasan tumbuh 15% tahun ini. Manajemen bilang 'kualitas pertumbuhan sangat sehat'. Kamu analis yang harus menguji klaim itu.",
    tables: [
      { title: "Laba rugi", cols: ["2024", "2025"], rows: [["Pendapatan", 10000, 11500], ["Beban pokok", -6800, -7935], ["Laba kotor", 3200, 3565], ["Beban usaha", -1700, -1955], ["EBIT", 1500, 1610], ["Beban bunga", -100, -150], ["Laba sebelum pajak", 1400, 1460], ["Pajak (22%)", -308, -321.2], ["Laba bersih", 1092, 1138.8], ["D&A (catatan)", 400, 450]] },
      { title: "Neraca (akhir tahun)", cols: ["2024", "2025"], rows: [["Kas", 900, 795.8], ["Piutang usaha", 1100, 1575], ["Persediaan", 1450, 1740], ["Aset tetap", 4550, 5000], ["Total aset", 8000, 9110.8], ["Utang usaha", 1150, 1305], ["Utang bank jangka pendek", 300, 500], ["Utang jangka panjang", 1300, 1500], ["Ekuitas", 5250, 5805.8]] },
      { title: "Arus kas 2025", cols: ["2025"], rows: [["Arus kas operasi (CFO)", 979], ["Capex", -900], ["Dividen dibayar", -583]] },
    ],
    qs: [
      { q: "Gross profit margin 2025 adalah:", o: ["32,0%", "31,0%", "29,4%"], a: 1, e: "3.565 / 11.500 = 31,0% (turun dari 32,0%)." },
      { q: "Cash conversion cycle 2025 (pakai saldo akhir, 365 hari) mendekati:", o: ["70 hari", "130 hari", "50 hari"], a: 0, e: "DSO = 1.575/11.500×365 ≈ 50; DOH = 1.740/7.935×365 ≈ 80; DPO = 1.305/7.935×365 ≈ 60. CCC = 50 + 80 − 60 = 70 hari." },
      { q: "Piutang naik 43% sementara pendapatan naik 15%. Interpretasi paling tepat:", o: ["Tanda efisiensi penagihan", "Red flag: kredit ke distributor dilonggarkan atau pengakuan pendapatan agresif", "Tidak relevan karena laba bersih naik"], a: 1, e: "Piutang tumbuh jauh lebih cepat dari penjualan → DSO memburuk (40 → 50 hari). Perlu dicek kebijakan kredit, channel stuffing, dan umur piutang." },
      { q: "Net debt / EBITDA 2025:", o: ["0,58x", "0,97x", "1,21x"], a: 0, e: "Net debt = 500 + 1.500 − 800 = 1.200; EBITDA = 1.610 + 450 = 2.060 → 0,58x. Leverage rendah." },
      { q: "Free cash flow (CFO − capex) dibanding dividen 2025 menunjukkan:", o: ["Dividen sepenuhnya didanai FCF", "Dividen melebihi FCF; selisih ditutup dari kas & utang baru", "FCF negatif"], a: 1, e: "FCF = 979 − 900 = 79, jauh di bawah dividen 583. Selisihnya ditutup utang baru 400 dan kas yang turun ±100. CFO ÷ laba bersih hanya 0,86 — laba tidak sepenuhnya menjadi kas, sejalan dengan piutang & persediaan yang membengkak." },
      { q: "ROE 2025 (pakai ekuitas akhir) dan dekomposisi DuPont-nya:", o: ["19,6% = 9,9% × 1,26 × 1,57", "21,7% = 9,9% × 1,40 × 1,57", "12,5% = 9,9% × 1,26 × 1,00"], a: 0, e: "NPM = 1.138,8/11.500 = 9,9%; asset turnover = 11.500/9.110,8 = 1,26x; equity multiplier = 9.110,8/5.805,8 = 1,57x → 19,6%." },
    ],
  },
  {
    id: "bank", name: "PT Bank Arunika Tbk", sector: "Perbankan", unit: "Rp triliun", focus: "Analisis bank · P/BV · valuasi",
    brief: "Bank menengah dengan kapitalisasi pasar Rp80 triliun. Head of research minta pendapatmu: mahal atau murah?",
    tables: [
      { title: "Data kunci 2025", cols: ["Nilai"], rows: [["Kredit", 200], ["Dana pihak ketiga (DPK)", 240], ["— di antaranya CASA", 150], ["Rata-rata aset produktif", 260], ["Pendapatan bunga bersih (NII)", 16], ["Kredit bermasalah (NPL gross)", 5], ["Cadangan kerugian kredit", 7.5], ["Laba bersih", 8], ["Ekuitas", 50], ["Kapitalisasi pasar", 80]] },
    ],
    qs: [
      { q: "NIM bank ini mendekati:", o: ["6,2%", "8,0%", "6,7%"], a: 0, e: "NIM = NII / rata-rata aset produktif = 16/260 = 6,15%." },
      { q: "Loan-to-deposit ratio (LDR) dan CASA ratio:", o: ["83% dan 63%", "120% dan 75%", "83% dan 75%"], a: 0, e: "LDR = 200/240 = 83,3%. CASA = 150/240 = 62,5%." },
      { q: "NPL ratio dan NPL coverage:", o: ["2,5% dan 150%", "2,1% dan 67%", "2,5% dan 67%"], a: 0, e: "NPL = 5/200 = 2,5%. Coverage = cadangan/NPL = 7,5/5 = 150%." },
      { q: "Dengan cost of equity 13% dan g jangka panjang 6%, justified P/BV adalah… dan saham ini:", o: ["1,43x — sedikit mahal (pasar 1,6x)", "2,29x — murah", "1,60x — wajar"], a: 0, e: "ROE = 8/50 = 16%. Justified P/BV = (16% − 6%)/(13% − 6%) = 1,43x vs P/BV pasar 80/50 = 1,6x → premium ±12%, butuh alasan (mis. ROE naik)." },
    ],
  },
  {
    id: "coal", name: "PT Batu Hitam Energi Tbk", sector: "Batu bara (siklikal, laporan dalam USD)", unit: "USD juta", focus: "Siklus · EV/EBITDA · risiko kurs",
    brief: "Saat harga batu bara di puncak (2023), saham ini terlihat sangat murah di EV/EBITDA. Dua tahun kemudian harga komoditas turun. Klien ritel bertanya: kenapa saham 'murah' itu malah turun, dan apakah sekarang waktunya beli?",
    tables: [
      { title: "Data", cols: ["2023 (puncak)", "2025"], rows: [["Pendapatan", 2000, 1100], ["EBITDA", 500, 200], ["Utang (USD)", 300, 300], ["Kas", 50, 50], ["Kapitalisasi pasar", 1000, 700]] },
      { title: "Catatan", cols: ["Nilai"], rows: [["EBITDA rata-rata siklus (estimasi analis)", 250]] },
    ],
    qs: [
      { q: "EV/EBITDA saat puncak 2023:", o: ["2,5x", "2,0x", "3,0x"], a: 0, e: "EV = 1.000 + 300 − 50 = 1.250; /500 = 2,5x." },
      { q: "EV/EBITDA 2025 dengan EBITDA aktual dan dengan EBITDA rata-rata siklus:", o: ["4,75x dan 3,8x", "3,8x dan 4,75x", "4,75x dan 2,5x"], a: 0, e: "EV 2025 = 700 + 300 − 50 = 950. 950/200 = 4,75x; 950/250 = 3,8x." },
      { q: "Pelajaran utama untuk emiten siklikal:", o: ["Multiple rendah di puncak siklus sering jebakan; normalisasi laba ke rata-rata siklus", "Selalu beli saat P/E paling rendah", "EV/EBITDA tidak bisa dipakai untuk komoditas"], a: 0, e: "Di puncak, laba tinggi membuat multiple tampak murah (value trap). Gunakan mid-cycle earnings dan skenario harga komoditas." },
      { q: "Net debt/EBITDA naik dari 0,5x ke 1,25x. Risiko kurs bagi investor Rupiah jika Rupiah melemah:", o: ["Nilai Rupiah laba & utang sama-sama naik; karena pendapatan USD, natural hedge", "Rugi kurs besar karena pendapatan Rupiah", "Tidak ada efek apa pun"], a: 0, e: "Pendapatan dan utang sama-sama USD → natural hedge. Risiko kurs lebih besar bagi emiten berpendapatan Rupiah tapi utang USD." },
    ],
  },
  {
    id: "bond", name: "PT Lintas Data Infrastruktur Tbk", sector: "Menara & fiber (penerbit obligasi)", unit: "Rp miliar", focus: "Analisis kredit · covenant · duration",
    brief: "Emiten berencana menerbitkan Obligasi Berkelanjutan I Rp1.000 miliar tenor 5 tahun, kupon 8,5%, untuk capex fiber. Kamu analis kredit di MI pendapatan tetap.",
    tables: [
      { title: "Sebelum penerbitan (2025)", cols: ["Nilai"], rows: [["EBITDA", 1200], ["Beban bunga", 300], ["Total utang", 4200], ["Kas", 600], ["Covenant: net debt/EBITDA maksimum", "3,50x"], ["Yield SUN 5 tahun", "6,50%"], ["Modified duration obligasi baru", 4.1]] },
    ],
    qs: [
      { q: "Net debt/EBITDA dan interest coverage sebelum penerbitan:", o: ["3,0x dan 4,0x", "3,5x dan 4,0x", "3,0x dan 2,5x"], a: 0, e: "(4.200 − 600)/1.200 = 3,0x; 1.200/300 = 4,0x." },
      { q: "Jika seluruh dana Rp1.000 miliar habis untuk capex dan EBITDA tahun depan hanya naik Rp100 miliar, net debt/EBITDA menjadi:", o: ["3,54x — melanggar covenant", "2,77x — aman", "3,31x — aman"], a: 0, e: "(3.600 + 1.000)/1.300 = 3,54x > 3,50x. Covenant breach → risiko kredit naik; tanyakan rencana ramp-up EBITDA & opsi equity." },
      { q: "Spread kupon terhadap SUN tenor sama:", o: ["200 bp", "150 bp", "85 bp"], a: 0, e: "8,50% − 6,50% = 2,00% = 200 bp." },
      { q: "Spread melebar 50 bp setelah penerbitan. Perkiraan perubahan harga obligasi:", o: ["−2,05%", "−4,10%", "−0,50%"], a: 0, e: "−ModDur × Δy = −4,1 × 0,005 = −2,05% (abaikan convexity)." },
    ],
  },
  {
    id: "ipo", name: "PT Kopi Senja Nusantara Tbk (IPO)", sector: "F&B ritel — penawaran umum perdana", unit: "Rp", focus: "Membaca prospektus · dilusi · valuasi",
    brief: "Ringkasan prospektus: perusahaan punya 800 juta saham sebelum IPO, menawarkan 200 juta saham baru di Rp500. Laba bersih 2025 Rp25 miliar. P/E rata-rata peer F&B di BEI 15x. Penggunaan dana: 60% buka gerai baru, 30% bayar utang bank, 10% modal kerja.",
    tables: [
      { title: "Struktur penawaran", cols: ["Nilai"], rows: [["Saham sebelum IPO", "800 juta"], ["Saham baru ditawarkan", "200 juta"], ["Harga penawaran", "Rp500"], ["Laba bersih 2025", "Rp25 miliar"], ["P/E peer", "15x"]] },
    ],
    qs: [
      { q: "Dana yang dihimpun dan kapitalisasi pasar setelah IPO:", o: ["Rp100 miliar; Rp500 miliar", "Rp100 miliar; Rp400 miliar", "Rp400 miliar; Rp500 miliar"], a: 0, e: "200 juta × 500 = Rp100 miliar. Total saham 1 miliar × 500 = Rp500 miliar." },
      { q: "Dilusi kepemilikan pemegang saham lama:", o: ["20%", "25%", "80%"], a: 0, e: "Saham baru / total setelah IPO = 200/1.000 = 20%." },
      { q: "P/E pada harga IPO dibanding peer:", o: ["20x — premium 33% vs peer", "16x — sedikit premium", "15x — sama"], a: 0, e: "500 miliar / 25 miliar = 20x vs 15x → premium 33%. Perlu pertumbuhan tinggi untuk membenarkan." },
      { q: "Porsi 30% untuk bayar utang bank berarti:", o: ["Rp30 miliar tidak menambah kapasitas usaha langsung, tapi menurunkan beban bunga", "Seluruh dana dipakai untuk ekspansi", "Pemegang saham lama menerima uang tunai"], a: 0, e: "30% × Rp100 miliar = Rp30 miliar untuk deleveraging. Bandingkan dengan IPO divestasi (saham lama) yang uangnya tidak masuk ke perusahaan." },
    ],
  },
];

const TICKER_SYMBOLS = [
  { proName: "IDX:COMPOSITE", title: "IHSG" },
  { proName: "IDX:LQ45", title: "LQ45" },
  { proName: "FX_IDC:USDIDR", title: "USD/IDR" },
  { proName: "IDX:BBCA", title: "BBCA" },
  { proName: "IDX:BBRI", title: "BBRI" },
  { proName: "IDX:BMRI", title: "BMRI" },
  { proName: "IDX:TLKM", title: "TLKM" },
  { proName: "IDX:ASII", title: "ASII" },
  { proName: "TVC:US10Y", title: "UST 10Y" },
  { proName: "TVC:GOLD", title: "Emas" },
  { proName: "BINANCE:BTCUSDT", title: "BTC" },
];

// ===== Gaji indikatif (agregator self-reported; BUKAN angka resmi) =====
const SALARIES = [
  { r: "Research analyst — sekuritas Jakarta", v: "± Rp7–8 juta/bulan", note: "Estimasi JobStreet untuk satu sekuritas", u: "https://id.jobstreet.com/companies/kb-valbury-sekuritas-168559171222592/salaries/research-analyst" },
  { r: "Equity analyst — Jakarta", v: "± Rp168 juta/tahun (gaji pokok)", note: "TalentUp, tanpa tanggal", u: "https://talentup.io/resources/salary/Equity%20Analyst/jakarta" },
  { r: "Financial analyst — Indonesia", v: "Median ± Rp19,5 juta/bulan (total kompensasi)", note: "Levels.fyi, termasuk bonus", u: "https://www.levels.fyi/t/financial-analyst/locations/indonesia" },
  { r: "Investment analyst — Indonesia", v: "Rata-rata ± Rp96 juta/tahun", note: "Payscale", u: "https://www.payscale.com/research/ID/Job=Investment_Analyst/Salary" },
  { r: "Equity research associate — Singapura", v: "± S$54–70 ribu/tahun", note: "Payscale, rentang antar-halaman berbeda", u: "https://www.payscale.com/research/SG/Job=Equity_Research_Associate/Salary" },
  { r: "Credit analyst awal karier — Singapura", v: "Median ± S$54 ribu/tahun", note: "Payscale", u: "https://www.payscale.com/research/SG/Job=Credit_Analyst/Salary" },
];

const JOB_KEYWORDS = ["equity research analyst", "credit analyst", "investment analyst", "fixed income analyst", "investment banking analyst", "portfolio analyst", "financial due diligence", "risk analyst", "CFA"];
const JOB_BOARDS = [
  { n: "JobStreet", region: "id", url: (k, loc) => `https://id.jobstreet.com/id/${encodeURIComponent(k.replace(/\s+/g, "-"))}-jobs${loc ? "/in-" + encodeURIComponent(loc.replace(/\s+/g, "-")) : ""}` },
  { n: "LinkedIn", region: "all", url: (k, loc) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(k)}&location=${encodeURIComponent(loc || "Indonesia")}` },
  { n: "Glints", region: "id", url: (k) => `https://glints.com/id/opportunities/jobs/explore?keyword=${encodeURIComponent(k)}&country=ID` },
  { n: "Kalibrr", region: "id", url: (k) => `https://www.kalibrr.id/id-ID/job-board/te/${encodeURIComponent(k)}/1` },
  { n: "eFinancialCareers", region: "all", url: (k, loc) => `https://www.efinancialcareers.com/jobs?q=${encodeURIComponent(k)}&location=${encodeURIComponent(loc || "")}` },
  { n: "MyCareersFuture (SG)", region: "sg", url: (k) => `https://www.mycareersfuture.gov.sg/search?search=${encodeURIComponent(k)}` },
];
const JOB_LOCATIONS = ["Jakarta", "Surabaya", "Singapore", "Kuala Lumpur", "Hong Kong", "Dubai"];
