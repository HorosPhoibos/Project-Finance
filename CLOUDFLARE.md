# Pasang Ruang Analis di Cloudflare Pages

Situs ini **publik** (siapa pun yang punya link bisa melihat dashboard, screener, dan materi), sedangkan
**progres belajarmu privat**. `functions/_middleware.js` meminta password hanya untuk sinkron progres (`/api/*`)
— buka `/__login` untuk masuk. Kalau suatu saat ingin mengunci seluruh situs, tambahkan variabel
`PUBLIC_SITE` = `false`. `functions/api/progress.js` menyimpan progres belajar, jurnal, dan catatan pribadimu di
**Cloudflare KV** supaya HP & laptop sinkron.

Password **tidak pernah** ditulis di kode atau repo. Kamu mengetiknya sendiri di dashboard Cloudflare.

## 0. Wajib dulu: rotasi API key lama

Versi lama `index.html`/`scripts.js` memuat token bot Telegram, API key football-data.org, dan API key GNews
dalam kode publik. Semuanya masih ada di riwayat git GitHub, jadi anggap **sudah bocor**:

1. Telegram: chat `@BotFather` → `/revoke` → pilih bot → dapat token baru (jangan taruh di kode web).
2. football-data.org dan gnews.io: login → buat API key baru / hapus yang lama.

## 1. Buat project Pages

1. Buka <https://dash.cloudflare.com> → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
2. Pilih repo `Project-Finance`, branch produksi `main` (setelah branch `feat/cfa-study-hub` di-merge).
3. Build settings: Framework preset **None**, Build command **kosong**, Build output directory **/** (root).
4. **Save and Deploy**. Kamu dapat alamat `https://<nama-project>.pages.dev`.

## 2. Isi password pemilik (secret)

1. Project → **Settings** → **Variables and Secrets** → **Add**.
2. Type: **Secret**, Name: `SITE_PASSWORD`, Value: *ketik password pilihanmu sendiri*.
3. Lakukan untuk environment **Production** (dan **Preview** kalau mau).
4. **Deployments** → deployment terakhir → **Retry deployment** agar secret terbaca.

Ganti password kapan saja dengan cara yang sama — semua sesi login lama otomatis keluar.
Logout manual: buka `/__logout`.

## 3. Sinkron progres antarperangkat (KV)

1. **Storage & Databases** → **KV** → **Create namespace** → nama: `ruang-analis-progress`.
2. Project Pages → **Settings** → **Bindings** → **Add** → **KV namespace**.
   Variable name: `PROGRESS`, namespace: `ruang-analis-progress`. Simpan, lalu redeploy.
3. Buka situs, lihat pojok kiri bawah: **"Tersinkron ke cloud"** artinya berhasil.

Tanpa langkah ini situs tetap jalan; progres hanya tersimpan di browser masing-masing
(dan bisa diunduh/dipulihkan lewat **Cadangan & pengaturan**).

## 4. GitHub Pages

Karena situsnya memang publik, GitHub Pages boleh tetap aktif sebagai cadangan — tapi di sana tidak ada
sinkron progres. Supaya orang tidak bingung dengan dua alamat, sebaiknya matikan:
**Settings → Pages → Source: None**.

## 4b. Data saham otomatis

`.github/workflows/update-stocks.yml` menjalankan `tools/screener/update.mjs` setiap hari kerja 17:30 WIB,
lalu meng-commit `data/stocks.json` baru. Cloudflare Pages otomatis deploy ulang setiap ada commit.
Jalankan manual: GitHub → **Actions → Perbarui data saham → Run workflow**.
Lokal: `cd tools/screener && npm install && npm run update`.

Data berasal dari Yahoo Finance lewat pustaka tidak resmi `yahoo-finance2`. Bisa saja suatu hari berhenti
bekerja kalau Yahoo mengubah sistemnya — screener akan tetap memakai data terakhir yang tersimpan.

## 5. Pasang di HP

Buka alamat `.pages.dev` di Safari/Chrome HP → login → **Share → Add to Home Screen**
(Safari) atau **⋮ → Install app** (Chrome). Ikon "Ruang Analis" muncul seperti aplikasi.

## Alternatif: Cloudflare Access (tanpa kode)

Kalau lebih suka login via kode OTP ke email daripada satu password bersama:
**Zero Trust → Access → Applications → Add → Self-hosted**, domain = alamat `.pages.dev` kamu,
policy **Allow** → **Emails** = email kamu. Gratis sampai 50 pengguna. Bisa dipakai bersamaan dengan middleware ini,
atau hapus `SITE_PASSWORD` dan file `_middleware.js` kalau Access sudah cukup.

## Coba lokal (opsional)

```bash
echo 'SITE_PASSWORD=isi-sendiri' > .dev.vars   # file ini di-.gitignore, jangan di-commit
npx wrangler pages dev . --kv PROGRESS
```
