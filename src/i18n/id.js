function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const propNames = Object.getOwnPropertyNames(value);
  for (const name of propNames) {
    const prop = value[name];
    if (prop !== null && typeof prop === 'object') {
      deepFreeze(prop);
    }
  }
  return Object.freeze(value);
}

const idDictionary = {
  project: {
    name: 'Simulator Interaktif Desain Riset & Validitas Internal',
    shortName: 'Simulator Desain Riset',
    creator: 'Yakob Yenbiser Marindal',
    ecosystem: 'YM — Yakob Yenbiser Marindal',
    portfolioPosition: 'Proyek ketiga dalam ekosistem portofolio YM',
    tagline: 'Laboratorium metodologi penelitian psikologi kuantitatif berbasis bukti konseptual dan zero-tracking.',
    license: 'Lisensi MIT — Hak Cipta (c) 2026 Yakob Yenbiser Marindal'
  },
  families: {
    'pre-experimental': {
      name: 'Pra-Eksperimen',
      description: 'Desain tanpa penempatan acak maupun kelompok pembanding yang memadai untuk memisahkan efek perlakuan dari penjelasan alternatif.',
      methodologicalNote: 'Pengelompokan pra-eksperimen mengikuti konvensi Campbell–Stanley (1963) untuk tujuan pembelajaran; nilai deskriptifnya bergantung pada konteks studi.'
    },
    'quasi-experimental': {
      name: 'Kuasi-Eksperimen',
      description: 'Desain lapangan atau terapan yang memanipulasi atau mengamati intervensi tanpa penempatan acak penuh ke seluruh unit.',
      methodologicalNote: 'Desain kuasi-eksperimen tidak secara otomatis kurang bermanfaat dibanding eksperimen murni, tetapi menuntut pemeriksaan cermat terhadap asumsi ekuivalensi dan ancaman kausal alternatif.'
    },
    'true-experimental': {
      name: 'Eksperimen Murni',
      description: 'Desain dengan penempatan acak (R) peserta ke kondisi perlakuan dan pembanding untuk menyeimbangkan karakteristik awal secara probabilistik.',
      methodologicalNote: 'Penempatan acak membantu mengendalikan bias seleksi awal, tetapi tidak menggantikan kontrol pelaksanaan terhadap atrisi, instrumentasi, atau peristiwa eksternal.'
    }
  },
  designs: {
    'one-shot-case': {
      name: 'Studi Kasus Satu Tembakan (One-Shot Case Study)',
      summary: 'Satu kelompok menerima perlakuan (X) lalu diukur satu kali setelahnya (O1) tanpa pretest dan tanpa kelompok pembanding.',
      contextualNote: 'Desain ini hanya menggambarkan kondisi pascaperlakuan dan tidak dapat mengisolasi dampak perlakuan dari sejarah, maturasi, atau seleksi.',
      assumptions: {
        a1: 'Hasil O1 dapat ditafsirkan hanya jika terdapat pembanding eksternal teoretis atau historis yang sangat kuat, yang tetap tidak setara dengan kelompok kontrol.',
        a2: 'Tidak adanya pretest membuat perubahan sebelum-sesudah perlakuan tidak dapat diamati secara langsung.'
      }
    },
    'one-group-pretest-posttest': {
      name: 'Desain Satu Kelompok Pretest–Posttest (One-Group Pretest–Posttest)',
      summary: 'Satu kelompok diukur sebelum perlakuan (O1), diberi perlakuan (X), lalu diukur kembali (O2) tanpa kelompok pembanding.',
      contextualNote: 'Selisih O2 terhadap O1 mencerminkan gabungan efek perlakuan dan proses lain yang terjadi selama rentang waktu penelitian.',
      assumptions: {
        a1: 'Perubahan antara O1 dan O2 diasumsikan tidak disebabkan oleh peristiwa eksternal (history) maupun perubahan biologis/psikologis alami (maturation).',
        a2: 'Instrumen pengukuran, standar penskoran, serta keakraban peserta dengan tes diasumsikan stabil dari O1 ke O2.'
      }
    },
    'static-group-comparison': {
      name: 'Perbandingan Kelompok Statis (Static-Group Comparison)',
      summary: 'Dua kelompok yang sudah terbentuk secara alami (NR) dibandingkan pada pengukuran pascaperlakuan (O1 dan O2) tanpa pretest.',
      contextualNote: 'Perbedaan antara O1 dan O2 dapat berasal dari perbedaan awal antar-kelompok yang sudah ada sebelum X diberikan.',
      assumptions: {
        a1: 'Kedua kelompok diasumsikan setara sebelum paparan X meskipun tidak ada penempatan acak maupun pretest untuk memeriksanya.',
        a2: 'Tingkat keikutsertaan dan penyusutan peserta (attrition) di kedua kelompok diasumsikan serupa.'
      }
    },
    'nonequivalent-control-group': {
      name: 'Desain Kelompok Kontrol Nonekuivalen (Nonequivalent Control Group)',
      summary: 'Dua kelompok utuh (NR) memperoleh pretest dan posttest, dengan satu kelompok menerima perlakuan (X) dan kelompok lain menjadi pembanding.',
      contextualNote: 'Penempatan tanpa randomisasi berarti pretest membantu mendeteksi perbedaan awal, tetapi tidak menghilangkan interaksi seleksi-maturasi maupun regresi statistik.',
      assumptions: {
        a1: 'Lintasan perkembangan alami (maturation) dan paparan peristiwa eksternal diasumsikan paralel pada kelompok perlakuan dan pembanding.',
        a2: 'Pemilihan kelompok perlakuan tidak didasarkan pada skor pretest ekstrem yang memicu regresi ke rata-rata.',
        a3: 'Pengukuran O1–O4 menggunakan instrumen yang ekuivalen dan bebas pergeseran kalibrasi antar-kelompok.'
      }
    },
    'interrupted-time-series': {
      name: 'Desain Seri Waktu Terinterupsi (Interrupted Time-Series)',
      summary: 'Serangkaian observasi berulang sebelum dan sesudah intervensi (O1–O4, X, O5–O8) pada satu unit atau populasi untuk mengevaluasi perubahan level dan tren.',
      contextualNote: 'Kekuatan desain bergantung pada kestabilan seri praintervensi, tidak adanya peristiwa penyerta tepat saat X, dan konsistensi pencatatan arsip.',
      assumptions: {
        a1: 'Tidak ada peristiwa atau kebijakan lain yang bertepatan waktunya dengan intervensi X (co-intervention / history).',
        a2: 'Definisi operasional, sistem pencatatan, dan instrumen pengumpulan data tetap konsisten sepanjang seluruh seri O1–O8.',
        a3: 'Jumlah titik waktu sebelum dan sesudah intervensi memadai untuk memodelkan tren dasar dan musiman secara stabil.'
      }
    },
    'counterbalanced-design': {
      name: 'Desain Terimbang-Balik (Counterbalanced / Crossover Intact-Group)',
      summary: 'Dua atau lebih kelompok utuh (NR) menerima urutan perlakuan yang dibalik (misalnya X1 lalu X2 versus X2 lalu X1) dengan pengukuran berulang.',
      contextualNote: 'Klasifikasi quasi-experimental mengikuti penempatan kelompok utuh dalam Campbell–Stanley (1963). Istilah counterbalancing tidak otomatis menyiratkan ada atau tidaknya random assignment dan tidak otomatis mengendalikan efek bawaan (carryover) maupun interaksi seleksi-maturasi.',
      assumptions: {
        a1: 'Efek bawaan (carryover) dari perlakuan pertama ke periode kedua diasumsikan nol atau dapat diisolasi melalui masa jeda (washout) yang memadai.',
        a2: 'Status metodologis desain wajib diperiksa berdasarkan mekanisme penempatan urutan kondisi, struktur kelompok (acak vs utuh), dan konteks penerapan.',
        a3: 'Urutan paparan diasumsikan tidak berinteraksi dengan karakteristik bawaan kelompok utuh.'
      }
    },
    'pretest-posttest-control': {
      name: 'Desain Kelompok Kontrol Pretest–Posttest Acak (Pretest–Posttest Control Group)',
      summary: 'Peserta ditempatkan secara acak (R) ke kelompok eksperimen dan kontrol; keduanya menjalani pretest, hanya kelompok eksperimen menerima X, lalu keduanya menjalani posttest.',
      contextualNote: 'Penempatan acak mengendalikan bias seleksi awal dan regresi diferensial, tetapi interaksi antara pretest dan perlakuan (testing) tetap perlu diperhatikan bila instrumen sensitif.',
      assumptions: {
        a1: 'Proses randomisasi (R) benar-benar terlaksana tanpa penyimpangan alokasi maupun kontaminasi antar-kelompok.',
        a2: 'Pretest O1/O3 tidak memicu sensitisasi yang mengubah respons peserta terhadap X pada populasi target.',
        a3: 'Atrisi setelah randomisasi bersifat minimal dan tidak berbeda sistematis antara kelompok eksperimen dan kontrol.'
      }
    },
    'posttest-only-control': {
      name: 'Desain Kelompok Kontrol Posttest Saja Acak (Posttest-Only Control Group)',
      summary: 'Peserta ditempatkan secara acak (R) ke kelompok eksperimen (X lalu O1) dan kontrol (tanpa X lalu O2) tanpa pemberian pretest.',
      contextualNote: 'Menghilangkan pretest mencegah efek sensitisasi pengujian (testing), dengan mengandalkan randomisasi untuk menyetarakan kondisi awal kelompok.',
      assumptions: {
        a1: 'Ukuran sampel dan mekanisme randomisasi (R) memadai untuk menyeimbangkan distribusi karakteristik awal antar-kelompok.',
        a2: 'Tidak terjadi perbedaan angka putus partisipasi (attrition) yang terkait dengan penerimaan perlakuan X.'
      }
    },
    'solomon-four-group': {
      name: 'Desain Empat Kelompok Solomon (Solomon Four-Group)',
      summary: 'Peserta ditempatkan secara acak (R) ke empat kelompok: dua menerima pretest dan dua tidak, guna memisahkan efek perlakuan utama sekaligus efek sensitisasi pretest.',
      contextualNote: 'Struktur empat kelompok memungkinkan pengujian langsung interaksi antara pretest dan perlakuan X, dengan konsekuensi kebutuhan sampel yang lebih besar.',
      assumptions: {
        a1: 'Alokasi acak ke keempat kelompok berjalan serentak dan setara dalam prosedur lapangan.',
        a2: 'Ukuran sampel pada setiap subkelompok cukup memadai untuk menganalisis efek utama maupun interaksi pretest × perlakuan.',
        a3: 'Kondisi sejarah lokal dan tingkat atrisi tetap terkendali sebanding di keempat kelompok.'
      }
    }
  },
  threats: {
    history: {
      name: 'Sejarah (History)',
      definition: 'Peristiwa eksternal yang terjadi di antara pengukuran awal dan akhir selain perlakuan eksperimental X yang dapat memengaruhi variabel hasil.',
      causalImpact: 'Menimbulkan penjelasan tandingan bahwa perubahan hasil disebabkan oleh kejadian lingkungan atau kebijakan paralel, bukan oleh X.',
      statusGuidance: {
        controlled: 'Terjadi bila kelompok pembanding setara mengalami rentang waktu dan konteks eksternal yang sama, meski sejarah lokal spesifik-kelompok tetap harus diawasi.',
        conditional: 'Keberadaan kelompok kontrol membantu menyingkirkan peristiwa umum, tetapi sejarah lokal yang hanya dialami satu kelompok tetap menjadi ancaman bila isolasi kelompok tidak sempurna.',
        vulnerable: 'Tanpa kelompok pembanding bersamaan atau kontrol peristiwa paralel, kejadian eksternal di antara pengukuran tidak dapat dipisahkan dari efek perlakuan.'
      }
    },
    maturation: {
      name: 'Maturasi (Maturation)',
      definition: 'Perubahan biologis, perkembangan, kelelahan, rasa bosan, atau peningkatan pengalaman peserta yang berlangsung seiring berjalannya waktu tanpa kaitan dengan X.',
      causalImpact: 'Perubahan alami dari waktu ke waktu dapat disalahartikan sebagai dampak intervensi.',
      statusGuidance: {
        controlled: 'Kelompok kontrol acak atau seri waktu panjang memisahkan tren perubahan alami peserta dari efek intervensi.',
        conditional: 'Dapat dikendalikan jika laju perubahan perkembangan kelompok pembanding terbukti setara dengan kelompok perlakuan.',
        vulnerable: 'Tanpa kelompok pembanding atau lintasan dasar berulang, perubahan akibat usia, kelelahan, atau pembelajaran alami bercampur langsung dengan efek X.'
      }
    },
    testing: {
      name: 'Pengujian / Efek Pretest (Testing)',
      definition: 'Pengaruh pengalaman mengikuti tes pertama (O1) terhadap skor pada pengukuran berikutnya melalui latihan, ingatan, atau kepekaan terhadap tujuan studi.',
      causalImpact: 'Peningkatan atau perubahan skor posttest dapat berasal dari paparan tes sebelumnya atau interaksi pretest dengan perlakuan.',
      statusGuidance: {
        controlled: 'Tidak ada pretest atau terdapat kelompok acak tanpa pretest sehingga respons pascaperlakuan bebas dari sensitisasi pengujian awal.',
        conditional: 'Kelompok pembanding yang sama-sama menerima pretest mengendalikan efek latihan utama, tetapi tidak otomatis memisahkan interaksi pretest × perlakuan.',
        vulnerable: 'Satu kelompok diuji berulang tanpa pembanding tanpa-pretest sehingga efek latihan atau kepekaan terhadap tes tidak dapat dipisahkan.'
      }
    },
    instrumentation: {
      name: 'Instrumentasi (Instrumentation)',
      definition: 'Perubahan pada alat ukur, kalibrasi, kriteria penilai, atau prosedur pencatatan antara titik pengukuran atau antar-kelompok.',
      causalImpact: 'Pergeseran standar pengukuran tampak seolah-olah terjadi perubahan pada peserta atau unit penelitian.',
      statusGuidance: {
        controlled: 'Pengukuran standar tunggal tanpa perubahan kalibrasi atau penilai buta kondisi menjaga konsistensi skala.',
        conditional: 'Tergantung pada penyamaran penilai (blinding), keandalan alat ukur, dan stabilitas prosedur observasi di seluruh kelompok serta waktu.',
        vulnerable: 'Pengukuran berulang dalam satu kelompok atau seri arsip panjang sangat rentan terhadap perubahan definisi pencatatan, kelelahan penilai, atau efek atap/lantai.'
      }
    },
    'statistical-regression': {
      name: 'Regresi Statistik (Statistical Regression)',
      definition: 'Kecenderungan kelompok yang dipilih karena skor awal sangat ekstrem untuk bergerak mendekati rata-rata populasi pada pengukuran ulang akibat kesalahan pengukuran acak.',
      causalImpact: 'Perbaikan atau penurunan skor pascaperlakuan terjadi secara statistik bahkan tanpa efek kausal perlakuan.',
      statusGuidance: {
        controlled: 'Penempatan acak dari populasi yang sama memastikan kecenderungan regresi ke rata-rata terdistribusi seimbang pada kedua kelompok.',
        conditional: 'Risiko tetap muncul jika sampel dipilih berdasarkan ambang skor ekstrem atau jika reliabilitas pretest rendah.',
        vulnerable: 'Pemilihan kelompok berdasarkan skor ekstrem tanpa randomisasi membuat pergerakan alami menuju rata-rata tampak seperti dampak perlakuan.'
      }
    },
    selection: {
      name: 'Bias Seleksi (Selection)',
      definition: 'Perbedaan sistematis karakteristik awal antara peserta yang menerima perlakuan dan kelompok pembanding sebelum perlakuan diberikan.',
      causalImpact: 'Perbedaan hasil pascaperlakuan mencerminkan perbedaan komposisi awal kelompok, bukan akibat intervensi.',
      statusGuidance: {
        controlled: 'Penempatan acak (R) menyeimbangkan karakteristik awal yang teramati maupun tak teramati secara probabilistik.',
        conditional: 'Tidak ada kelompok kontrol terpisah atau perbandingan dilakukan dalam unit yang sama, sehingga perbedaan komposisi awal tetap bergantung pada stabilitas sampel.',
        vulnerable: 'Kelompok terbentuk secara alami atau sukarela tanpa randomisasi (NR), sehingga ketidaksamaan awal antara kelompok tidak tereliminasi.'
      }
    },
    attrition: {
      name: 'Atrisi / Mortalitas Eksperimental (Attrition)',
      definition: 'Kehilangan peserta secara diferensial atau selektif dari kelompok penelitian sebelum pengukuran akhir selesai.',
      causalImpact: 'Jika peserta yang keluar dari satu kelompok memiliki karakteristik berbeda, kesetaraan awal atau komparabilitas antar-kelompok menjadi rusak.',
      statusGuidance: {
        controlled: 'Hanya tercapai bila tidak ada kehilangan peserta bermakna dan seluruh unit yang dirandomisasi terukur lengkap.',
        conditional: 'Penempatan acak tidak otomatis mencegah atrisi pasca-alokasi; pengendalian bergantung pada tingkat retensi yang tinggi, seimbang, dan analisis sensitivitas.',
        vulnerable: 'Tanpa informasi awal atau tanpa pelacakan kedua kelompok secara setara, peserta yang bertahan tidak mencerminkan komposisi awal kelompok.'
      }
    },
    'selection-maturation': {
      name: 'Interaksi Seleksi–Maturasi (Selection–Maturation Interaction)',
      definition: 'Kondisi ketika kelompok yang berbeda sejak awal (selection) juga berkembang atau berubah dengan kecepatan berbeda seiring waktu (maturation), sehingga menyerupai efek perlakuan.',
      causalImpact: 'Meskipun skor awal tampak berdekatan, lintasan pertumbuhan yang berbeda membuat kelompok perlakuan dan kontrol memisah pada posttest tanpa pengaruh X.',
      statusGuidance: {
        controlled: 'Penempatan acak (R) menyetarakan kelompok pada titik awal sekaligus menyetarakan lintasan perkembangan rata-rata kedua kelompok.',
        conditional: 'Bergantung pada ketercukupan titik observasi dasar untuk memverifikasi kesamaan tren sebelum intervensi.',
        vulnerable: 'Pada kelompok utuh tanpa randomisasi (NR), laju perubahan alami yang berbeda antar-kelompok tetap dapat muncul sebagai efek semu perlakuan.'
      }
    }
  },
  statuses: {
    controlled: {
      label: 'Terkendali (Controlled)',
      operationalDefinition: 'Desain menyediakan mekanisme struktural yang membatasi ancaman tersebut berdasarkan asumsi yang dinyatakan.',
      interpretationNote: 'Bukan jaminan mutlak; tetap mensyaratkan pelaksanaan prosedur lapangan yang sesuai dengan desain.'
    },
    conditional: {
      label: 'Kondisional (Conditional)',
      operationalDefinition: 'Ancaman dapat dikendalikan, tetapi hasilnya bergantung pada kondisi pelaksanaan, kualitas pengukuran, karakteristik sampel, waktu, atau asumsi metodologis tertentu.',
      interpretationNote: 'Peneliti perlu memverifikasi asumsi pendukung serta mendokumentasikan batas penerapannya.'
    },
    vulnerable: {
      label: 'Rentan (Vulnerable)',
      operationalDefinition: 'Desain tidak menyediakan mekanisme pengendalian yang memadai untuk ancaman tersebut dalam konfigurasi dasarnya.',
      interpretationNote: 'Memerlukan modifikasi desain, sumber data tambahan, atau keterbukaan batasan inferensi dalam pelaporan.'
    }
  },
  assessments: {
    'one-shot-case': {
      history: {
        rationale: 'Tidak ada pengukuran awal maupun kelompok pembanding bersamaan untuk memisahkan peristiwa eksternal yang muncul sebelum O1.',
        mechanism: 'Setiap kejadian lingkungan sebelum pengukuran pascaperlakuan langsung tercampur dengan dugaan efek X.',
        assumption: 'Tidak ada kejadian eksternal relevan yang memengaruhi hasil selain X.',
        condition: 'Penambahan kelompok pembanding atau data pra-intervensi diperlukan untuk menilai pengaruh sejarah.'
      },
      maturation: {
        rationale: 'Tidak ada pembanding yang tidak diberi perlakuan untuk menunjukkan perubahan perkembangan alami peserta.',
        mechanism: 'Pertumbuhan, pemulihan spontan, atau kelelahan sebelum O1 tampak menyatu dengan dampak X.',
        assumption: 'Variabel hasil peserta diasumsikan statis secara alami tanpa X.',
        condition: 'Menyertakan kelompok pembanding atau seri waktu dasar memisahkan tren maturasi.'
      },
      testing: {
        rationale: 'Karena tidak ada pretest, paparan tes berulang pada peserta yang sama tidak terjadi secara langsung.',
        mechanism: 'Tidak adanya O0 menghilangkan efek latihan antar-pengukuran, tetapi juga menghilangkan informasi garis dasar.',
        assumption: 'Pengukuran O1 tidak dipengaruhi oleh prosedur penyaringan atau orientasi pra-studi yang menyerupai tes.',
        condition: 'Jika peserta pernah menjalani asesmen persiapan sebelum studi, efek pengujian dapat muncul.'
      },
      instrumentation: {
        rationale: 'Hanya ada satu titik pengukuran sehingga pergeseran instrumen antar-waktu tidak terjadi pada satu kelompok yang sama.',
        mechanism: 'Ancaman muncul apabila standar penilaian pengamat berubah dibanding patokan eksternal atau penilai mengetahui paparan X.',
        assumption: 'Instrumen tunggal terstandar dan penilai tidak terbias oleh pengetahuan tentang perlakuan.',
        condition: 'Penilaian subjektif tanpa blinding atau patokan yang berubah melemahkan keterbandingan O1.'
      },
      'statistical-regression': {
        rationale: 'Tanpa pretest dan kelompok kontrol, bila peserta direkrut karena kondisi ekstrem, perbaikan menuju rata-rata pada O1 disalahartikan sebagai efek X.',
        mechanism: 'Kesalahan pengukuran pada kriteria seleksi awal berbalik ke arah rata-rata saat pengukuran O1.',
        assumption: 'Pemilihan peserta tidak didasarkan pada skor atau gejala ekstrem sesaat.',
        condition: 'Rekrutmen berbasis kriteria skor ekstrem menaikkan kerentanan regresi statistik.'
      },
      selection: {
        rationale: 'Hanya ada satu kelompok terpapar X tanpa kelompok pembanding untuk memeriksa perbedaan komposisi awal.',
        mechanism: 'Karakteristik khusus peserta yang memilih atau dipilih menerima X menjadi penjelasan alternatif atas nilai O1.',
        assumption: 'Kelompok yang diamati diasumsikan mewakili populasi acuan yang tidak terpapar.',
        condition: 'Kehadiran kelompok pembanding terandomisasi dibutuhkan untuk mengendalikan bias seleksi.'
      },
      attrition: {
        rationale: 'Tidak ada pretest atau catatan peserta awal yang keluar sebelum O1 dilakukan.',
        mechanism: 'Peserta yang bertahan hingga pengukuran O1 dapat berupa subkelompok tertentu yang tidak mewakili seluruh peserta awal.',
        assumption: 'Seluruh peserta yang menerima X juga selesai diukur pada O1 tanpa penyusutan selektif.',
        condition: 'Pelaporan jumlah awal versus jumlah akhir yang diukur dapat memperjelas risiko atrisi.'
      },
      'selection-maturation': {
        rationale: 'Tanpa kelompok pembanding dan tanpa pretest, perbedaan karakteristik awal sekaligus laju perubahan kelompok tidak dapat dipisahkan.',
        mechanism: 'Peserta yang dipilih ke X mungkin memang berada pada lintasan perubahan yang berbeda.',
        assumption: 'Tidak ada interaksi antara kriteria keikutsertaan dan kecepatan perubahan alami peserta.',
        condition: 'Penggunaan kelompok kontrol setara dan pengukuran berulang dibutuhkan untuk mendeteksi interaksi ini.'
      }
    },
    'one-group-pretest-posttest': {
      history: {
        rationale: 'Semua peristiwa eksternal antara O1 dan O2 dialami seluruh kelompok bersamaan dengan X tanpa adanya kelompok kontrol.',
        mechanism: 'Perubahan dari O1 ke O2 dapat ditimbulkan oleh peristiwa sosial, kebijakan, atau lingkungan di sela pengukuran.',
        assumption: 'Tidak ada kejadian selain X yang memengaruhi hasil antara O1 dan O2.',
        condition: 'Jarak waktu sangat singkat dalam kondisi terkontrol mengurangi risiko, tetapi tidak menyetarakan kontrol eksternal.'
      },
      maturation: {
        rationale: 'Perubahan perkembangan, pemulihan, atau kelelahan peserta antara O1 dan O2 tercampur dengan efek perlakuan X.',
        mechanism: 'Selisih O2 − O1 menangkap perubahan waktu alami sekaligus dampak X karena tidak ada kelompok tanpa X.',
        assumption: 'Peserta tidak mengalami perubahan psikologis atau biologis bermakna selama interval O1–O2.',
        condition: 'Durasi intervensi yang panjang atau populasi yang sedang berkembang memperbesar ancaman maturasi.'
      },
      testing: {
        rationale: 'Peserta mengerjakan pengukuran pretest O1 sebelum mengalami O2 dengan instrumen serupa.',
        mechanism: 'Keakraban dengan soal, ingatan jawaban, atau kesadaran akan hal yang diukur mengubah skor pada O2.',
        assumption: 'Pengalaman mengikuti O1 tidak mengubah cara peserta merespons X maupun O2.',
        condition: 'Penggunaan tes kognitif/sikap yang reaktif membuat ancaman pengujian sangat menonjol.'
      },
      instrumentation: {
        rationale: 'Perubahan alat ukur, kelelahan penilai, atau pergeseran kalibrasi antara O1 dan O2 langsung memengaruhi selisih skor.',
        mechanism: 'Pergeseran prosedur pencatatan dari pretest ke posttest tampak identik dengan efek intervensi.',
        assumption: 'Kalibrasi instrumen, format tes, dan kriteria penilai identik antara O1 dan O2.',
        condition: 'Instrumen observasional dengan penilai mengetahui fase studi sangat rentan terhadap pergeseran standar.'
      },
      'statistical-regression': {
        rationale: 'Jika satu kelompok dipilih karena skor O1 yang sangat rendah atau sangat tinggi, skor O2 cenderung bergeser ke rata-rata tanpa pengaruh X.',
        mechanism: 'Varians kesalahan acak pada O1 tidak berkorelasi penuh dengan O2 sehingga menghasilkan regresi menuju mean.',
        assumption: 'Kelompok tidak diseleksi berdasarkan nilai pretest ekstrem.',
        condition: 'Intervensi remedial pada kelompok skor terendah sangat rentan terhadap regresi statistik.'
      },
      selection: {
        rationale: 'Karena hanya ada satu kelompok, bias seleksi antar-kelompok tidak berlaku langsung, tetapi hasil tetap bergantung pada cara kelompok tunggal dipilih.',
        mechanism: 'Komposisi awal kelompok memengaruhi seberapa besar perubahan O1 ke O2 dapat terjadi dan digeneralisasikan.',
        assumption: 'Kelompok tunggal yang diteliti mencerminkan populasi target studi.',
        condition: 'Penambahan kelompok pembanding mengubah evaluasi seleksi dari intra-kelompok menjadi antar-kelompok.'
      },
      attrition: {
        rationale: 'Peserta yang keluar antara O1 dan O2 dapat teridentifikasi dari data pretest, tetapi tidak ada kelompok kontrol untuk membandingkan pola keluarnya.',
        mechanism: 'Jika peserta dengan skor O1 tertentu lebih sering gugur, rata-rata O2 kelompok yang bertahan berubah secara semu.',
        assumption: 'Peserta yang menyelesaikan O2 tidak berbeda sistematis dari peserta yang gugur setelah O1.',
        condition: 'Retensi penuh atau analisis sensitivitas atas kasus gugur dapat membatasi distorsi hasil.'
      },
      'selection-maturation': {
        rationale: 'Tanpa kelompok pembanding, karakteristik kelompok yang dipilih dapat berinteraksi dengan perubahan waktu selama interval O1–O2.',
        mechanism: 'Subkelompok tertentu dalam satu kelompok mengalami laju perubahan alami lebih cepat setelah O1.',
        assumption: 'Komposisi peserta tidak memiliki kecenderungan maturasi khusus di sela pengukuran.',
        condition: 'Diperlukan kelompok pembanding sejajar untuk menguji apakah laju perubahan berbeda antar-kelompok.'
      }
    },
    'static-group-comparison': {
      history: {
        rationale: 'Adanya kelompok pembanding membantu mengontrol peristiwa umum jika kedua kelompok diamati pada kurun waktu yang sama, tetapi sejarah lokal masing-masing kelompok tetap bisa berbeda.',
        mechanism: 'Kelompok utuh yang terpapar X bisa mengalami konteks lingkungan berbeda dari kelompok pembanding.',
        assumption: 'Kedua kelompok berada dalam lingkungan peristiwa eksternal yang sebanding sebelum pengukuran O1 dan O2.',
        condition: 'Jika kelompok berasal dari lokasi atau waktu yang berbeda, ancaman sejarah lokal meningkat.'
      },
      maturation: {
        rationale: 'Jika kedua kelompok memiliki komposisi usia atau tahap perkembangan serupa pada periode yang sama, ancaman maturasi berkurang sebagian.',
        mechanism: 'Tanpa randomisasi dan tanpa pretest, perbedaan tahap kematangan awal antar-kelompok tetap tidak dapat dipastikan.',
        assumption: 'Laju perkembangan kedua kelompok selama periode paparan berjalan paralel.',
        condition: 'Perbedaan demografis atau pengalaman awal antar-kelompok membuat maturasi tidak setara.'
      },
      testing: {
        rationale: 'Tidak ada pretest pada kedua kelompok sehingga efek latihan maupun sensitisasi dari pengukuran awal tidak muncul.',
        mechanism: 'Peserta hanya diukur satu kali pada akhir pengamatan (O1 dan O2).',
        assumption: 'Pengukuran O1 dan O2 merupakan paparan tes pertama dalam kerangka studi.',
        condition: 'Status terkendali ini terjaga selama tidak ada penyaringan tersembunyi sebelumnya.'
      },
      instrumentation: {
        rationale: 'Tanpa pretest tidak ada pergeseran antar-waktu dalam studi, tetapi perbedaan cara pengukuran antara kelompok X dan pembanding tetap dapat terjadi.',
        mechanism: 'Pengamat yang mengetahui status kelompok atau perbedaan kondisi administrasi tes memengaruhi perbandingan O1 vs O2.',
        assumption: 'Prosedur, instrumen, dan standar penskoran identik serta bebas bias pengamat di kedua kelompok.',
        condition: 'Penyamaran penilai dan standarisasi administrasi menjaga ancaman tetap rendah.'
      },
      'statistical-regression': {
        rationale: 'Tidak adanya pemilihan ulang berbasis pretest ekstrem mengurangi regresi berulang, namun kelompok yang terbentuk secara alami bisa saja berasal dari subpopulasi ekstrem.',
        mechanism: 'Jika keterpaparan X dipicu oleh status ekstrem sebelumnya, perbandingan pascaperlakuan tetap bias.',
        assumption: 'Paparan X tidak terjadi akibat penunjukan kelompok pada nilai awal ekstrem.',
        condition: 'Bila kelompok dipilih berdasarkan kondisi klinis/akademik ekstrem tanpa pembanding setara, risiko regresi meningkat.'
      },
      selection: {
        rationale: 'Kedua kelompok terbentuk tanpa randomisasi (NR) dan tanpa pretest, sehingga perbedaan antara O1 dan O2 dapat sepenuhnya berasal dari ketidaksamaan awal.',
        mechanism: 'Faktor penyebab seseorang masuk ke kelompok X juga memengaruhi skor hasil pascaperlakuan.',
        assumption: 'Tidak ada perbedaan sistematis antar-kelompok sebelum paparan X.',
        condition: 'Tidak adanya randomisasi membuat asumsi kesetaraan awal sulit dibuktikan secara struktural.'
      },
      attrition: {
        rationale: 'Tanpa pretest dan tanpa pelacakan awal sebelum X, kehilangan peserta selektif pada kelompok perlakuan atau pembanding tidak terlihat pada data O1 dan O2.',
        mechanism: 'Jika individu yang terbebani perlakuan X mengundurkan diri sebelum O1, rata-rata O1 hanya mencerminkan penyintas.',
        assumption: 'Tingkat dan profil pengunduran diri identik di kedua kelompok sejak awal periode paparan.',
        condition: 'Pencatatan daftar penuh peserta awal sebelum X diperlukan untuk mendeteksi atrisi diferensial.'
      },
      'selection-maturation': {
        rationale: 'Perbedaan komposisi awal kelompok utuh (selection) berpotensi disertai laju perkembangan atau perubahan alami yang berbeda (maturation).',
        mechanism: 'Tanpa randomisasi maupun data garis dasar, perbedaan lintasan waktu kedua kelompok tampak sebagai selisih O1 − O2.',
        assumption: 'Kelompok perlakuan dan pembanding memiliki lintasan perubahan alami yang identik.',
        condition: 'Penambahan pretest dan beberapa titik pengamatan membantu memeriksa tren pertumbuhan.'
      }
    },
    'nonequivalent-control-group': {
      history: {
        rationale: 'Kelompok pembanding dengan pretest–posttest membantu menyaring peristiwa umum, tetapi sejarah lokal yang hanya dialami kelompok perlakuan atau kontrol tetap mungkin terjadi.',
        mechanism: 'Peristiwa lokal kelas/unit pada kelompok NR dapat menghasilkan perubahan yang tidak dialami kelompok lain.',
        assumption: 'Kedua kelompok utuh mengalami peristiwa lingkungan eksternal yang setara antara O1–O2 dan O3–O4.',
        condition: 'Pemisahan lokasi atau jadwal antar-kelompok menuntut pemantauan kejadian lokal.'
      },
      maturation: {
        rationale: 'Kelompok pembanding mengontrol perubahan waktu umum, namun karena penempatan tidak acak, laju maturasi kedua kelompok dapat tetap berbeda.',
        mechanism: 'Perubahan perkembangan rata-rata terukur pada kontrol, tetapi tidak menjamin kesamaan laju perubahan.',
        assumption: 'Kedua kelompok memiliki laju perkembangan alami yang sama sepanjang periode penelitian.',
        condition: 'Jika skor pretest O1 dan O3 sangat mirip pada kelompok yang sebanding secara demografis, ancaman berkurang.'
      },
      testing: {
        rationale: 'Kedua kelompok sama-sama menjalani pretest sehingga efek latihan utama terukur pada kelompok kontrol, tetapi interaksi pretest × X tidak terisolasi.',
        mechanism: 'Pretest dapat memekakan kelompok perlakuan terhadap X secara berbeda dibanding kelompok tanpa perlakuan.',
        assumption: 'Pretest tidak berinteraksi dengan intervensi X dalam membentuk respons posttest.',
        condition: 'Pada variabel sikap atau kesadaran sosial, sensitisasi pretest dapat memengaruhi validitas.'
      },
      instrumentation: {
        rationale: 'Dengan prosedur seragam pada kedua kelompok, pergeseran instrumen umum tampak di kelompok kontrol, tetapi bias pengamat per kelompok tetap dapat muncul.',
        mechanism: 'Penilai yang mengetahui mana kelompok perlakuan atau kondisi tes berbeda menghasilkan ketimpangan pengukuran.',
        assumption: 'Instrumen terkalibrasi sama dan penilai konsisten/buta kondisi di kedua kelompok sepanjang waktu.',
        condition: 'Penggunaan protokol terstandar dan penilai independen memperkecil ancaman.'
      },
      'statistical-regression': {
        rationale: 'Pada kelompok kontrol nonekuivalen, jika kelompok perlakuan dipilih karena skor pretest lebih ekstrem (misal kelas remedial), regresi statistik muncul secara asimetris.',
        mechanism: 'Kelompok ekstrem bergeser mendekati rata-rata populasinya sendiri pada posttest sementara kelompok pembanding tidak, meniru efek perlakuan.',
        assumption: 'Pembentukan kelompok tidak didasarkan pada skor pretest yang menyimpang dari rata-rata masing-masing kelompok.',
        condition: 'Pencocokan skor ekstrem dari populasi berbeda sangat rentan menghasilkan regresi artifisial (Campbell & Stanley, 1963; Barnett et al., 2005).'
      },
      selection: {
        rationale: 'Kelompok tidak ditempatkan secara acak (NR), sehingga variabel tak terukur tetap dapat membedakan kelompok perlakuan dan pembanding meskipun ada pretest.',
        mechanism: 'Pretest hanya menangkap skor pada satu instrumen awal, bukan seluruh perbedaan motivasi, latar belakang, atau kapasitas.',
        assumption: 'Perbedaan awal antar-kelompok yang relevan dengan hasil telah terukur dan dapat dimodelkan secara memadai.',
        condition: 'Ketidaksetaraan awal yang besar antara O1 dan O3 memperlemah perbandingan hasil.'
      },
      attrition: {
        rationale: 'Adanya data pretest memungkinkan pemeriksaan karakteristik peserta yang keluar di kedua kelompok, tetapi atrisi diferensial tetap dapat merusak komparabilitas.',
        mechanism: 'Jika peserta dengan karakteristik tertentu lebih banyak mundur dari salah satu kelompok utuh, O2 dan O4 menjadi bias.',
        assumption: 'Tingkat dan profil peserta yang gugur tidak berbeda bermakna antara kelompok perlakuan dan kontrol.',
        condition: 'Pelaporan diagram alur peserta serta analisis karakteristik drop-out diperlukan untuk mengevaluasi risiko.'
      },
      'selection-maturation': {
        rationale: 'Ini merupakan ancaman klasik desain kelompok kontrol nonekuivalen: kelompok yang berbeda saat seleksi dapat berkembang dengan kecepatan berbeda dari pretest ke posttest.',
        mechanism: 'Meskipun O1 dan O3 berdekatan, salah satu kelompok tumbuh lebih cepat secara alami sehingga O2 melampaui O4 tanpa efek X (fan-spread atau selisih laju).',
        assumption: 'Lintasan pertumbuhan kedua kelompok paralel apabila tidak ada intervensi.',
        condition: 'Penambahan titik pengukuran praintervensi (pretest ganda) diperlukan untuk memeriksa kesetaraan tren.'
      }
    },
    'interrupted-time-series': {
      history: {
        rationale: 'Ini adalah ancaman utama seri waktu terinterupsi tunggal: setiap peristiwa atau kebijakan eksternal yang bertepatan dengan waktu X akan tampak seperti efek X.',
        mechanism: 'Karena tidak ada kelompok kontrol seri waktu pembanding, intervensi paralel tepat pada titik interupsi tidak terpisahkan.',
        assumption: 'Tidak ada peristiwa atau perubahan kebijakan lain yang muncul bersamaan dengan penerapan X.',
        condition: 'Penambahan seri waktu pembanding atau dokumentasi kronologis peristiwa eksternal sangat disarankan (Lopez Bernal et al., 2017).'
      },
      maturation: {
        rationale: 'Serangkaian observasi O1–O4 sebelum perlakuan menampakkan tren pertumbuhan atau fluktuasi alami sehingga perubahan mendadak setelah X tidak mudah tertukar dengan maturasi bertahap.',
        mechanism: 'Tren perkembangan kontinyu terekam pada garis dasar pra-intervensi dan dapat diekstrapolasi sebagai pembanding struktural.',
        assumption: 'Perubahan akibat maturasi bersifat bertahap dan berkelanjutan, bukan melonjak mendadak tepat saat X.',
        condition: 'Terjaga selama jumlah titik baseline cukup dan efek musiman dimodelkan secara tepat.'
      },
      testing: {
        rationale: 'Pengukuran berulang biasanya berasal dari arsip rutin yang tidak reaktif, namun bila pengukuran dilakukan langsung ke peserta berulang kali, efek latihan atau kejenuhan dapat terjadi.',
        mechanism: 'Jika instrumen aktif diujikan pada individu yang sama sepanjang O1–O8, perubahan respons akibat pengulangan bisa muncul.',
        assumption: 'Data observasi bersifat non-reaktif (misalnya data arsip) atau efek pengujian telah stabil selama seri baseline O1–O4.',
        condition: 'Bila instrumen baru atau tes reaktif mulai dipakai dekat saat X, risiko testing meningkat.'
      },
      instrumentation: {
        rationale: 'Perubahan sistem pencatatan administratif, definisi kasus, atau alat ukur yang sering terjadi bersamaan dengan perubahan kebijakan akan meniru efek intervensi.',
        mechanism: 'Lonjakan angka dari O4 ke O5 dapat sepenuhnya disebabkan oleh perubahan kriteria pelaporan atau instrumen pencatatan.',
        assumption: 'Kriteria pengkodean, instrumen, dan cakupan pencatatan identik dari O1 sampai O8.',
        condition: 'Reformasi kebijakan sering dibarengi pembaruan pencatatan data, sehingga audit definisi instrumen sangat krusial dihindari biasnya (dibaca sebagai sangat penting).'
      },
      'statistical-regression': {
        rationale: 'Seri baseline membedakan fluktuasi acak dari tren, kecuali bila intervensi X sengaja dipicu oleh lonjakan ekstrem sesaat pada O4.',
        mechanism: 'Jika kebijakan ditetapkan tepat karena titik O4 mencapai puncak ekstrem sementara, penurunan pada O5 mencerminkan regresi kembali ke tingkat normal.',
        assumption: 'Waktu penerapan X tidak dipilih semata-mata sebagai reaksi terhadap satu titik ekstrem pada O4.',
        condition: 'Pemeriksaan panjang seri baseline dan pengecualian titik pemicu membantu menguji adanya regresi.'
      },
      selection: {
        rationale: 'Unit atau populasi yang diamati umumnya sama sepanjang seri waktu, tetapi pergantian komposisi penduduk/peserta di tengah periode tetap dapat terjadi.',
        mechanism: 'Jika migrasi atau perubahan kriteria keanggotaan unit terjadi dekat waktu X, komposisi sampel O5–O8 berbeda dari O1–O4.',
        assumption: 'Komposisi populasi atau unit agregat relatif stabil sepanjang periode O1–O8.',
        condition: 'Pemantauan indikator demografis/komposisi unit di seluruh titik waktu menjaga asumsi stabilitas.'
      },
      attrition: {
        rationale: 'Pada data agregat populasi, atrisi sering terwujud sebagai perubahan jumlah pelapor atau unit yang keluar dari pencatatan.',
        mechanism: 'Hilangnya subkelompok tertentu setelah intervensi mengubah pembilang/penyebut atau rata-rata seri pasca-intervensi.',
        assumption: 'Cakupan pelaporan dan partisipasi unit tidak menyusut selektif setelah X.',
        condition: 'Pelacakan ukuran populasi berisiko (denominator) di setiap titik waktu diperlukan.'
      },
      'selection-maturation': {
        rationale: 'Komposisi unit umumnya stabil dan tren pertumbuhan teramati pada O1–O4, tetapi perubahan komposisi mendadak yang mengubah tren laju perkembangan tetap mungkin terjadi.',
        mechanism: 'Masuknya kohort baru dengan tren pertumbuhan berbeda mengubah kemiringan seri pascaperlakuan.',
        assumption: 'Tidak ada pergeseran kohort yang mengubah laju tren alami tepat pada masa intervensi.',
        condition: 'Analisis subkelompok stabil atau seri waktu pembanding dapat memverifikasi kestabilan tren.'
      }
    },
    'counterbalanced-design': {
      history: {
        rationale: 'Setiap kelompok menerima semua kondisi secara bergantian sehingga peristiwa eksternal periodik dapat dibandingkan lintas periode, namun interaksi periode × perlakuan tetap bisa muncul.',
        mechanism: 'Jika suatu kejadian eksternal terjadi pada periode 1 dan memengaruhi kondisi X1 pada G1 serta X2 pada G2 secara berbeda, hasil tetap terdistorsi.',
        assumption: 'Peristiwa eksternal di setiap periode memengaruhi kedua perlakuan secara aditif tanpa interaksi.',
        condition: 'Jadwal pemberian kondisi dan kejadian eksternal di tiap periode harus dipantau cermat.'
      },
      maturation: {
        rationale: 'Efek urutan waktu umum (latihan, kelelahan, kebosanan) tersebar silang antar-perlakuan, tetapi bila efek kelelahan berinteraksi dengan jenis perlakuan, penyeimbangan tidak sempurna.',
        mechanism: 'Perubahan kondisi peserta dari periode 1 ke periode 2 harus sama besar untuk kedua urutan agar saling meniadakan.',
        assumption: 'Efek maturasi/urutan bersifat aditif dan simetris pada urutan X1→X2 maupun X2→X1.',
        condition: 'Jarak antar-periode yang seimbang dan pengecekan efek urutan diperlukan.'
      },
      testing: {
        rationale: 'Semua peserta menjalani pengukuran berulang O1–O4, sehingga sensitisasi pengujian muncul di kedua kelompok namun dapat menyisakan carryover antar-kondisi.',
        mechanism: 'Paparan pengukuran dan perlakuan awal X1 dapat mengubah respons peserta terhadap X2 pada periode berikutnya.',
        assumption: 'Tidak ada efek bawaan (carryover) maupun efek latihan diferensial antar-perlakuan.',
        condition: 'Periode washout yang memadai dan analisis efek urutan membantu mendeteksi carryover.'
      },
      instrumentation: {
        rationale: 'Pengukuran paralel di kedua urutan mengurangi bias waktu tunggal, tetapi pergeseran kriteria penilai antar-periode atau bentuk tes paralel tetap berisiko.',
        mechanism: 'Jika instrumen periode 1 dan periode 2 tidak setara atau penilai kelelahan pada periode akhir, perkiraan efek perlakuan menjadi bias.',
        assumption: 'Bentuk tes paralel dan kalibrasi pengukuran ekuivalen di seluruh periode.',
        condition: 'Penyamaran penilai terhadap urutan kondisi dan kalibrasi antar-periode wajib dijaga.'
      },
      'statistical-regression': {
        rationale: 'Jika kelompok tidak dipilih dari skor ekstrem dan seluruh peserta mengalami kedua kondisi, regresi asimetris berkurang, namun pemilihan kelompok awal yang timpang tetap berisiko.',
        mechanism: 'Perbedaan varians kesalahan antar-kelompok utuh pada pengukuran pertama dapat terbawa ke perbandingan antar-kondisi.',
        assumption: 'Kelompok urutan tidak dibentuk berdasarkan skor ekstrem yang berbeda.',
        condition: 'Pemeriksaan distribusi skor periode pertama di kedua urutan dapat mendeteksi anomali.'
      },
      selection: {
        rationale: 'Karena setiap kelompok utuh mengalami semua perlakuan, perbandingan dalam-subjek meredam perbedaan tetap antar-kelompok; namun penempatan kelompok ke urutan tetap NR (kecuali bila dirandomisasi).',
        mechanism: 'Perbedaan tetap antar-kelompok diseimbangkan di kedua kondisi apabila tidak ada interaksi dengan urutan atau waktu.',
        assumption: 'Tidak ada interaksi antara keanggotaan kelompok utuh (selection) dan urutan perlakuan.',
        condition: 'Status desain harus diperiksa dari mekanisme alokasi urutan dan struktur kelompok sebenarnya (Campbell & Stanley, 1963).'
      },
      attrition: {
        rationale: 'Karena pengukuran berulang menuntut peserta hadir di seluruh periode, peserta yang gugur setelah periode 1 menghilangkan data kondisi kedua secara tidak seimbang.',
        mechanism: 'Jika salah satu perlakuan awal memicu lebih banyak peserta keluar sebelum periode 2, perbandingan lintas-kondisi menjadi bias.',
        assumption: 'Retensi peserta tetap tinggi dan seimbang dari periode 1 ke periode 2 di kedua urutan.',
        condition: 'Evaluasi tingkat drop-out per kondisi awal diperlukan sebelum menafsirkan selisih kondisi.'
      },
      'selection-maturation': {
        rationale: 'Dalam desain counterbalanced kelompok utuh tanpa randomisasi (NR), kelompok G1 dan G2 yang berbeda sejak awal dapat memiliki laju perubahan/kelelahan berbeda antar-periode.',
        mechanism: 'Interaksi antara komposisi kelompok utuh dan perubahan waktu (selection × maturation) tidak otomatis tereliminasi oleh pembalikan urutan perlakuan.',
        assumption: 'Kedua kelompok utuh memiliki laju perkembangan dan kelelahan yang seragam dari periode 1 ke periode 2.',
        condition: 'Penggunaan random assignment ke urutan dan pemeriksaan interaksi kelompok × periode memperkuat kontrol.'
      }
    },
    'pretest-posttest-control': {
      history: {
        rationale: 'Penempatan acak dalam periode waktu yang sama mengendalikan peristiwa sejarah umum, namun sejarah lokal khusus yang hanya menimpa satu kelompok (misalnya dinamika sesi terpisah) tetap mungkin terjadi.',
        mechanism: 'Jika perlakuan diberikan dalam sesi kelompok terpisah, peristiwa unik pada sesi eksperimen tidak dialami kelompok kontrol.',
        assumption: 'Kedua kelompok menghadapi kondisi lingkungan eksternal yang setara kecuali perlakuan X.',
        condition: 'Pengacakan tingkat individu dengan sesi tercampur atau prosedur seragam membatasi ancaman sejarah lokal.'
      },
      maturation: {
        rationale: 'Penempatan acak (R) memastikan kelompok eksperimen dan kontrol berasal dari populasi yang sama dengan peluang perkembangan alami yang setara selama interval penelitian.',
        mechanism: 'Perubahan biologis, kelelahan, atau waktu terukur secara seimbang pada kelompok kontrol O3–O4.',
        assumption: 'Interval pengukuran O1–O2 dan O3–O4 berlangsung simultan dan seragam.',
        condition: 'Kontrol tetap terjaga selama tidak ada perbedaan jadwal pengukuran antara kedua kelompok.'
      },
      testing: {
        rationale: 'Efek utama pretest terjadi di kedua kelompok sehingga selisih pascaperlakuan meniadakan latihan tes tunggal, tetapi interaksi antara pretest dan X tidak dapat diuji langsung tanpa kelompok tanpa-pretest.',
        mechanism: 'Pretest dapat mengubah kepekaan peserta terhadap intervensi X sehingga efek X hanya berlaku bagi peserta yang pernah di-pretest.',
        assumption: 'Pretest tidak memicu sensitisasi yang berinteraksi dengan perlakuan X.',
        condition: 'Bila risiko sensitisasi pretest tinggi, desain posttest-only atau Solomon empat kelompok lebih tepat.'
      },
      instrumentation: {
        rationale: 'Penggunaan prosedur yang sama mengendalikan pergeseran umum, tetapi jika penilai atau pengadministrasi mengetahui alokasi kelompok, bias instrumentasi tetap dapat terjadi.',
        mechanism: 'Ekspektansi penilai terhadap kelompok eksperimen dapat menggeser penyekoran O2 dibanding O4.',
        assumption: 'Penilai tidak mengetahui status alokasi kelompok (blinding) dan alat ukur terstandar identik.',
        condition: 'Penerapan protokol pengumpulan data tersamar menjaga ancaman tetap terkendali.'
      },
      'statistical-regression': {
        rationale: 'Meskipun seluruh sampel dipilih dari skor ekstrem sekalipun, penempatan acak (R) membuat kedua kelompok mengalami tingkat regresi ke rata-rata yang sebanding.',
        mechanism: 'Pergeseran statistik menuju mean muncul baik pada kelompok perlakuan maupun kontrol sehingga tidak menciptakan selisih palsu.',
        assumption: 'Alokasi acak dilaksanakan dengan benar tanpa penukaran peserta antar-kelompok setelah pretest.',
        condition: 'Retensi seimbang menjaga kesetaraan regresi antar-kelompok.'
      },
      selection: {
        rationale: 'Penempatan acak (R) menyeimbangkan secara probabilistik karakteristik awal yang teramati maupun tak teramati di antara kelompok eksperimen dan kontrol.',
        mechanism: 'Tidak ada mekanisme seleksi sistematis yang mengarahkan peserta tertentu hanya ke perlakuan atau kontrol.',
        assumption: 'Prosedur randomisasi berjalan utuh tanpa campur tangan preferensi peserta maupun peneliti.',
        condition: 'Penyembunyian alokasi (allocation concealment) menjaga keutuhan randomisasi.'
      },
      attrition: {
        rationale: 'Randomisasi hanya menjamin kesetaraan pada saat alokasi awal; jika peserta gugur secara diferensial setelah mengetahui perlakuan atau mengalami beban berbeda, kesetaraan awal menjadi rusak.',
        mechanism: 'Peserta yang keluar dari kelompok X dapat berbeda karakteristiknya dari peserta yang keluar di kelompok kontrol.',
        assumption: 'Tingkat atrisi rendah dan alasan keluarnya peserta tidak terkait dengan perlakuan X.',
        condition: 'Pelaporan tingkat atrisi per kelompok dan analisis sensitivitas (misal intention-to-treat) wajib diperiksa (Appelbaum et al., 2018).'
      },
      'selection-maturation': {
        rationale: 'Karena penempatan acak menyetarakan komposisi awal kedua kelompok, ekspektasi laju perkembangan alami kedua kelompok juga setara.',
        mechanism: 'Tidak ada perbedaan sistemik antara kelompok yang dapat berinteraksi dengan perkembangan waktu.',
        assumption: 'Randomisasi berhasil dan tidak rusak oleh atrisi diferensial selama interval studi.',
        condition: 'Jika terjadi drop-out selektif yang besar, risiko interaksi komposisi sisa dengan waktu dapat muncul kembali.'
      }
    },
    'posttest-only-control': {
      history: {
        rationale: 'Kelompok kontrol acak bersamaan mengendalikan peristiwa eksternal umum, sementara kejadian lokal khusus satu kelompok atau sesi tetap perlu dicegah.',
        mechanism: 'Perbandingan serentak antara O1 dan O2 memisahkan perubahan lingkungan bersama dari efek perlakuan X.',
        assumption: 'Kedua kelompok menjalani kondisi eksternal yang setara di luar manipulasi X.',
        condition: 'Penyelenggaraan sesi paralel dengan kondisi lingkungan seragam mengurangi sejarah lokal.'
      },
      maturation: {
        rationale: 'Penempatan acak (R) menyetarakan distribusi usia, kelelahan, dan tingkat perkembangan awal pada kedua kelompok selama rentang studi.',
        mechanism: 'Perubahan alami yang muncul hingga waktu pengukuran terwakili setara pada O1 maupun O2.',
        assumption: 'Kedua kelompok diukur dalam jangka waktu yang sama setelah titik alokasi acak.',
        condition: 'Sinkronisasi waktu pengukuran antar-kelompok mempertahankan kontrol maturasi.'
      },
      testing: {
        rationale: 'Tidak adanya pretest menghilangkan sepenuhnya efek latihan maupun sensitisasi dari pengukuran awal terhadap perlakuan maupun posttest.',
        mechanism: 'O1 dan O2 merupakan pengukuran pertama yang dihadapi peserta dalam penelitian.',
        assumption: 'Tidak ada pengukuran pra-studi tersembunyi yang identik dengan tes akhir.',
        condition: 'Kontrol penuh atas testing tetap terjaga selama tidak ada pra-asesmen yang reaktif.'
      },
      instrumentation: {
        rationale: 'Pengukuran tunggal di akhir studi menghilangkan pergeseran instrumen pra–pasca dalam diri peserta, namun bias penilai atau perbedaan administrasi antar-kelompok tetap mungkin terjadi.',
        mechanism: 'Penilai yang mengetahui siapa penerima perlakuan X dapat memberi skor O1 secara berbeda dari O2.',
        assumption: 'Instrumen tunggal terkalibrasi dan penilai/pengadministrasi disamarkan terhadap kondisi peserta.',
        condition: 'Blinding pengukur dan keseragaman protokol administrasi menjaga objektivitas.'
      },
      'statistical-regression': {
        rationale: 'Penempatan acak (R) memastikan kecenderungan regresi ke rata-rata dari titik awal ekstrem terdistribusi sama pada kelompok eksperimen dan kontrol.',
        mechanism: 'Meskipun ada seleksi awal dari subpopulasi tertentu sebelum R, alokasi acak membagi kecenderungan regresi secara seimbang.',
        assumption: 'Randomisasi terjadi setelah kriteria inklusi ditetapkan dan sebelum alokasi perlakuan.',
        condition: 'Keutuhan prosedur R sebelum pemberian X mempertahankan kontrol regresi.'
      },
      selection: {
        rationale: 'Penempatan acak (R) merupakan mekanisme struktural untuk menyetarakan komposisi awal kelompok eksperimen dan kontrol tanpa memerlukan pretest.',
        mechanism: 'Alokasi acak mencegah faktor pembaur awal berasosiasi secara sistematis dengan penerimaan X.',
        assumption: 'Ukuran sampel cukup memadai agar randomisasi efektif menyeimbangkan kovariat penting.',
        condition: 'Pada sampel sangat kecil, ketimpangan acak kebetulan tetap dapat terjadi dan perlu dilaporkan.'
      },
      attrition: {
        rationale: 'Tanpa pretest, sulit memeriksa karakteristik awal peserta yang gugur di tengah jalan; oleh karena itu atrisi diferensial menjadi ancaman penting yang bergantung pada pelacakan pasca-alokasi.',
        mechanism: 'Jika peserta keluar setelah alokasi sebelum O1 atau O2, data tentang siapa yang hilang lebih terbatas dibanding desain dengan pretest.',
        assumption: 'Hampir seluruh peserta yang dirandomisasi menyelesaikan pengukuran akhir di kedua kelompok.',
        condition: 'Pencatatan dasar demografis saat randomisasi serta penekanan tingkat atrisi diperlukan.'
      },
      'selection-maturation': {
        rationale: 'Penempatan acak menyetarakan komposisi kelompok sekaligus ekspektasi laju perkembangan alami di antara keduanya.',
        mechanism: 'Tidak adanya bias seleksi awal mencegah perbedaan laju perubahan alami yang sistematis antar-kelompok.',
        assumption: 'Randomisasi berjalan utuh dan kedua kelompok diamati pada rentang waktu yang sama.',
        condition: 'Terjaga selama tidak ada atrisi diferensial yang mengubah komposisi salah satu kelompok.'
      }
    },
    'solomon-four-group': {
      history: {
        rationale: 'Keberadaan kelompok kontrol sejajar pada kondisi ber-pretest maupun tanpa-pretest memisahkan peristiwa eksternal umum, tetapi sejarah lokal khusus satu subkelompok tetap perlu dicegah.',
        mechanism: 'Jika satu dari empat subkelompok mengalami peristiwa unik saat pelaksanaan, hasil subkelompok itu menyimpang.',
        assumption: 'Keempat kelompok acak menjalani studi dalam kurun waktu dan kondisi lingkungan yang sebanding.',
        condition: 'Pelaksanaan serentak dan penyamaan lingkungan operasional menjaga kontrol sejarah.'
      },
      maturation: {
        rationale: 'Alokasi acak ke empat kelompok memastikan perubahan perkembangan alami tersebar merata lintas seluruh kondisi.',
        mechanism: 'Kelompok pembanding dengan dan tanpa pretest sama-sama mencerminkan laju maturasi dasar.',
        assumption: 'Interval pelaksanaan untuk keempat kelompok berlangsung seragam.',
        condition: 'Kontrol tetap terjaga bila penjadwalan keempat kelompok konsisten.'
      },
      testing: {
        rationale: 'Struktur dua kelompok dengan pretest dan dua kelompok tanpa pretest memungkinkan peneliti menguji secara langsung efek utama pengujian sekaligus interaksi pretest × perlakuan.',
        mechanism: 'Perbandingan O5 dan O6 mengukur efek X murni tanpa pretest, sedangkan perbandingan lintas empat sel mengisolasi sensitisasi pretest.',
        assumption: 'Keempat kelompok benar-benar setara melalui randomisasi awal.',
        condition: 'Kekuatan analisis interaksi mensyaratkan ukuran sampel yang cukup di setiap sel.'
      },
      instrumentation: {
        rationale: 'Keberadaan empat kelompok kontrol–perlakuan membantu memantau konsistensi, namun blinding pengukur dan keseragaman administrasi antar-empat kelompok tetap harus dijaga.',
        mechanism: 'Perbedaan kelelahan pengadministrasi atau pengetahuan penilai atas alokasi empat kelompok dapat menimbulkan bias pengukuran.',
        assumption: 'Instrumen dan standar penyekoran konsisten serta pengukur tersamar terhadap keanggotaan kelompok.',
        condition: 'Standarisasi protokol di keempat kelompok mempertahankan konsistensi instrumentasi.'
      },
      'statistical-regression': {
        rationale: 'Alokasi acak (R) ke keempat kelompok menyeimbangkan potensi regresi statistik di seluruh kondisi.',
        mechanism: 'Setiap kecenderungan kembali ke mean terbagi seimbang di antara kelompok perlakuan dan kontrol.',
        assumption: 'Randomisasi dilakukan secara utuh sebelum pembagian pretest maupun perlakuan.',
        condition: 'Terjaga selama tidak ada realokasi peserta pasca-pretest.'
      },
      selection: {
        rationale: 'Penempatan acak (R) ke keempat kelompok menyeimbangkan karakteristik awal peserta pada seluruh sel desain.',
        mechanism: 'Alokasi acak meniadakan perbedaan sistematis awal antar-kelompok.',
        assumption: 'Prosedur randomisasi berjalan seragam dengan jumlah peserta yang memadai di keempat sel.',
        condition: 'Keutuhan alokasi acak dan pencegahan pertukaran kelompok menjamin kontrol seleksi.'
      },
      attrition: {
        rationale: 'Meski tergolong eksperimen murni yang kuat, kelompok ber-pretest menanggung beban pengukuran lebih tinggi sehingga berpotensi mengalami atrisi berbeda dibanding kelompok tanpa-pretest.',
        mechanism: 'Kehilangan peserta diferensial lintas empat sel dapat mendistorsi perbandingan antar-kelompok.',
        assumption: 'Tingkat retensi tetap rendah perbedaannya dan seimbang di keempat kelompok.',
        condition: 'Pemantauan alur peserta dari randomisasi hingga analisis per sel wajib dilaporkan (Appelbaum et al., 2018).'
      },
      'selection-maturation': {
        rationale: 'Penempatan acak ke empat kelompok menyetarakan profil awal dan laju perkembangan alami di seluruh kondisi desain.',
        mechanism: 'Tidak ada ketimpangan seleksi yang dapat berinteraksi dengan waktu di antara kelompok.',
        assumption: 'Randomisasi berjalan baik dan komposisi keempat kelompok tetap utuh hingga posttest.',
        condition: 'Terjaga apabila atrisi lintas keempat sel minimal dan tidak selektif.'
      }
    }
  },
  cases: {
    fit: {
      optimal: {
        label: 'Sesuai Optimal (Optimal Fit)',
        scopeNote: 'Menunjukkan desain paling sesuai di antara kandidat berdasarkan seluruh batasan skenario ini, bukan klaim bahwa desain terbaik secara universal atau menjamin inferensi kausal.'
      },
      acceptable: {
        label: 'Dapat Diterima Bersyarat (Acceptable Fit)',
        scopeNote: 'Desain masih dapat dipakai pada sebagian konteks skenario, tetapi mengandung keterbatasan atau memerlukan asumsi dan mitigasi tambahan.'
      },
      misaligned: {
        label: 'Tidak Selaras (Misaligned)',
        scopeNote: 'Desain melanggar satu atau lebih batasan utama skenario yang dinyatakan.'
      }
    },
    'intact-classrooms': {
      title: 'Studi Kasus 1: Intervensi Kelas Utuh Tanpa Randomisasi',
      scenario: 'Peneliti mengevaluasi modul literasi digital di dua sekolah menengah. Kepala sekolah tidak mengizinkan pengacakan siswa ke kelas baru, sehingga peneliti harus memakai dua kelas yang sudah terbentuk (satu kelas menerima modul baru, satu kelas memakai metode reguler) dengan pengukuran sebelum dan sesudah program.',
      context: 'Konteks pendidikan lapangan dengan kelompok kelas utuh (intact groups), penempatan tanpa randomisasi (NR), kelompok pembanding tersedia, dan pretest dapat diberikan.',
      decisionCriteria: 'Prioritaskan desain yang mengakomodasi kelompok utuh tanpa memaksakan randomisasi yang dilarang, sambil tetap menyediakan pretest dan kelompok pembanding untuk memetakan perbedaan awal.',
      overviewRationale: 'Karena pengacakan tingkat individu tidak diizinkan tetapi tersedia kelompok pembanding dan pretest, desain kelompok kontrol nonekuivalen selaras dengan batasan lapangan sambil menuntut kewaspadaan terhadap bias seleksi, regresi statistik, dan interaksi seleksi–maturasi.',
      rationales: {
        optimal: 'Desain Kelompok Kontrol Nonekuivalen memenuhi seluruh batasan skenario: menggunakan kelompok kelas utuh (NR), mempertahankan kelompok pembanding paralel, dan menyertakan pretest untuk memeriksa kesetaraan awal.',
        acceptable: 'Desain ini masih dapat dilaksanakan pada kondisi tanpa randomisasi, tetapi kehilangan pretest atau kehilangan kelompok pembanding mengurangi kemampuan menilai perbedaan awal dan peristiwa paralel.',
        misaligned: 'Desain ini mensyaratkan penempatan acak (R) yang secara eksplisit dilarang oleh kebijakan sekolah pada skenario ini.'
      },
      limitations: {
        optimal: 'Tetap rentan terhadap perbedaan tak terukur antar-kelas, regresi statistik bila kelas dipilih berdasarkan skor ekstrem, serta laju perkembangan kelas yang berbeda (selection–maturation).',
        acceptable: 'Tanpa pretest atau tanpa kelompok kontrol, perbedaan akhir kelas sulit dibedakan dari perbedaan komposisi awal maupun peristiwa sekolah paralel.',
        misaligned: 'Ketidakcocokan dengan larangan randomisasi membuat rancangan ini tidak layak diterapkan tanpa perubahan izin penelitian.'
      },
      considerations: {
        optimal: 'Dokumentasikan komparabilitas demografis kedua kelas, uji kesetaraan pretest, dan hindari pemilihan kelas berdasarkan skor pretest ekstrem.',
        acceptable: 'Pertimbangkan menambah titik pengukuran awal atau kelompok pembanding agar ancaman seleksi dan sejarah tidak mendominasi penafsiran.',
        misaligned: 'Gunakan desain kuasi-eksperimen yang menghormati struktur kelas utuh jika randomisasi individu maupun klaster tidak dimungkinkan.'
      }
    },
    'lab-pretest-sensitivity': {
      title: 'Studi Kasus 2: Eksperimen Laboratorium dengan Sensitivitas Efek Pretest',
      scenario: 'Peneliti psikologi sosial menguji pengaruh pembingkaian pesan terhadap sikap pro-lingkungan di laboratorium. Pengacakan peserta tersedia penuh, tetapi penggunaan kuesioner sikap awal (pretest) berisiko membuat peserta menebak hipotesis studi dan mengubah reaksi mereka terhadap pesan.',
      context: 'Konteks laboratorium dengan randomisasi penuh (R), kelompok pembanding tersedia, dan kepekaan tinggi terhadap efek sensitisasi pretest (testing).',
      decisionCriteria: 'Gunakan penempatan acak untuk menyetarakan kelompok sekaligus menghindari atau mengisolasi interaksi antara pretest dan paparan perlakuan.',
      overviewRationale: 'Dengan randomisasi penuh dan sensitivitas pretest yang tinggi, penghilangan pretest pada Posttest-Only Control Group mencegah efek sensitisasi secara efisien, sementara Solomon Four-Group dapat dipakai jika peneliti ingin mengestimasi efek sensitisasi secara eksplisit.',
      rationales: {
        optimal: 'Desain Posttest-Only Control Group memanfaatkan randomisasi (R) untuk menyetarakan kondisi awal dan meniadakan pretest sehingga ancaman sensitisasi pengujian (testing) terhindari sepenuhnya.',
        acceptable: 'Desain Solomon Four-Group juga mencegah kontaminasi pada dua subkelompok tanpa-pretest sekaligus menguji interaksi pretest × perlakuan, tetapi menuntut empat kelompok acak dan sampel jauh lebih besar.',
        misaligned: 'Desain ini tidak memadai untuk skenario sensitivitas pretest karena tetap memakai pretest yang memekakan peserta terhadap hipotesis, atau tidak memanfaatkan penempatan acak yang tersedia.'
      },
      limitations: {
        optimal: 'Tanpa pretest, peneliti tidak memiliki skor awal individu untuk analisis kovariat atau pemeriksaan karakteristik peserta yang gugur bila terjadi atrisi.',
        acceptable: 'Kebutuhan jumlah peserta yang besar dan kerumitan logistik empat kelompok dapat melebihi kapasitas laboratorium.',
        misaligned: 'Risiko sensitisasi hipotesis oleh pretest atau hilangnya kontrol seleksi dari randomisasi merusak keterbandingan hasil.'
      },
      considerations: {
        optimal: 'Pastikan ukuran sampel cukup untuk efektivitas randomisasi, catat karakteristik dasar non-reaktif saat pendaftaran, dan laporkan tingkat atrisi.',
        acceptable: 'Gunakan Solomon Four-Group hanya bila pertanyaan penelitian memang menuntut kuantifikasi efek sensitisasi pretest dan ukuran sampel mencukupi.',
        misaligned: 'Manfaatkan kapabilitas randomisasi laboratorium dan hilangkan pretest yang reaktif jika fokus utama adalah menguji efek perlakuan bebas sensitisasi.'
      }
    },
    'policy-archival-time-series': {
      title: 'Studi Kasus 3: Evaluasi Kebijakan Menggunakan Arsip Seri Waktu',
      scenario: 'Dinas kesehatan kota memberlakukan regulasi pembatasan jam iklan tertentu secara serentak di seluruh wilayah. Tidak ada wilayah pembanding yang dapat diacak atau dipisahkan, namun tersedia catatan arsip bulanan indikator perilaku selama beberapa tahun sebelum dan sesudah regulasi berlaku.',
      context: 'Evaluasi kebijakan publik dengan satu populasi, tanpa randomisasi, tanpa kelompok kontrol, serta tersedia rangkaian data arsip berkala sebelum dan sesudah intervensi.',
      decisionCriteria: 'Pilih desain yang memanfaatkan banyak titik observasi pra- dan pasca-intervensi untuk membedakan tren historis dari perubahan level atau kemiringan pasca-kebijakan.',
      overviewRationale: 'Ketika arsip observasi berkala tersedia pada satu populasi tanpa kelompok kontrol, Interrupted Time-Series memanfaatkan lintasan baseline O1–O4 untuk memantau tren dan maturasi, meski tetap menuntut kehati-hatian terhadap peristiwa penyerta (history) dan perubahan pencatatan arsip (instrumentation).',
      rationales: {
        optimal: 'Desain Interrupted Time-Series mengoptimalkan data arsip berulang sebelum dan sesudah kebijakan (O1–O4, X, O5–O8) untuk memisahkan tren dasar alami dari perubahan tepat setelah regulasi.',
        acceptable: 'Desain Satu Kelompok Pretest–Posttest hanya membandingkan satu titik sebelum dan satu titik sesudah sehingga membuang informasi tren seri waktu yang tersedia dan sangat rentan terhadap maturasi serta regresi.',
        misaligned: 'Desain ini mengabaikan data arsip praintervensi yang tersedia (One-Shot Case) atau mengasumsikan randomisasi dan kelompok kontrol yang tidak ada dalam skenario kebijakan tunggal.'
      },
      limitations: {
        optimal: 'Masih rentan terhadap peristiwa atau kebijakan lain yang terjadi bersamaan dengan tanggal regulasi (history) serta perubahan definisi pencatatan arsip (instrumentation).',
        acceptable: 'Membandingkan hanya dua titik tunggal menyamarkan tren musiman maupun kecenderungan yang sudah berlangsung sebelum kebijakan.',
        misaligned: 'Tidak kompatibel dengan realitas kebijakan serentak satu wilayah maupun ketersediaan data seri waktu.'
      },
      considerations: {
        optimal: 'Periksa keseragaman definisi pencatatan arsip di seluruh periode, dokumentasikan peristiwa paralel sekitar titik interupsi, dan perhitungkan pola musiman (Lopez Bernal et al., 2017).',
        acceptable: 'Gunakan seluruh rangkaian titik waktu historis yang tersedia daripada mereduksinya menjadi satu pretest dan satu posttest.',
        misaligned: 'Bila tidak ada wilayah pembanding, fokuskan strategi pada pemodelan seri waktu panjang dan audit instrumen pencatatan.'
      }
    },
    'alternating-conditions-counterbalanced': {
      title: 'Studi Kasus 4: Pembandingan Dua Kondisi Secara Bergantian (Counterbalanced)',
      scenario: 'Peneliti ingin membandingkan dua metode umpan balik belajar (X1 dan X2) pada dua kelompok peserta yang sudah terbentuk tanpa pengacakan individu. Setiap kelompok dapat menerima kedua metode dalam urutan berlawanan pada dua periode belajar berturut-turut, namun pretest awal tidak dilakukan untuk menghindari kejenuhan peserta.',
      context: 'Dua kelompok utuh (NR) tanpa pretest yang masing-masing mengalami kedua kondisi X1 dan X2 dalam urutan silang (X1→X2 dan X2→X1).',
      decisionCriteria: 'Pilih desain yang memberi kedua perlakuan secara terimbang-balik pada kelompok yang ada, sambil memeriksa potensi carryover dan interaksi seleksi–maturasi.',
      overviewRationale: 'Desain Counterbalanced memenuhi struktur dua kelompok utuh yang mengalami dua kondisi secara bergantian tanpa pretest, tetapi peneliti tetap wajib memeriksa efek bawaan (carryover), urutan, dan status mekanisme penempatan kelompok secara cermat.',
      rationales: {
        optimal: 'Desain Terimbang-Balik (Counterbalanced) sesuai dengan struktur skenario di mana dua kelompok utuh masing-masing menerima X1 dan X2 dalam urutan terbalik tanpa pretest.',
        acceptable: 'Desain Kelompok Kontrol Nonekuivalen masih memungkinkan untuk membandingkan kelompok utuh, tetapi tidak memanfaatkan peluang pemberian kedua kondisi secara bergantian dan biasanya membutuhkan pretest.',
        misaligned: 'Desain ini tidak memaparkan kedua kondisi secara bergantian pada tiap kelompok atau mengasumsikan penempatan acak (R) yang tidak tersedia.'
      },
      limitations: {
        optimal: 'Tetap rentan terhadap efek bawaan (carryover) dari kondisi pertama ke kondisi kedua serta interaksi seleksi–maturasi bila kedua kelompok utuh berbeda laju adaptasinya.',
        acceptable: 'Kehilangan perbandingan dalam-kelompok dan menuntut jumlah pengukuran atau asumsi ekuivalensi yang lebih berat.',
        misaligned: 'Tidak memenuhi struktur komparasi dua kondisi bergantian ataupun kendala non-randomisasi skenario.'
      },
      considerations: {
        optimal: 'Berikan jeda washout yang memadai antar-periode, periksa secara eksplisit apakah efek X1 bergantung pada urutan pemberiannya, dan laporkan mekanisme penempatan urutan kelompok.',
        acceptable: 'Jika efek carryover tidak dapat dikendalikan (misalnya pembelajaran permanen dari X1), pertimbangkan desain antar-kelompok daripada urutan bergantian.',
        misaligned: 'Jangan menyimpulkan bahwa sekadar membalik urutan perlakuan otomatis meniadakan bias seleksi atau efek urutan tanpa pemeriksaan empiris.'
      }
    }
  },
  comparison: {
    title: 'Komparasi Profil Ancaman Antar-Desain',
    orderDisclaimer: 'Urutan penyajian kategoris (controlled -> conditional -> vulnerable) hanya digunakan sebagai alat bantu tampilan komparasi per ancaman, bukan skala interval, skor total, atau peringkat universal desain.',
    moreControlledInA: 'Lebih terkendali secara kategoris pada Desain A',
    moreControlledInB: 'Lebih terkendali secara kategoris pada Desain B',
    equalStatus: 'Status kategori setara',
    noUniversalWinner: 'Komparasi tidak menghasilkan peringkat desain terbaik secara universal; kesesuaian bergantung pada pertanyaan penelitian, etika, dan batasan lapangan.'
  },
  summary: {
    title: 'Ringkasan Frekuensi Kategori Ancaman',
    controlledCount: 'Jumlah ancaman berstatus Terkendali (Controlled)',
    conditionalCount: 'Jumlah ancaman berstatus Kondisional (Conditional)',
    vulnerableCount: 'Jumlah ancaman berstatus Rentan (Vulnerable)',
    frequencyDisclaimer: 'Ringkasan ini hanya menyajikan frekuensi kategori dari delapan ancaman validitas internal, bukan skor validitas, indeks kualitas kausal, atau ukuran efektivitas desain.'
  },
  blueprint: {
    title: 'Lembar Rancangan Riset (Blueprint Sheet)',
    fields: {
      studyTitle: 'Judul Rancangan Penelitian',
      independentVariable: 'Variabel Bebas (Independent Variable)',
      dependentVariable: 'Variabel Terikat (Dependent Variable)',
      populationContext: 'Populasi & Konteks Penelitian',
      activeDesignId: 'Desain Riset Aktif',
      mitigationPlan: 'Rencana Mitigasi Ancaman Validitas Internal',
      additionalNotes: 'Catatan Metodologis Tambahan'
    },
    errors: {
      invalidDraftObject: 'Struktur draf lembar rancangan tidak valid.',
      mustBeString: 'Isian lembar rancangan harus berupa teks.',
      unknownDesign: 'ID desain riset yang dipilih tidak ditemukan dalam katalog.'
    },
    snapshotReadyNote: 'Snapshot data siap cetak (in-memory). Tidak menyimpan ke peramban maupun mengirim ke peladen.'
  },
  notation: {
    title: 'Notasi Desain Campbell–Stanley',
    oVsDependentVariable: 'Penting: Simbol O menandakan titik observasi atau proses pengukuran terhadap variabel hasil, BUKAN nama variabel terikat. Variabel terikat dicatat terpisah pada kolom dependentVariable.',
    symbols: {
      R: {
        meaning: 'Random Assignment (R)',
        description: 'Penempatan acak peserta ke kelompok perlakuan atau kelompok pembanding.'
      },
      NR: {
        meaning: 'Non-Random Assignment (NR)',
        description: 'Penempatan kelompok tanpa randomisasi (kelompok utuh atau penentuan alami).'
      },
      X: {
        meaning: 'Perlakuan / Intervensi (X)',
        description: 'Paparan perlakuan, intervensi, atau manipulasi variabel bebas.'
      },
      O: {
        meaning: 'Observasi / Pengukuran (O)',
        description: 'Titik waktu pengukuran terhadap variabel hasil (bukan nama variabel terikat itu sendiri).'
      }
    },
    groups: {
      singleExposed: 'Kelompok Terpapar Tunggal',
      singleGroup: 'Kelompok Tunggal',
      treatmentGroup: 'Kelompok Perlakuan',
      comparisonGroup: 'Kelompok Pembanding',
      timeSeriesUnit: 'Unit / Populasi Seri Waktu',
      sequenceA: 'Kelompok Urutan A (X1 -> X2)',
      sequenceB: 'Kelompok Urutan B (X2 -> X1)',
      experimentalGroup: 'Kelompok Eksperimen',
      controlGroup: 'Kelompok Kontrol',
      solomonPretestExp: 'Kelompok 1 (Pretest + Perlakuan)',
      solomonPretestCtrl: 'Kelompok 2 (Pretest + Kontrol)',
      solomonNoPretestExp: 'Kelompok 3 (Tanpa Pretest + Perlakuan)',
      solomonNoPretestCtrl: 'Kelompok 4 (Tanpa Pretest + Kontrol)'
    }
  },
  ethics: {
    educationalScope: 'Aplikasi ini merupakan alat bantu pembelajaran metodologi penelitian dan tidak menggantikan pertimbangan ilmiah peneliti maupun tinjauan etik.',
    validityMatrixGuard: 'Status kategoris (controlled, conditional, vulnerable) menggambarkan profil pengendalian ancaman berdasarkan struktur desain dan asumsi yang dinyatakan, bukan skor validitas atau jaminan bahwa penelitian menghasilkan inferensi kausal yang benar.',
    blueprintDisclaimer: 'Lembar rancangan riset membantu penataan metodologis awal dan tidak mensahkan kelayakan statistik, etik, maupun validitas studi secara otomatis.'
  },
  audio: {
    label: 'Umpan Balik Audio Sintetis Lokal',
    disabledDefault: 'Audio tidak aktif secara baku (MATI) dan hanya diaktifkan setelah tindakan eksplisit pengguna.',
    enabledActive: 'Umpan balik audio sintetis lokal aktif melalui Web Audio API.',
    nonHapticNote: 'Umpan balik dihasilkan secara sintetis melalui osilator Web Audio lokal, bukan getaran fisik atau perangkat haptic.',
    profiles: {
      select: 'Klik mekanis halus (pemilihan)',
      controlled: 'Nada harmonik lembut (status terkendali)',
      warning: 'Ketukan rendah (penanda kerentanan desain)',
      toggle: 'Umpan balik perubahan antarmuka'
    }
  },
  share: {
    sectionTitle: 'Bagikan Simulator (Zero-Tracking)',
    copyInvite: 'Salin Undangan',
    nativeShare: 'Bagikan',
    privacyNotice: 'Teks undangan bersifat statis dan tidak pernah membaca atau menyertakan isi lembar rancangan riset Anda.'
  },
  theme: {
    dark: 'Dark Obsidian',
    light: 'Light — Warm Alabaster',
    printNote: 'Tampilan cetak PDF menggunakan palet Warm Alabaster dengan teks gelap berfokus keterbacaan.'
  },
  tabs: {
    catalog: 'Katalog Desain',
    validity: 'Matriks Validitas',
    compare: 'Komparasi Desain',
    cases: 'Studi Kasus',
    blueprint: 'Lembar Rancangan',
    references: 'Referensi APA 7'
  },
  language: {
    id: 'Bahasa Indonesia',
    en: 'English'
  },
  ui: {
    a11y: {
      skipToContent: 'Lewati ke konten utama',
      mainNavigation: 'Navigasi ruang kerja',
      workspaceRegion: 'Ruang kerja aktif',
      externalLinkNewTab: 'Membuka tautan DOI di tab baru',
      closePanel: 'Tutup panel',
      notationDiagramLabel: 'Diagram notasi desain eksperimen',
      threatListLabel: 'Daftar delapan ancaman validitas internal',
      printDocumentLabel: 'Pratinjau dokumen cetak Lembar Rancangan Riset'
    },
    header: {
      studioTag: 'Obsidian Editorial Studio',
      workspaces: {
        explorer: 'Eksplorator Desain',
        compare: 'Komparasi',
        cases: 'Studio Kasus',
        blueprint: 'Lembar Rancangan'
      },
      themeLabel: 'Tema tampilan',
      themeToLight: 'Aktifkan tema terang Warm Alabaster',
      themeToDark: 'Aktifkan tema gelap Obsidian',
      audioOff: 'Suara: Mati',
      audioOn: 'Suara: Aktif',
      audioUnavailable: 'Web Audio API tidak tersedia pada peramban ini.',
      audioToggleAria: 'Ubah status umpan balik audio sintetis lokal',
      shareButton: 'Bagikan',
      langLabel: 'Bahasa'
    },
    share: {
      panelTitle: 'Bagikan Simulator',
      previewLabel: 'Pratinjau pesan undangan umum',
      privacyStatement: 'Fitur berbagi hanya membagikan undangan umum aplikasi, bukan jawaban kuesioner, skor, catatan refleksi, atau isi lembar rancangan pengguna.',
      copyBtn: 'Salin',
      nativeShareBtn: 'Bagikan',
      closeBtn: 'Tutup',
      statusCopied: 'Undangan berhasil disalin ke papan klip.',
      statusCopyFailed: 'Penyalinan otomatis tidak tersedia; silakan salin teks dari kotak pratinjau.',
      statusShared: 'Dialog berbagi sistem selesai dijalankan.',
      statusCancelled: 'Berbagi dibatalkan oleh pengguna.',
      statusShareUnavailable: 'Web Share API tidak tersedia di peramban ini; gunakan tombol Salin.',
      statusShareFailed: 'Gagal membuka fitur berbagi sistem; gunakan tombol Salin.'
    },
    footer: {
      institution: 'Psychology, UNIMUDA Sorong',
      zeroTrackingBadge: 'Zero-Tracking',
      nonClinicalNotice: 'Media edukatif metodologi penelitian non-klinis. Bukan alat diagnosis psikologis dan bukan pengganti penilaian komite etik penelitian.'
    },
    explorer: {
      heroKicker: 'Laboratorium Metodologi Kuantitatif',
      heroTitle: 'Eksplorasi Arsitektur Desain Riset & Ancaman Validitas Internal',
      heroLead: 'Amati bagaimana penempatan acak, kelompok pembanding, dan urutan observasi membentuk profil pengendalian ancaman tanpa mereduksinya menjadi skor tunggal.',
      heroCaption: 'Ilustrasi konseptual alur penempatan kelompok, perlakuan (X), titik pengukuran (O), serta faktor pembaur yang harus dinilai secara kontekstual.',
      heroSvgTitle: 'Ilustrasi Konseptual Desain Eksperimen dan Ancaman Validitas',
      heroSvgDesc: 'Diagram skematis jalur penempatan kelompok menuju kondisi perlakuan dan pembanding dengan observasi terpisah dan panah ancaman eksternal.',
      familyFilterLabel: 'Filter Rumpun Desain',
      allFamilies: 'Semua Rumpun (9)',
      designCountSuffix: 'desain',
      badges: {
        random: 'R: Acak',
        nonRandom: 'NR: Non-Acak',
        singleGroup: 'Kelompok Tunggal',
        controlYes: 'Kontrol: Ada',
        controlNo: 'Kontrol: Tidak Ada',
        pretestYes: 'Pretest: Ada',
        pretestNo: 'Pretest: Tidak Ada'
      },
      catalogHeading: 'Katalog Sembilan Desain',
      notationHeading: 'Kanvas Notasi Campbell–Stanley',
      playFlow: 'Putar Alur Kausal',
      stopFlow: 'Hentikan Alur',
      flowIdleHint: 'Pilih node notasi dengan tetikus atau keyboard (Tab/Enter) untuk membaca peran metodologisnya.',
      flowPhaseAssignment: 'Tahap Penempatan Kelompok',
      flowPhaseStep: 'Tahap Urutan Notasi',
      flowComplete: 'Urutan alur desain selesai ditelusuri.',
      noPretestBadge: 'Tanpa Pretest',
      noRandomBadge: 'Tanpa Randomisasi',
      summaryHeading: 'Ringkasan Kategori Pengendalian (8 Ancaman)',
      summaryAriaLabel: 'Diagram batang proporsional status delapan ancaman validitas internal',
      threatsHeading: 'Matriks Delapan Ancaman Validitas Internal',
      threatsHint: 'Pilih kartu ancaman untuk menelaah mekanisme kausal, asumsi pengendalian, dan referensi APA 7.',
      detailHeading: 'Analisis Mendalam Ancaman',
      detailMechanism: 'Mekanisme Kausal',
      detailRationale: 'Rasional Status',
      detailAssumption: 'Asumsi Pengendalian',
      detailCondition: 'Kondisi yang Dapat Mengubah Status',
      detailRefs: 'Referensi Pendukung Ancaman',
      designRefsHeading: 'Referensi APA 7 Terkait Desain Aktif',
      designAssumptionsHeading: 'Asumsi Pokok Desain',
      designContextNoteHeading: 'Catatan Konteks Metodologis',
      doiLinkLabel: 'Tautan DOI',
      openDoiLink: 'Buka tautan DOI ↗',
      noDoiLabel: 'Sumber buku / tanpa DOI',
      legendHeading: 'Keterangan Simbol & Pemisahan Variabel',
      gapLabel: 'Tidak ada perlakuan pada jeda ini',
      nodeTooltipDefault: 'Fokuskan atau klik node pada diagram untuk memeriksa peran langkahnya.',
      stepRoles: {
        pretest: 'Observasi awal (pretest) sebelum perlakuan',
        intervention: 'Pemberian perlakuan / intervensi eksperimental (X)',
        posttest: 'Observasi hasil (posttest) pascaperlakuan',
        'no-intervention': 'Kelompok pembanding tidak menerima intervensi pada tahap ini',
        'no-pretest': 'Subkelompok tidak menjalani pretest untuk menghindari sensitisasi',
        'baseline-series': 'Titik observasi garis dasar pra-intervensi',
        interruption: 'Titik waktu pemberlakuan intervensi atau kebijakan (X)',
        'post-series': 'Titik observasi berulang pasca-intervensi',
        'condition-1': 'Pemberian kondisi perlakuan pertama (X1)',
        'condition-2': 'Pemberian kondisi perlakuan kedua (X2)',
        'period-1': 'Pengukuran hasil pada periode pertama',
        'period-2': 'Pengukuran hasil pada periode kedua'
      }
    },
    compare: {
      title: 'Studio Komparasi Antar-Desain',
      subtitle: 'Bandingkan struktur notasi, asumsi, dan profil delapan ancaman dari dua desain secara berdampingan tanpa peringkat universal.',
      selectA: 'Desain A',
      selectB: 'Desain B',
      swapBtn: 'Tukar A ↔ B',
      diagramA: 'Notasi Desain A',
      diagramB: 'Notasi Desain B',
      structureHeading: 'Profil Struktural & Ringkasan Kategori',
      threatDiffHeading: 'Perbandingan Delapan Ancaman Validitas Internal',
      relationMoreA: 'Lebih Terkendali di A',
      relationMoreB: 'Lebih Terkendali di B',
      relationEqual: 'Status Setara',
      sameDesignBanner: 'Desain A dan Desain B saat ini merujuk pada desain yang sama; pilih dua desain berbeda untuk menelaah perbedaan profil ancaman.',
      assumptionsHeading: 'Perbedaan Asumsi & Konteks Penerapan',
      structuralDiffHeading: 'Perbedaan Mekanisme Struktural',
      diffRandom: 'Perbedaan penempatan acak (R)',
      diffControl: 'Perbedaan keberadaan kelompok pembanding',
      diffPretest: 'Perbedaan keberadaan pretest',
      diffYes: 'Berbeda',
      diffNo: 'Sama',
      guardHeading: 'Pengaman Interpretasi Komparasi'
    },
    caseStudio: {
      title: 'Studio Studi Kasus Metodologis',
      subtitle: 'Uji kesesuaian pilihan desain riset terhadap batasan lapangan dan persyaratannya pada empat skenario realistis.',
      selectCaseLabel: 'Pilih Skenario Kasus',
      contextBadges: {
        'intact-classrooms': 'Kelas Utuh / Tanpa Randomisasi',
        'lab-pretest-sensitivity': 'Sensitivitas Pretest',
        'policy-archival-time-series': 'Data Arsip Seri Waktu',
        'alternating-conditions-counterbalanced': 'Kondisi Bergantian'
      },
      scenarioHeading: 'Skenario Lapangan',
      constraintsHeading: 'Batasan & Persyaratan Kasus',
      criteriaHeading: 'Kriteria Keputusan',
      constraintLabels: {
        randomAssignmentAllowed: 'Penempatan acak (R)',
        intactGroups: 'Kelompok utuh (intact)',
        hasComparisonGroup: 'Kelompok pembanding',
        pretestFeasible: 'Pretest memungkinkan',
        singleArchivalSeries: 'Arsip seri waktu tunggal',
        withinSubjectsAlternating: 'Kondisi bergantian',
        pretestSensitivityHigh: 'Sensitivitas pretest tinggi'
      },
      allowed: 'Diizinkan / Tersedia',
      prohibited: 'Tidak Diizinkan / Tidak Ada',
      yes: 'Ya',
      no: 'Tidak',
      chooseDesignLabel: 'Pilih Desain untuk Skenario Ini',
      recommendedCandidatesNote: 'Desain diurutkan dengan kandidat skenario di bagian atas; seluruh sembilan desain tetap dapat dievaluasi.',
      candidateDesignsGroup: 'Kandidat Utama Skenario',
      allCatalogDesignsGroup: 'Desain Katalog Lainnya',
      evaluationHeading: 'Evaluasi Kesesuaian Desain',
      fitLabels: {
        optimal: 'Optimal',
        acceptable: 'Dapat Diterima',
        misaligned: 'Kurang Selaras'
      },
      rationaleHeading: 'Rasional Pemilihan',
      mainThreatsHeading: 'Ancaman Utama pada Skenario Ini',
      assumptionsHeading: 'Asumsi yang Harus Dipenuhi',
      limitationsHeading: 'Batasan Desain',
      considerationsHeading: 'Pertimbangan Metodologis',
      referencesHeading: 'Referensi Terkait Kasus',
      loadToExplorer: 'Muat ke Eksplorator',
      applyToBlueprint: 'Terapkan ke Lembar Rancangan',
      appliedFeedback: 'Desain dipilih untuk lembar rancangan tanpa menghapus draf Anda.'
    },
    blueprint: {
      title: 'Lembar Rancangan Riset & Cetak A4',
      subtitle: 'Susun kerangka studi di memori peramban secara zero-tracking, sinkron dengan katalog desain, dan siap dicetak menjadi PDF A4.',
      formHeading: 'Formulir Rancangan Penelitian',
      previewHeading: 'Pratinjau Dokumen Editorial (Target Cetak A4)',
      placeholders: {
        studyTitle: 'Contoh: Pengaruh Modul Regulasi Emosi terhadap Kesejahteraan Akademik',
        independentVariable: 'Contoh: Pelatihan regulasi emosi berbasis kesadaran (vs. kontrol tunggu)',
        dependentVariable: 'Contoh: Skor regulasi emosi adaptif pada skala terstandar (terpisah dari simbol O)',
        populationContext: 'Contoh: Mahasiswa sarjana semester awal di dua kelas paralel',
        mitigationPlan: 'Contoh: Menambah observasi pra-intervensi ganda, blinding penilai, dan pencatatan atrisi per kelompok',
        additionalNotes: 'Catatan tambahan protokol lapangan, instrumen, atau pertimbangan etik'
      },
      resetBtn: 'Reset Draf',
      printBtn: 'Cetak / Simpan PDF A4',
      resetDone: 'Draf lembar rancangan telah dikembalikan ke kondisi awal di memori.',
      resetAlreadyDefault: 'Draf sudah berada pada kondisi bawaan awal.',
      completeBadge: 'Siap Cetak (Lengkap)',
      incompleteBadge: 'Draf Parsial',
      missingPrefix: 'Kolom wajib belum diisi:',
      vulnerableCueHeading: 'Ancaman Rentan pada Desain Terpilih',
      noVulnerableCue: 'Tidak ada ancaman berstatus rentan pada konfigurasi dasar desain ini, namun ancaman bersyarat tetap perlu dimitigasi.',
      emptyFieldPlaceholder: '[Belum diisi]',
      printDocTitle: 'LEMBAR RANCANGAN DESAIN RISET',
      printCreatorLine: 'Simulator Interaktif Desain Riset & Validitas Internal — YM (Yakob Yenbiser Marindal)',
      printStudySection: '1. Identitas & Variabel Penelitian',
      printDesignSection: '2. Desain Riset Terpilih & Rumpun',
      printNotationSection: '3. Diagram Notasi Desain (Campbell–Stanley)',
      printThreatsSection: '4. Profil Delapan Ancaman Validitas Internal',
      printMitigationSection: '5. Rencana Mitigasi & Catatan Metodologis',
      printNotesSection: 'Catatan Tambahan',
      printEthicsSection: '6. Batas Interpretasi & Etika Edukatif',
      printRefsSection: '7. Referensi Kanonis APA 7 Relevan',
      printTableCols: {
        threat: 'Ancaman Validitas',
        status: 'Status',
        rationale: 'Rasional Desain',
        assumption: 'Asumsi Kunci'
      }
    }
  }
};

export default deepFreeze(idDictionary);
