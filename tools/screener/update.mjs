// Tarik harga + laporan keuangan tahunan emiten IDX dari Yahoo Finance (tidak resmi)
// dan simpan sebagai data/stocks.json untuk halaman Screener.
// Jalankan:  cd tools/screener && npm install && npm run update
import YahooFinance from "yahoo-finance2";
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data/stocks.json");

// ±70 saham likuid IDX lintas sektor (bukan daftar resmi indeks mana pun)
const TICKERS = `BBCA BBRI BMRI BBNI BRIS BBTN ARTO TLKM ISAT EXCL TOWR TBIG MTEL ASII UNTR ICBP INDF UNVR MYOR KLBF SIDO CPIN JPFA
AMRT MAPI ACES ERAA ADRO PTBA ITMG INDY MEDC PGAS AKRA ANTM INCO MDKA TINS HRUM SMGR INTP INKP TKIM BRPT TPIA ESSA GOTO BUKA EMTK
SCMA CTRA BSDE PWON SMRA JSMR HMSP GGRM AMMN PGEO MIKA HEAL SILO AVIA ULTJ ROTI CMRY TAPG AALI LSIP DSNG MBMA NCKL AUTO SMSM`
  .split(/\s+/).filter(Boolean);

// Baris laporan yang disimpan (nama field Yahoo). Urutan = fallback.
const FIELDS = {
  revenue: ["totalRevenue", "operatingRevenue"],
  cogs: ["costOfRevenue", "reconciledCostOfRevenue"],
  grossProfit: ["grossProfit"],
  ebit: ["EBIT", "operatingIncome"],
  interestExpense: ["interestExpense", "interestExpenseNonOperating"],
  pretaxIncome: ["pretaxIncome"],
  tax: ["taxProvision"],
  netIncome: ["netIncomeCommonStockholders", "netIncome"],
  eps: ["dilutedEPS", "basicEPS"],
  depreciation: ["reconciledDepreciation", "depreciationAndAmortization"],
  totalAssets: ["totalAssets"],
  currentAssets: ["currentAssets"],
  currentLiabilities: ["currentLiabilities"],
  cash: ["cashAndCashEquivalents", "cashCashEquivalentsAndShortTermInvestments"],
  receivables: ["accountsReceivable", "receivables"],
  inventory: ["inventory"],
  netPPE: ["netPPE"],
  totalDebt: ["totalDebt"],
  longTermDebt: ["longTermDebt", "longTermDebtAndCapitalLeaseObligation"],
  totalLiabilities: ["totalLiabilitiesNetMinorityInterest"],
  equity: ["stockholdersEquity", "commonStockEquity"],
  retainedEarnings: ["retainedEarnings"],
  shares: ["ordinarySharesNumber", "shareIssued"],
  cfo: ["operatingCashFlow", "cashFlowsfromusedinOperatingActivitiesDirect", "cashFlowFromContinuingOperatingActivities"],
  niContinuing: ["netIncomeContinuousOperations", "netIncomeFromContinuingOperationNetMinorityInterest"],
  niDiscontinued: ["netIncomeDiscontinuousOperations"],
  ebitda: ["EBITDA", "normalizedEBITDA"],
  investingCF: ["investingCashFlow"],
  financingCF: ["financingCashFlow"],
  capex: ["capitalExpenditure", "purchaseOfPPE"],
  fcf: ["freeCashFlow"],
  dividendsPaid: ["cashDividendsPaid", "commonStockDividendPaid"],
  netInterestIncome: ["netInterestIncome"],
  deposits: ["totalDeposits"],
  loans: ["netLoan", "grossLoan"],
};

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pick(row) {
  const out = {}, src = {};
  for (const [k, names] of Object.entries(FIELDS)) {
    for (const n of names) if (typeof row[n] === "number") { out[k] = row[n]; src[k] = n; break; }
  }
  return { values: out, source: src };
}

let FX = null;
async function one(code) {
  const sym = code + ".JK";
  const [quote, summary, fts] = await Promise.all([
    yf.quote(sym),
    yf.quoteSummary(sym, { modules: ["assetProfile", "summaryDetail"] }).catch(() => ({})),
    yf.fundamentalsTimeSeries(sym, { period1: "2019-01-01", type: "annual", module: "all" }),
  ]);
  const hist = await yf.chart(sym, { period1: new Date(Date.now() - 400 * 86400000), interval: "1wk", return: "array" }).catch(() => null);
  const prices = (hist?.quotes || []).filter((p) => Number.isFinite(p.close)).map((p) => [new Date(p.date).toISOString().slice(0, 10), Math.round(p.close * 100) / 100]);
  const years = fts
    .filter((r) => r.date && Object.keys(r).length > 20)
    .map((r) => ({ fy: new Date(r.date).getUTCFullYear(), end: new Date(r.date).toISOString().slice(0, 10), ...pick(r) }))
    .filter((y) => y.values.netIncome !== undefined && y.values.equity !== undefined)
    .sort((a, b) => a.fy - b.fy);
  const finCur = quote.financialCurrency || "IDR";
  let fx = 1;
  if (finCur !== quote.currency) {
    FX = FX || (await yf.quote("USDIDR=X")).regularMarketPrice;
    fx = finCur === "USD" && quote.currency === "IDR" ? FX : 1;
    for (const y of years) for (const k of Object.keys(y.values)) if (k !== "shares") y.values[k] *= fx;
  }
  return {
    code, name: quote.longName || quote.shortName || code,
    sector: summary.assetProfile?.sector || null, industry: summary.assetProfile?.industry || null,
    price: quote.regularMarketPrice, currency: quote.currency, marketCap: quote.marketCap,
    sharesOutstanding: quote.sharesOutstanding, priceTime: quote.regularMarketTime ? new Date(quote.regularMarketTime).toISOString() : null,
    financialCurrency: finCur, fxApplied: fx,
    epsTTM: quote.epsTrailingTwelveMonths ?? null, low52: quote.fiftyTwoWeekLow ?? null, high52: quote.fiftyTwoWeekHigh ?? null,
    dividendYieldTTM: summary.summaryDetail?.trailingAnnualDividendYield ?? quote.trailingAnnualDividendYield ?? null,
    years, prices,
  };
}

const stocks = [], failed = [];
for (const code of TICKERS) {
  try {
    const s = await one(code);
    if (s.years.length) stocks.push(s); else failed.push(code + " (tanpa laporan)");
    process.stdout.write(`✓ ${code} ${s.years.length}y  `);
  } catch (e) { failed.push(`${code} (${e.message.slice(0, 60)})`); process.stdout.write(`✗ ${code}  `); }
  await sleep(350);
}
// Pembanding: IHSG
let index = [];
try {
  const h = await yf.chart("^JKSE", { period1: new Date(Date.now() - 400 * 86400000), interval: "1wk", return: "array" });
  index = h.quotes.filter((p) => Number.isFinite(p.close)).map((p) => [new Date(p.date).toISOString().slice(0, 10), Math.round(p.close * 100) / 100]);
} catch (e) { console.log("IHSG gagal:", e.message); }
await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ usdIdr: FX, index, generatedAt: new Date().toISOString(), source: "Yahoo Finance (tidak resmi, via yahoo-finance2)", fieldMap: FIELDS, failed, stocks }));
console.log(`\n\n${stocks.length} saham tersimpan → ${OUT}\nGagal: ${failed.join(", ") || "-"}`);
