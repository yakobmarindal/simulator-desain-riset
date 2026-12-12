# STATUS — simulator-desain-riset (Fase 1 / Commit #1)

- **Produk**: Simulator Interaktif Desain Riset & Validitas Internal (`YM` — Yakob Yenbiser Marindal, MIT License).
- **URL Target**: `https://simulator-desain-riset.netlify.app` (belum dideploy pada Fase 1).
- **Teknologi**: HTML5, CSS3, Vanilla JS ES Modules, Vite `8.4.2` (satu-satunya `devDependency`), `node --test`, Web Audio API lokal.
- **Visual Tokens (`src/styles/tokens.css`)**: Obsidian Editorial Studio — tema default Dark Obsidian (`#0B101B`, `#111827`, `#38BDF8`, `#F59E0B`), Light Warm Alabaster (`#F8F6F1`, `#1D4ED8`, `#B45309`), system font stacks (Editorial Serif, Geometric Sans, Monospace), `prefers-reduced-motion`, dan print tokens.

## Fondasi Modul & Mesin Logika
- **Referensi APA 7 (`src/logic/references.js`)**: 7 referensi kanonis beku (`campbell-1957` s.d. `appelbaum-2018`), `getReferencesByDesign`, `getAllReferences`.
- **Katalog Desain & Ancaman (`src/logic/designCatalog.js`)**: 9 desain dalam 3 rumpun (`pre-experimental`, `quasi-experimental`, `true-experimental`), notasi Campbell–Stanley (`R/NR/X/O/gap`), 8 ancaman × 9 desain = 72 penilaian (`controlled`/`conditional`/`vulnerable`).
- **Validity Engine (`src/logic/validityEngine.js`)**: `evaluateDesign`, `compareDesigns`, `computeControlSummary` (frekuensi kategoris murni, tanpa skor numerik).
- **Case Studio (`src/logic/caseStudio.js`)**: 4 skenario kasus realistis dan `evaluateCaseChoice` (`optimal`/`acceptable`/`misaligned`).
- **Blueprint Sheet (`src/logic/blueprintSheet.js`)**: State in-memory dengan `dependentVariable` terpisah dari `O` dan pembangun snapshot siap cetak.
- **Audio & Share (`src/logic/tactileAudio.js`, `src/logic/shareSimulator.js`)**: Audio sintetis lokal (default `false`, 4 profil) dan Share zero-tracking terisolasi dari `blueprintSheet`.
- **i18n & State (`src/i18n/*`, `src/logic/appController.js`, `src/main.js`)**: Kamus ID/EN paritas 100%, fallback `id`, controller state in-memory beku, dan bootstrap minimal tanpa UI Commit #2.

## Verifikasi Aktual Fase 1
- **`node --test`**: 10 berkas suite (`references`, `designCatalog`, `validityEngine`, `caseStudio`, `blueprintSheet`, `tactileAudio`, `shareSimulator`, `i18n`, `appController`, `privacy`), 42 test lulus, 0 gagal, 0 skipped, exit code `0`.
- **`npm run build`**: Vite `8.4.2` mentransformasi 14 modul, exit code `0`, 0 error, 0 warning.
- **Audit Privasi**: Zero-tracking, tanpa storage persisten, tanpa API jaringan, tanpa aset/font eksternal.
- **Git & Ruang Lingkup**: Cabang `main`, Commit #1 fondasi Fase 1 (tanpa remote/push). UI flagship, diagram SVG kinetik, halaman interaktif, dan deployment disiapkan untuk Commit #2.
