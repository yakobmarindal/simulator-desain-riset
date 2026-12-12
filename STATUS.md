# STATUS — simulator-desain-riset (Fase 5 / Commit #5)

- **Identitas Proyek**: `simulator-desain-riset` — *Simulator Interaktif Desain Riset & Validitas Internal*, Project #3 ekosistem **YM** (`Yakob Yenbiser Marindal`, Psychology, UNIMUDA Sorong, MIT License).
- **Status Website Publik**: **Live** di `https://simulator-desain-riset.netlify.app` (terverifikasi `HTTP 200` dari deployment sebelumnya); terhubung ke repositori `https://github.com/yakobmarindal/simulator-desain-riset`.
- **Baseline Sebelumnya**: Commit #1 (`22da85c`), Commit #2 (`d447c5a`), Commit #3 (`2b75179`), dan Commit #4 (`6c3e2e4`); logika metodologi, 9 desain, 8 ancaman, 4 studi kasus, dan 7 referensi kanonis APA 7 (`src/logic/references.js`) tetap utuh tanpa perubahan.

## Pemolesan Visual & Sinkronisasi Dokumentasi (Commit #5 — Lokal)
- **Hero SVG (`src/components/domHelpers.js`, `tokens.css`)**: Urutan 4 layer eksplisit (`bg` → `connectors` → `nodes` → `labels`), fill solid opak responsif tema untuk `R / NR`, `O1–O4`, dan `X` (menutup garis konektor di balik huruf `X`), lulus kontras `>= 4.5:1` di Dark (`9.28–14.53:1`), Light (`6.37–14.97:1`), dan Print (`6.84–15.18:1`).
- **Deduplikasi Tautan DOI (`ExplorerView.js`, `CaseStudioView.js`, `i18n/id.js`, `i18n/en.js`, `main.css`)**: Sitasi `ref.apa7` dipertahankan utuh (DOI tampil sekali), tautan aksi memakai label dwibahasa `Buka tautan DOI ↗` / `Open DOI link ↗` (`target="_blank"`, `rel="noopener noreferrer"`), dan disembunyikan saat `@media print`.
- **Floating Sticky Header (`tokens.css`, `main.css`)**: Token fallback opak + opasitas glassmorphic `rgba(11, 16, 27, 0.88)` (Dark) dan `rgba(248, 246, 241, 0.90)` (Light) dengan `-webkit-backdrop-filter` dan `backdrop-filter: blur(16px)` terverifikasi aktif saat scroll.
- **Dokumentasi**: [README.md](README.md) dan `STATUS.md` diselaraskan ke status **Live**, membedakan versi online dari perubahan lokal Commit #5.

## Verifikasi Regresi Commit #5
- **Unit & Integration Tests (`node --test`)**: `57/57` lulus, `0` gagal, `0` skipped lintas `11` berkas `*.test.js` (`suites 0`; 100% paritas i18n ID/EN & audit privasi zero-tracking lulus).
- **Build Produksi (`npm run build`)**: Vite `8.4.2`, `26` modul ditransformasi, exit `0`, `0` warning, `0` error.
- **Chrome Headless CDP (`Chrome/158.0.8127.108` pada `dist/`)**: Visual Hero SVG (Dark/Light/Print), panel DOI (ID/EN/Print), Sticky Header scroll (`1280px`/`375px`), kontras penuh Dark `865/865` & Light `865/865`, responsif `64/64`, runtime `3` lokal/`0` external/`0` error, dan `4/4` PDF A4 `2` halaman terverifikasi tanpa regresi.

## Status Rilis & Keterbatasan
- **Belum Di-push / Belum Dideploy Ulang**: Perubahan Commit #5 hanya berada di cabang `main` lokal (`git push` tidak dijalankan); website live Netlify masih menyajikan versi deployment sebelumnya hingga sinkronisasi dilakukan.
- **Keterbatasan Terbuka**: Audibilitas fisik Web Audio tidak memiliki rekaman loopback independen di lingkungan headless, dialog native OS Web Share diuji via mock, `execCommand('copy')` pada headless terisolasi mengembalikan `false` (fallback manual), dan belum ada profiler 60 FPS.
