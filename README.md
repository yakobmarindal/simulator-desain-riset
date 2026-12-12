# Simulator Interaktif Desain Riset & Validitas Internal

**`simulator-desain-riset`** · Proyek ke-3 dalam ekosistem portofolio **YM** (`Yakob Yenbiser Marindal`, Psychology, UNIMUDA Sorong) · [MIT License](LICENSE)

Media pembelajaran interaktif metodologi penelitian psikologi kuantitatif berbasis peramban (*100% client-side, zero-tracking*) untuk mengeksplorasi sembilan desain eksperimen dalam notasi Campbell–Stanley, memetakan profil delapan ancaman validitas internal, berlatih melalui empat studi kasus, dan menyusun lembar rancangan riset siap cetak A4.

- **Target URL Deployment**: `https://simulator-desain-riset.netlify.app` *(target rilis yang ditetapkan; sinkronisasi GitHub dan Netlify belum dilakukan pada rilis dokumentasi lokal ini sehingga ketersediaan publik bergantung pada proses rilis selanjutnya)*

---

## Ringkasan Produk & Batas Metodologis

**Simulator Interaktif Desain Riset & Validitas Internal** membantu mahasiswa, asisten riset, dan pembelajar metodologi memahami karakteristik struktural desain pra-eksperimen, kuasi-eksperimen, dan eksperimen murni beserta konsekuensinya terhadap inferensi kausal.

**Batasan penggunaan:**
- Aplikasi ini dirancang sebagai **sarana bantu pembelajaran metodologis**, bukan mesin keputusan otomatis dan tidak menggantikan pertimbangan ilmiah peneliti.
- Simulator **bukan** alat diagnosis psikologis klinis, **bukan** pengganti penelaahan komite etik penelitian, serta **bukan** pengganti konsultasi pembimbing akademik.
- Profil pengendalian ancaman yang ditampilkan tidak menjamin validitas penelitian atau kebenaran inferensi kausal sebuah studi nyata, dan simulator **tidak** menetapkan desain "terbaik secara universal".

---

## Posisi dalam Ekosistem YM

Proyek ini menempati posisi ketiga dalam rangkaian portofolio **YM** (`Yakob Yenbiser Marindal`), memperluas fokus ekosistem ke ranah pembelajaran metodologi penelitian kuantitatif:

1. `platform-psikoedukasi` — Platform Psikoedukasi (Proyek #1)
2. `toolkit-regulasi-diri` — Toolkit Regulasi Diri (Proyek #2)
3. `simulator-desain-riset` — Simulator Interaktif Desain Riset & Validitas Internal (Proyek #3)

> Ketiga proyek berdiri sebagai repositori portofolio mandiri pada ekosistem YM; tidak ada klaim integrasi teknis lintas-repositori di dalam kode `simulator-desain-riset`.

---

## Fitur Utama

### 1. Sistem Visual — *Obsidian Editorial Studio*

Seluruh antarmuka dibangun di atas sistem token [src/styles/tokens.css](src/styles/tokens.css) dan stylesheet [src/styles/main.css](src/styles/main.css) tanpa framework UI maupun library visualisasi pihak ketiga:

- **Tema Ganda Terpadu**: **Dark Obsidian** (`#0B101B`, `#111827`, aksen `#38BDF8` & `#F59E0B`) sebagai tema bawaan, serta **Light Warm Alabaster** (`#F8F6F1`, aksen `#1D4ED8` & `#B45309`) yang juga menjadi pijakan mode cetak.
- **Editorial Bento Grid & Vektor Lokal**: Tata letak Bento asimetris dengan ilustrasi geometris SVG dan diagram notasi Campbell–Stanley yang dirender murni melalui `document.createElementNS('http://www.w3.org/2000/svg', ...)`.
- **Tipografi Sistem Lokal**: Peran visual *Editorial Serif*, *Geometric Sans*, dan *Monospace* memakai *system font stack* tanpa mengunduh font eksternal atau CDN.
- **Motion FX Kondisional** ([src/components/motionFx.js](src/components/motionFx.js)): Efek *spotlight*, kemiringan 3D halus (*tilt*), dan pergeseran tombol utama (*magnetic*) hanya aktif ketika perangkat mendukung `pointer: fine` dan `prefers-reduced-motion` tidak aktif (dengan *ripple* sentuh ringan untuk `pointer: coarse`). Optimasi transisi menggunakan properti gerak terukur; pencapaian frame rate 60 FPS tidak diklaim karena belum diukur memakai profiler frame-time.
- **Audio Sintetis Lokal** ([src/logic/tactileAudio.js](src/logic/tactileAudio.js)): Menyediakan empat profil audio sintetis (`select`, `controlled`, `warning`, `toggle`) menggunakan `OscillatorNode` dan `GainNode` Web Audio API lokal tanpa berkas audio eksternal. Status bawaan adalah **MATI (`Suara: Mati`)**, baru menginisialisasi `AudioContext` setelah tindakan klik eksplisit pengguna, dan merupakan umpan balik audio sintetis (bukan getaran fisik/haptik perangkat).
- **Antarmuka & Share Dwibahasa (`ID` / `EN`)**: Pengalihan bahasa mempertahankan draf pengguna tanpa mengulang sesi. Panel berbagi non-modal (`#share-toggle-btn`, `#share-panel`) hanya menyusun pesan undangan umum melalui [src/logic/shareSimulator.js](src/logic/shareSimulator.js) tanpa mengambil draf studi, catatan, atau hasil evaluasi pengguna.
- **Responsif & Siap Cetak A4**: Dirancang untuk rentang viewport `320px` hingga `1280px` serta dilengkapi aturan `@media print` A4 portrait.

### 2. Empat Ruang Kerja Utama

1. **Eksplorator Desain** ([src/components/ExplorerView.js](src/components/ExplorerView.js), [src/components/NotationCanvas.js](src/components/NotationCanvas.js))
   - Memuat **9 desain penelitian** yang dikelompokkan dalam **3 rumpun**:
     - *Pra-Eksperimen (`pre-experimental`)*: Studi Kasus Satu Tembakan (`one-shot-case`), Desain Satu Kelompok Pretest–Posttest (`one-group-pretest-posttest`), dan Perbandingan Kelompok Statis (`static-group-comparison`).
     - *Kuasi-Eksperimen (`quasi-experimental`)*: Desain Kelompok Kontrol Nonekuivalen (`nonequivalent-control-group`), Desain Seri Waktu Terinterupsi (`interrupted-time-series`), dan Desain Terimbang-Balik (`counterbalanced-design`).
     - *Eksperimen Murni (`true-experimental`)*: Desain Kelompok Kontrol Pretest–Posttest Acak (`pretest-posttest-control`), Desain Kelompok Kontrol Posttest Saja Acak (`posttest-only-control`), dan Desain Empat Kelompok Solomon (`solomon-four-group`).
   - Menyajikan kanvas diagram notasi Campbell–Stanley (`R`, `NR`, `X`, `O`) dengan interaksi klik & keyboard, tooltip edukatif, serta tombol **Putar Alur Kausal** yang mengikuti struktur `notationRows` aktual tiap desain.
   - Menampilkan ringkasan kategoris dan analisis mendalam untuk **8 ancaman validitas internal** (*History*, *Maturation*, *Testing*, *Instrumentation*, *Statistical Regression*, *Selection*, *Attrition*, dan *Selection–Maturation Interaction*) menggunakan label status **`Terkendali`**, **`Kondisional` (`Bersyarat`)**, atau **`Rentan`**—bukan skor validitas numerik—lengkap dengan rasional metodologis, asumsi, kondisi pengubah, dan daftar referensi APA 7 terkait desain.
2. **Komparasi** ([src/components/CompareView.js](src/components/CompareView.js))
   - Membandingkan dua desain secara berdampingan lengkap dengan tombol tukar Desain A ↔ B, diagram notasi SVG ganda, tabel perbandingan 8 ancaman langsung dari `compareDesigns()`, serta perbedaan asumsi antar-desain.
   - Menegaskan bahwa keunggulan satu desain pada ancaman tertentu tidak menghasilkan peringkat universal desain penelitian maupun skor validitas agregat.
3. **Studio Kasus** ([src/components/CaseStudioView.js](src/components/CaseStudioView.js))
   - Menyediakan **4 skenario metodologis**: (1) Intervensi Kelas Utuh Tanpa Randomisasi (`intact-classrooms`), (2) Eksperimen Laboratorium dengan Sensitivitas Efek Pretest (`lab-pretest-sensitivity`), (3) Evaluasi Kebijakan Menggunakan Arsip Seri Waktu (`policy-archival-time-series`), dan (4) Pembandingan Dua Kondisi Secara Bergantian / *Counterbalanced* (`alternating-conditions-counterbalanced`).
   - Mengevaluasi pilihan desain sebagai `Optimal`, `Dapat Diterima`, atau `Kurang Selaras` sesuai batasan dan asumsi skenario, dengan tombol **Muat ke Eksplorator** dan **Terapkan ke Lembar Rancangan** tanpa menghapus draf lembar rancangan pengguna.
4. **Lembar Rancangan** ([src/components/BlueprintView.js](src/components/BlueprintView.js))
   - Mengelola **7 kolom rancangan in-memory**: `studyTitle`, `independentVariable`, `dependentVariable`, `populationContext`, `activeDesignId`, `mitigationPlan`, dan `additionalNotes`.
   - Memisahkan secara tegas nama **`dependentVariable`** dari simbol notasi **`O`** (dalam notasi Campbell–Stanley, `O` adalah titik observasi/pengukuran terhadap variabel hasil, bukan nama variabel terikat itu sendiri).
   - Menyajikan pratinjau dokumen cetak (`.blueprint-print-sheet`) berisi diagram notasi, tabel 8 ancaman, mitigasi, batas etika, dan referensi APA 7 relevan dengan pencetakan PDF A4 melalui `window.print()` (teruji target 2 halaman A4 pada Chrome Headless CDP Commit #3).

---

## Teknologi & Arsitektur

- **Stack Utama**: HTML5, CSS3, Vanilla JavaScript ES Modules (`"type": "module"`), Vite `^8.4.2` (satu-satunya direct `devDependency`, **0 runtime dependencies**), dan Node.js Built-in Test Runner (`node:test`).
- **Arsitektur DOM & State**: Pengelolaan state tunggal in-memory melalui [src/logic/appController.js](src/logic/appController.js), pemisahan murni logika domain (`src/logic/`) dengan lapisan antarmuka (`src/components/`), ketergantungan satu arah `references.js -> designCatalog.js`, serta konstruksi DOM/SVG murni (`createElement` / `createElementNS`, **0** `innerHTML` / `outerHTML` / `insertAdjacentHTML`).

```text
simulator-desain-riset/
├── index.html                      # Entry HTML minimal, metadata target URL & favicon SVG inline
├── package.json                    # Konfigurasi ESM, script dev/build/preview/test, devDep Vite
├── vite.config.js                  # Konfigurasi Vite minimal tanpa plugin eksternal
├── LICENSE                         # MIT License (Copyright (c) 2026 Yakob Yenbiser Marindal)
├── STATUS.md                       # Ringkasan status rilis dan sinkronisasi proyek (<= 45 baris)
└── src/
    ├── main.js                     # Bootstrap aplikasi, wiring controller, audio, share, dan 4 views
    ├── i18n/
    │   ├── i18n.js                 # Mesin translasi dwibahasa & fallback aman
    │   ├── id.js                   # Kamus Bahasa Indonesia (default)
    │   └── en.js                   # Kamus Bahasa Inggris (paritas 100%)
    ├── styles/
    │   ├── tokens.css              # Design tokens Dark Obsidian, Light Warm Alabaster, motion & print
    │   └── main.css                # Stylesheet komponen, layout responsif, dan @media print A4
    ├── components/
    │   ├── domHelpers.js           # Helper DOM/SVG aman tanpa innerHTML
    │   ├── motionFx.js             # Efek spotlight, tilt, magnetic, ripple kondisional + destroy()
    │   ├── StudioHeader.js         # Header sticky, navigasi 4 tab, pengalih tema/bahasa/audio & panel Share
    │   ├── StudioFooter.js         # Identitas YM, lencana Zero-Tracking, dan batas edukatif non-klinis
    │   ├── NotationCanvas.js       # Kanvas notasi Campbell-Stanley SVG kinetik + Putar Alur Kausal
    │   ├── ExplorerView.js         # Ruang kerja Eksplorator Desain, 8 ancaman & referensi APA 7
    │   ├── CompareView.js          # Ruang kerja Komparasi dua desain berdampingan
    │   ├── CaseStudioView.js       # Ruang kerja Studio 4 kasus & evaluasi kesesuaian
    │   └── BlueprintView.js        # Ruang kerja Lembar Rancangan in-memory & pratinjau cetak A4
    └── logic/
        ├── designCatalog.js        # Katalog beku 9 desain, notationRows, dan 72 penilaian ancaman
        ├── validityEngine.js       # Mesin evaluasi, komparasi, dan ringkasan kategoris ancaman
        ├── caseStudio.js           # Definisi 4 studi kasus dan fungsi evaluasi kesesuaian deterministik
        ├── blueprintSheet.js       # Pengelola state draf in-memory & snapshot siap cetak
        ├── references.js           # 7 referensi kanonis APA 7 & pemetaan per desain
        ├── tactileAudio.js         # Adapter Web Audio API sintetis berbasis dependency injection
        ├── shareSimulator.js       # Payload undangan umum terisolasi & adapter Clipboard/Web Share
        ├── appController.js        # Store state deterministik in-memory
        └── *.test.js               # 11 berkas unit, integrasi UI (Mock DOM), i18n, dan privacy audit
```

---

## Pengujian & Jaminan Kualitas

Ringkasan QA membedakan **verifikasi ulang pada Commit #4** (untuk memastikan dokumentasi tidak menimbulkan regresi kode maupun build) dari **hasil audit historis Commit #3 (`2b75179`)** sebagaimana tercatat pada riwayat repositori dan laporan QA Commit #3.

### 1. Verifikasi Ulang Commit #4 (Aktual pada Kode & Build Saat Ini)

| Pemeriksaan | Perintah | Hasil Aktual | Catatan |
|---|---|---|---|
| Unit & Integration Test | `node --test` (`npm test`) | `54/54` lulus, `0` gagal, `0` skipped | Tersebar pada `11` berkas `*.test.js` (`suites 0` karena memakai deklarasi `test()` tingkat atas); [uiIntegration.test.js](src/logic/uiIntegration.test.js) memakai **Mock DOM anti-`innerHTML`**, bukan peramban nyata |
| Production Build | `npm run build` | Exit `0`, Vite `8.4.2`, `26` modul ditransformasi, `0` warning, `0` error | Menghasilkan `dist/index.html` (`1.83 kB`), CSS (`30.82 kB`), JS (`255.84 kB`) |

### 2. Hasil Audit Historis Commit #3 (`2b75179`, Tercatat & Belum Diubah Sejak Commit #3)

Tidak ada berkas `src/`, `index.html`, atau konfigurasi build yang diubah setelah Commit #3 (`2b75179`). Pemeriksaan berikut mencatat hasil audit historis Commit #3 terhadap bundel produksi `dist/`:

- **Privacy Audit ([src/logic/privacy.test.js](src/logic/privacy.test.js))**: Pemindaian dinamis seluruh file produksi non-test di `src/`, [index.html](index.html), [vite.config.js](vite.config.js), dan [package.json](package.json) mencatat `0` `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`, `0` storage persisten, `0` network API terlarang, `0` aset eksternal, serta isolasi penuh payload Share.
- **Accessibility Contrast Audit (Chrome Headless CDP)**:
  - **Dark Obsidian**: `865/865` elemen dalam cakupan audit lulus (`0` gagal, `0` tidak terukur) — teks normal terendah `5.78:1`, teks besar `16.19:1`, komponen nonteks `3.17:1`.
  - **Light Warm Alabaster**: `865/865` elemen dalam cakupan audit lulus (`0` gagal, `0` tidak terukur) — teks normal terendah `4.80:1`, teks besar `17.25:1`, komponen nonteks `3.20:1`.
  - *Catatan*: Hasil tersebut mengukur kontras numerik elemen antarmuka yang tercakup dalam audit DOM, dan tidak otomatis menggantikan audit penuh seluruh kriteria non-kontras WCAG 2.1 AA.
- **Responsive Audit (Chrome Headless CDP)**: `64/64` kombinasi (`320px`, `375px`, `768px`, `1280px` × 4 ruang kerja × panel Share tertutup/terbuka × Dark/Light) dilaporkan lulus dengan `0` *horizontal overflow* dan `0` overlap antar-kontrol yang mengganggu penggunaan.
- **Runtime & Network (Chrome Headless CDP)**: Dijalankan pada `Chrome/158.0.8127.108` (`--headless=new`) terhadap *preview server* lokal `dist/` (`vite preview`), mencatat `3` request lokal (untuk memuat dokumen/bundel lokal aplikasi dan favicon SVG inline), `0` external request, `0` failed request, `0` console error, dan `0` uncaught exception.
- **A4 PDF Print Verification (`Page.printToPDF` via CDP)**: `4/4` skenario cetak aktual (1: ID + Dark + Share terbuka; 2: EN + Dark + Share terbuka; 3: ID + Light + draf penuh + Solomon Four-Group; 4: EN + Light + draf penuh + Interrupted Time-Series) menghasilkan masing-masing **2 halaman A4 portrait** (`594.96 × 841.92 pt`), `0` halaman kosong, `0` kebocoran header global/navigasi/panel Share, dengan pemeriksaan ekstraksi teks dan tinjauan visual halaman pada berkas scratch Commit #3. *(Berkas PDF uji sementara Commit #3 disimpan di luar repositori sehingga tidak menjadi bagian berkas yang di-commit ke Git).*

---

## Privasi & Etika

- **Zero-Tracking Saat Runtime**: Aplikasi berjalan 100% di sisi klien tanpa server backend aplikasi, tanpa layanan analytics/telemetry, tanpa cookie pengguna, serta tanpa penyimpanan persisten (`localStorage`, `sessionStorage`, `IndexedDB`).
- **Tanpa Aset Eksternal**: Saat dijalankan di peramban, aplikasi tidak menghubungi Google Fonts, CDN skrip/CSS, atau API luar (`0` external request); `npm install` hanya mengunduh `vite` pada fase pengembangan lokal sebelum build.
- **Isolasi Data Pengguna**: Seluruh isi draf `Lembar Rancangan` disimpan semata-mata di memori selama sesi berlangsung. Fitur `Bagikan` hanya menyusun teks undangan aplikasi generik dan tidak mengakses draf penelitian atau jawaban studi kasus.
- **Aktivasi Berbasis Tindakan Pengguna**: `AudioContext`, `navigator.clipboard.writeText`, mock/adapter `navigator.share`, dan `window.print()` hanya dipicu oleh klik eksplisit pengguna.

---

## Keterbatasan Terbuka

1. **Audibilitas fisik Web Audio**: Pengujian memverifikasi state tombol, pembuatan `AudioContext` bersyarat gestur, dan degradasi aman saat API tidak tersedia, tetapi bunyi audio sintetis belum diuji melalui pendengaran fisik lintas perangkat di luar lingkungan headless.
2. **Dialog native OS Web Share API**: Jalur `navigator.share` diverifikasi menggunakan injeksi *mock* (termasuk penanganan `AbortError` dan kegagalan umum) karena dialog berbagi sistem operasi native tidak tersedia di Chrome Headless.
3. **Fallback `execCommand('copy')`**: Jalur fallback penyalinan (membuat `<textarea readonly>`, menyeleksi teks, lalu membersihkannya dari DOM) teruji berhasil di lingkungan mock Node, namun pada sesi Chrome Headless terisolasi ketika `navigator.clipboard` dinonaktifkan paksa, `document.execCommand('copy')` mengembalikan `false` dan memicu pesan fallback penyalinan manual.
4. **Pengukuran 60 FPS**: Animasi dan efek kursor didesain dengan batasan `pointer: fine` dan `prefers-reduced-motion`, namun belum terdapat trace profiler GPU/frame-time yang membuktikan capaian 60 FPS secara empiris.
5. **Status Deployment**: Situs target `https://simulator-desain-riset.netlify.app` belum dideploy secara publik; pekerjaan hingga Commit #4 masih berada pada cabang `main` lokal tanpa `git push`.

> Keterbatasan metode verifikasi di atas tidak otomatis menandakan fitur gagal berfungsi pada peramban desktop normal, namun tetap dicatat secara terbuka agar tidak diklaim sebagai cakupan uji yang sudah sempurna.

---

## Tujuh Referensi Kanonis APA 7

Seluruh daftar pustaka di bawah ini diambil persis dari sumber kanonis proyek pada [src/logic/references.js](src/logic/references.js):

1. Campbell, D. T. (1957). Factors relevant to the validity of experiments in social settings. *Psychological Bulletin*, *54*(4), 297–312. https://doi.org/10.1037/h0040950
2. Campbell, D. T., & Stanley, J. C. (1963). *Experimental and quasi-experimental designs for research*. Rand McNally.
3. Cook, T. D., & Campbell, D. T. (1979). *Quasi-experimentation: Design & analysis issues for field settings*. Rand McNally.
4. Shadish, W. R., Cook, T. D., & Campbell, D. T. (2002). *Experimental and quasi-experimental designs for generalized causal inference*. Houghton Mifflin.
5. Barnett, A. G., van der Pols, J. C., & Dobson, A. J. (2005). Regression to the mean: What it is and how to deal with it. *International Journal of Epidemiology*, *34*(1), 215–220. https://doi.org/10.1093/ije/dyh299
6. Lopez Bernal, J., Cummins, S., & Gasparrini, A. (2017). Interrupted time series regression for the evaluation of public health interventions: A tutorial. *International Journal of Epidemiology*, *46*(1), 348–355. https://doi.org/10.1093/ije/dyw098
7. Appelbaum, M., Cooper, H., Kline, R. B., Mayo-Wilson, E., Nezu, A. M., & Rao, S. M. (2018). Journal article reporting standards for quantitative research in psychology: The APA Publications and Communications Board task force report. *American Psychologist*, *73*(1), 3–25. https://doi.org/10.1037/amp0000191

---

## Panduan Instalasi & Penggunaan Lokal

### Prasyarat

- **Node.js** dengan dukungan ESM dan `node:test` (lingkungan verifikasi menggunakan Node `v26.15.0`)
- **npm** (`11.21.3`)

### Langkah Menjalankan

```bash
# 1. Instal devDependency Vite
npm install

# 2. Jalankan server pengembangan lokal
npm run dev

# 3. Jalankan seluruh rangkaian unit, integration, dan privacy test
npm test
# atau langsung:
node --test

# 4. Bangun bundel produksi ke direktori dist/
npm run build

# 5. Pratinjau bundel produksi dist/ secara lokal
npm run preview
```

---

## Lisensi & Atribusi

- **Pencipta**: Yakob Yenbiser Marindal (`YM` — Psychology, UNIMUDA Sorong)
- **Hak Cipta**: `Copyright (c) 2026 Yakob Yenbiser Marindal`
- **Lisensi**: Dirilis di bawah ketentuan [MIT License](LICENSE).
