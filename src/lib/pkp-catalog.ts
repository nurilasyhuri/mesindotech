import type { FaqItem, SpecItem } from './db';

export const PKP_CATALOG_VERSION = 'mesindotech-pkp-v2';

export interface PkpCategorySeed {
  slug: string;
  name: string;
  short_desc: string;
  intro: string;
  image: string;
  alt: string;
  seo_title: string;
  seo_description: string;
  sort_order: number;
}

export interface PkpProductSeed {
  slug: string;
  title: string;
  category_slug: string;
  location: string;
  region_key: string;
  unit: string;
  min_order: string;
  availability: string;
  image: string;
  image_fit: 'cover' | 'contain';
  alt: string;
  summary: string;
  body_intro: string;
  specs: SpecItem[];
  checklist: string[];
  faq: FaqItem[];
  tags: string[];
  seo_title: string;
  seo_description: string;
}

export interface PkpArticleSeed {
  slug: string;
  title: string;
  category_slug: string;
  excerpt: string;
  image: string;
  alt: string;
  read_time: string;
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
  seo_title: string;
  seo_description: string;
}

export const PKP_CATEGORIES: PkpCategorySeed[] = [
  {
    "slug": "servis-dinamo-3-phase",
    "name": "Servis Dinamo 3 Phase",
    "short_desc": "Gulung ulang stator & rotor, ganti bearing, pembersihan isolasi, dan pengeringan oven.",
    "intro": "Layanan perawatan dan gulung ulang dinamo industri 3 phase untuk pabrik manufaktur, pengolahan pangan, tekstil, dan fasilitas cold storage.",
    "image": "/images/service-electro-motor.webp",
    "alt": "Layanan servis dan gulung ulang dinamo industri 3 phase",
    "seo_title": "Servis Dinamo 3 Phase & Gulung Ulang Industri | MESINDOTECH",
    "seo_description": "Jasa servis dinamo 3 phase, gulung ulang stator dan rotor, uji megger, serta pengeringan oven varnish untuk mesin produksi pabrik.",
    "sort_order": 1
  },
  {
    "slug": "pompa-blower-industri",
    "name": "Pompa, Submersible & Blower",
    "short_desc": "Perbaikan pompa sentrifugal, submersible IPAL, booster, dan blower ventilasi pabrik.",
    "intro": "Penanganan kebocoran seal, impeller aus, motor submersible kemasukan air, serta overhaul blower dan exhaust untuk sistem utilitas dan IPAL.",
    "image": "/images/service-mechanical.webp",
    "alt": "Perbaikan pompa industri, submersible IPAL, dan blower",
    "seo_title": "Perbaikan Pompa Industri, Submersible & Blower | MESINDOTECH",
    "seo_description": "Servis pompa sentrifugal, pompa submersible IPAL, booster gedung, dan overhaul blower industri dengan pemeriksaan seal dan impeller.",
    "sort_order": 2
  },
  {
    "slug": "gearbox-transmisi",
    "name": "Gearbox & Transmisi Mekanikal",
    "short_desc": "Overhaul gearbox, rekondisi poros as, laser alignment, dan balancing dinamis rotor.",
    "intro": "Layanan mekanikal untuk mengurangi getaran berlebih, keausan dudukan bearing, serta ketidaklurusan kopling pada lini konveyor, mixer, dan fan.",
    "image": "/images/service-balancing.webp",
    "alt": "Overhaul gearbox, alignment kopling, dan balancing dinamis",
    "seo_title": "Overhaul Gearbox, Alignment & Balancing Dinamis | MESINDOTECH",
    "seo_description": "Jasa overhaul gearbox industri, rekondisi poros dengan metal spray, alignment kopling, dan balancing dinamis rotor mesin pabrik.",
    "sort_order": 3
  },
  {
    "slug": "drive-panel-troubleshooting",
    "name": "Drive, VFD & Troubleshooting",
    "short_desc": "Diagnosa motor trip, overheating, arus timpang, uji isolasi, dan inspeksi panel.",
    "intro": "Pemeriksaan gangguan kelistrikan di lokasi pabrik untuk membantu tim maintenance menemukan akar masalah downtime sebelum kerusakan melebar.",
    "image": "/images/service-testing.webp",
    "alt": "Diagnosa kelistrikan motor, uji megger, dan troubleshooting VFD",
    "seo_title": "Troubleshooting Dinamo, VFD & Uji Isolasi | MESINDOTECH",
    "seo_description": "Diagnosa gangguan motor listrik sering trip, panas berlebih, arus timpang, uji megger, serta pemeriksaan panel inverter industri.",
    "sort_order": 4
  },
  {
    "slug": "komponen-perawatan-motor",
    "name": "Komponen & Material Gulung Ulang",
    "short_desc": "Bearing industri, mechanical seal, kawat tembaga enamel, isolasi stator, dan fan.",
    "intro": "Kebutuhan material perawatan dan suku cadang pengganti saat servis dinamo, pompa, maupun overhaul mesin putar di lingkungan kerja pabrik.",
    "image": "/images/spareparts/kawat-tembaga.webp",
    "alt": "Kawat tembaga enamel dan komponen perawatan motor listrik",
    "seo_title": "Komponen Dinamo & Material Gulung Ulang | MESINDOTECH",
    "seo_description": "Penyediaan bearing, kawat tembaga enamel Class H, isolasi stator, mechanical seal, wedge slot, dan kipas pendingin motor industri.",
    "sort_order": 5
  }
];

export const PKP_PRODUCTS: PkpProductSeed[] = [
  {
    "slug": "gulung-ulang-stator-dinamo-3-phase-lv",
    "title": "Jasa Gulung Ulang Stator Dinamo 3 Phase (Low Voltage)",
    "category_slug": "servis-dinamo-3-phase",
    "location": "Jabodetabek, Karawang & Cikarang",
    "region_key": "jabodetabek",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-winding-real.webp",
    "image_fit": "cover",
    "alt": "Proses gulung ulang stator dinamo 3 phase tegangan rendah di bengkel",
    "summary": "Penggulungan ulang lilitan stator motor 3 phase tegangan rendah dengan isolasi tahan panas dan pengeringan oven terkendali.",
    "body_intro": "Layanan gulung ulang stator ditujukan bagi dinamo 3 phase yang mengalami hubung singkat antar lilitan, bau gosong, atau nilai isolasi turun di bawah standar aman. Data jumlah alur, langkah kumparan, dan diameter kawat dicatat ulang sebelum pembongkaran agar karakteristik torsi dan arus tetap sesuai nameplate.",
    "specs": [
      {
        "label": "Jenis mesin",
        "value": "Motor induksi 3 phase tegangan rendah (380–660 V)"
      },
      {
        "label": "Kelas isolasi",
        "value": "Class F / Class H sesuai aplikasi kerja"
      },
      {
        "label": "Tahapan inti",
        "value": "Bongkar, rekam data, lilit ulang, varnish, oven, uji tanpa beban"
      },
      {
        "label": "Sektor umum",
        "value": "Manufaktur FMCG, tekstil, pakan ternak, HVAC gedung"
      }
    ],
    "checklist": [
      "Foto nameplate lengkap (kW/HP, Volt, Ampere, RPM, frame).",
      "Sampaikan gejala awal: trip MCB, bunyi berdengung, atau gosong.",
      "Informasikan kondisi pemasangan (foot mounted atau flange)."
    ],
    "faq": [
      {
        "q": "Apakah data lilitan asli dipertahankan?",
        "a": "Ya, konfigurasi alur, pitch, dan koneksi star/delta direkam sebelum kawat lama dikeluarkan."
      },
      {
        "q": "Berapa lama waktu pengerjaan?",
        "a": "Durasi bergantung daya kW, ketersediaan kawat, dan antrean oven. Estimasi pasti diberikan tertulis setelah inspeksi awal."
      }
    ],
    "tags": [
      "dinamo 3 phase",
      "gulung ulang stator",
      "servis dinamo"
    ],
    "seo_title": "Jasa Gulung Ulang Stator Dinamo 3 Phase LV | MESINDOTECH",
    "seo_description": "Jasa gulung ulang stator dinamo 3 phase tegangan rendah dengan isolasi tahan panas, oven varnish, dan pencatatan data asli Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "rekondisi-rotor-sangkar-dinamo-industri",
    "title": "Jasa Rekondisi Rotor Sangkar & Slip Ring Motor",
    "category_slug": "servis-dinamo-3-phase",
    "location": "Jawa Barat & Jawa Timur",
    "region_key": "jawa",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/gallery-rewind-rotor.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan dan rekondisi rotor motor industri",
    "summary": "Perbaikan rotor motor slip ring, pengecekan batang rotor retak, serta pemulihan dudukan bearing yang sudah oblak.",
    "body_intro": "Kerusakan rotor sering memicu getaran ritmis, torsi lemah saat beban berat, dan panas abnormal pada ujung stator. Pemeriksaan mencakup inspeksi visual laminasi, pengecekan kelurusan poros as, serta kondisi cincin slip ring dan brush holder bila digunakan pada mesin beban tinggi.",
    "specs": [
      {
        "label": "Tipe rotor",
        "value": "Squirrel cage & wound rotor / slip ring"
      },
      {
        "label": "Fokus perbaikan",
        "value": "Run-out poros, cincin slip ring, isolasi rotor, balancing"
      },
      {
        "label": "Alat inspeksi",
        "value": "Dial indicator, mikrometer, uji tahanan isolasi"
      },
      {
        "label": "Aplikasi",
        "value": "Crane, crusher, mixer semen, dan mesin pengaduk"
      }
    ],
    "checklist": [
      "Ukur diameter poros di bagian bearing jika sudah pernah dibubut.",
      "Catat nomor bearing sisi drive end (DE) dan non-drive end (NDE).",
      "Lampiran foto permukaan slip ring atau goresan inti rotor bila tersedia."
    ],
    "faq": [
      {
        "q": "Apakah rotor yang pernah menggesek stator masih bisa diselamatkan?",
        "a": "Bisa dinilai setelah pengecekan run-out poros dan kerusakan laminasi stator/rotor."
      },
      {
        "q": "Apakah hasil rekondisi rotor dilengkapi pengecekan balancing?",
        "a": "Ya, rotor yang melewati perbaikan poros atau pengelasan dianjurkan menjalani balancing dinamis agar putaran tetap halus saat dipasang."
      }
    ],
    "tags": [
      "rekondisi rotor",
      "slip ring",
      "dinamo 3 phase"
    ],
    "seo_title": "Jasa Rekondisi Rotor Sangkar & Slip Ring Motor | MESINDOTECH",
    "seo_description": "Layanan rekondisi rotor dinamo industri, pengecekan run-out poros, perbaikan slip ring, dan pemulihan dudukan bearing Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "servis-dinamo-cold-storage-dan-chiller",
    "title": "Jasa Servis Dinamo Compressor, Condenser & Evaporator Cold Storage",
    "category_slug": "servis-dinamo-3-phase",
    "location": "Jakarta, Bekasi, Surabaya & Semarang",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/service-coil.webp",
    "image_fit": "cover",
    "alt": "Kumparan motor listrik untuk sistem pendingin dan cold storage",
    "summary": "Perawatan preventif dan perbaikan motor penggerak kipas evaporator, condenser fan, serta pompa sirkulasi cold storage.",
    "body_intro": "Motor pada fasilitas pendingin bekerja dalam kelembapan tinggi dan siklus start-stop rapat. Penanganan difokuskan pada perlindungan isolasi terhadap kondensasi, penggantian bearing berspesifikasi suhu kerja sesuai, serta pengecekan arus beban penuh agar unit pendingin tidak berhenti mendadak.",
    "specs": [
      {
        "label": "Lingkungan kerja",
        "value": "Kelembapan tinggi / ruang pendingin / area luar ruang"
      },
      {
        "label": "Tindakan umum",
        "value": "Cuci kimia aman, pemanggangan oven, varnish anti-lembap, ganti seal"
      },
      {
        "label": "Target mesin",
        "value": "Evaporator fan, condenser fan, cooling tower motor"
      },
      {
        "label": "Hasil akhir",
        "value": "Catatan uji megger sebelum dan sesudah pengeringan"
      }
    ],
    "checklist": [
      "Sebutkan suhu ruangan kerja motor (mis. ruang beku atau atap luar).",
      "Catat apakah motor sering mengalami embun atau tetesan air.",
      "Infokan kode IP rating pada nameplate bila masih terbaca."
    ],
    "faq": [
      {
        "q": "Apakah bisa sekalian ganti grease bearing tahan dingin?",
        "a": "Bisa, jenis pelumas disesuaikan dengan rentang suhu kerja ruang pendingin."
      },
      {
        "q": "Bagaimana cara mencegah embun masuk kembali ke lilitan motor?",
        "a": "Pastikan gasket terminal box rapat, gland kabel mengarah ke bawah, dan lubang drain kondensasi di bawah casing tetap bersih."
      }
    ],
    "tags": [
      "cold storage",
      "servis dinamo",
      "hvac gedung"
    ],
    "seo_title": "Jasa Servis Dinamo Cold Storage & Chiller | MESINDOTECH",
    "seo_description": "Perawatan dan perbaikan dinamo evaporator, condenser fan, serta motor cooling tower cold storage tahan kelembapan tinggi Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "servis-dinamo-hvac-ahu-dan-cooling-tower",
    "title": "Jasa Servis Motor AHU, Chilled Water Pump & Cooling Tower Gedung",
    "category_slug": "servis-dinamo-3-phase",
    "location": "Jabodetabek & Bandung",
    "region_key": "jabodetabek",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-oven-real.webp",
    "image_fit": "cover",
    "alt": "Pengeringan stator motor HVAC dalam oven industri terkontrol",
    "summary": "Perbaikan rutin dan darurat motor AHU, exhaust basement, dan cooling tower untuk gedung perkantoran, rumah sakit, dan mall.",
    "body_intro": "Suara dengung atau getaran halus dari ruang mesin HVAC sering berasal dari bearing mulai aus atau misalignment pulley belt. Servis mencakup penggantian bearing, pengecekan dudukan rumah bearing, pembersihan kisi pendingin, serta verifikasi tegangan dan keseimbangan arus tiga fasa.",
    "specs": [
      {
        "label": "Aplikasi gedung",
        "value": "AHU, FCU besar, exhaust basement, cooling tower"
      },
      {
        "label": "Pengecekan mekanikal",
        "value": "Bearing DE/NDE, kelurusan pulley, kondisi rumah bearing"
      },
      {
        "label": "Pengecekan elektrikal",
        "value": "Uji megger, kontinuitas lilitan, arus tanpa beban"
      },
      {
        "label": "Skema layanan",
        "value": "Unit satuan maupun jadwal perawatan berkala gedung"
      }
    ],
    "checklist": [
      "Siapkan jadwal akses ruang mesin (jam operasional gedung).",
      "Sebutkan jumlah unit dan apakah memakai inverter VFD.",
      "Lampiran hasil pengecekan kelistrikan terakhir jika ada."
    ],
    "faq": [
      {
        "q": "Apakah pengerjaan bisa dilakukan di luar jam operasional gedung?",
        "a": "Bisa dijadwalkan untuk pembongkaran maupun pemasangan ulang sesuai kesepakatan tertulis."
      },
      {
        "q": "Apakah pengecekan kelurusan pulley dan V-belt ikut dilakukan?",
        "a": "Ya, kondisi pulley, tegangan V-belt, dan getaran dudukan ikut dievaluasi agar bearing baru lebih awet."
      }
    ],
    "tags": [
      "hvac gedung",
      "cooling tower",
      "servis dinamo"
    ],
    "seo_title": "Jasa Servis Motor AHU & Cooling Tower HVAC | MESINDOTECH",
    "seo_description": "Layanan servis motor AHU, chilled water pump, dan cooling tower gedung dengan ganti bearing, uji megger, dan cek getaran Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "cuci-kimia-varnish-dan-oven-stator",
    "title": "Jasa Cuci Kimia, Re-Varnish & Pengeringan Oven Stator Motor",
    "category_slug": "servis-dinamo-3-phase",
    "location": "Seluruh Kawasan Industri Jawa",
    "region_key": "jawa",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/gallery-stator-reinsulation.webp",
    "image_fit": "cover",
    "alt": "Pembersihan isolasi dan aplikasi varnish ulang pada stator motor",
    "summary": "Pemulihan motor lembap, berminyak, atau terkena debu produksi sebelum kerusakan berkembang menjadi korsleting gulungan.",
    "body_intro": "Tidak semua motor bermasalah harus langsung digulung ulang. Jika lilitan masih utuh namun nilai tahanan isolasi turun akibat oli, debu tekstil, atau rendaman air bersih, pembersihan terkontrol, aplikasi ulang varnish isolasi, dan pengeringan oven sering kali sudah cukup mengembalikan keamanan operasi.",
    "specs": [
      {
        "label": "Kriteria layanan",
        "value": "Lilitan belum terbakar, tahanan isolasi turun karena kontaminasi"
      },
      {
        "label": "Proses utama",
        "value": "Inspeksi awal, cuci aman isolasi, oven, varnish, oven curing, uji megger"
      },
      {
        "label": "Dokumentasi",
        "value": "Perbandingan nilai isolasi sebelum dan sesudah proses"
      },
      {
        "label": "Sektor cocok",
        "value": "Pabrik tekstil, makanan, kertas, dan area terdampak lembap"
      }
    ],
    "checklist": [
      "Jelaskan jenis kontaminasi (air hujan, oli pelumas, atau debu kering).",
      "Pastikan motor belum dipaksa start berulang kali saat kondisi basah.",
      "Kirim nilai hasil ukur megger terakhir bila sudah diuji tim internal."
    ],
    "faq": [
      {
        "q": "Apakah proses ini pasti mengembalikan motor tanpa gulung ulang?",
        "a": "Hanya jika hasil uji menunjukkan tidak ada korsleting antar lilitan atau kerusakan isolasi permanen."
      },
      {
        "q": "Berapa lama proses pengeringan oven varnish berlangsung?",
        "a": "Durasi oven menyesuaikan ukuran frame motor dan tingkat kelembapan awal hingga nilai tahanan isolasi stabil kembali."
      }
    ],
    "tags": [
      "uji megger",
      "varnish stator",
      "perawatan preventif"
    ],
    "seo_title": "Jasa Cuci Kimia, Re-Varnish & Oven Stator | MESINDOTECH",
    "seo_description": "Layanan cuci kimia aman isolasi, aplikasi ulang varnish, dan pengeringan oven stator untuk memulihkan nilai megger motor Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "perbaikan-pompa-submersible-ipal-dan-stp",
    "title": "Jasa Perbaikan Pompa Submersible IPAL, STP & Dewatering",
    "category_slug": "pompa-blower-industri",
    "location": "Jabodetabek, Surabaya & Semarang",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/service-mechanical.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan seal dan perbaikan pompa submersible IPAL industri",
    "summary": "Penanganan pompa celup kemasukan air, mechanical seal bocor, kabel daya getas, dan gulung ulang stator submersible.",
    "body_intro": "Pompa submersible di bak IPAL/STP bekerja terus-menerus di lingkungan korosif. Titik kegagalan paling sering terjadi pada mechanical seal ganda, ruang oli yang tercampur air, serta sambungan kabel masuk. Perbaikan mencakup uji tekanan ruang seal agar unit aman saat kembali dicelupkan.",
    "specs": [
      {
        "label": "Tipe pompa",
        "value": "Submersible sewage, grinder, drainage, dewatering"
      },
      {
        "label": "Lingkup umum",
        "value": "Ganti mechanical seal, O-ring, oli ruang seal, bearing, rewind bila perlu"
      },
      {
        "label": "Uji akhir",
        "value": "Uji kedap tekanan ruang seal & pengecekan tahanan isolasi"
      },
      {
        "label": "Kabel masuk",
        "value": "Pemeriksaan gland kabel dan keretakan jaket kabel"
      }
    ],
    "checklist": [
      "Catat merek, daya kW, dan apakah air limbah mengandung bahan kimia keras.",
      "Infokan jika panel sempat menampilkan alarm kebocoran/moisture sensor.",
      "Sebutkan kondisi impeller apakah tersumbat atau terkikis."
    ],
    "faq": [
      {
        "q": "Mengapa pompa submersible sering kembali rusak setelah ganti lilitan saja?",
        "a": "Biasanya karena kebocoran mechanical seal atau gland kabel tidak ikut diperbaiki dan diuji kedap."
      },
      {
        "q": "Apakah kabel daya pompa yang getas bisa sekalian diperiksa?",
        "a": "Ya, insulasi kabel, gland masuk, dan sensor kelembapan diperiksa bersama ruang oli sebelum pompa diuji kedap."
      }
    ],
    "tags": [
      "pompa submersible",
      "ipal stp",
      "mechanical seal"
    ],
    "seo_title": "Jasa Perbaikan Pompa Submersible IPAL & STP | MESINDOTECH",
    "seo_description": "Servis pompa submersible IPAL, STP, dan dewatering meliputi ganti mechanical seal, uji kedap tekanan, bearing, dan gulung ulang Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "overhaul-pompa-sentrifugal-dan-multistage",
    "title": "Jasa Overhaul Pompa Sentrifugal, Transfer & Multistage Booster",
    "category_slug": "pompa-blower-industri",
    "location": "Karawang, Cikarang, Tangerang & Gresik",
    "region_key": "jabodetabek",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-sandblasting-real.webp",
    "image_fit": "cover",
    "alt": "Pembersihan komponen casing dan overhaul pompa sentrifugal industri",
    "summary": "Pembongkaran penuh pompa sentrifugal dan multistage untuk memulihkan tekanan kerja, efisiensi aliran, dan kebocoran poros.",
    "body_intro": "Penurunan debit atau suara kavitasi menandakan keausan impeller, wear ring, atau kebocoran seal poros. Overhaul dilakukan secara menyeluruh dari pembersihan casing, pengukuran clearance ring, hingga verifikasi kondisi poros agar pompa kembali stabil pada titik kerja sistem.",
    "specs": [
      {
        "label": "Jenis pompa",
        "value": "End suction, split case, vertical multistage booster"
      },
      {
        "label": "Komponen inspeksi",
        "value": "Impeller, wear ring, shaft sleeve, mechanical seal, bearing"
      },
      {
        "label": "Masalah umum",
        "value": "Rembesan seal, tekanan turun, bunyi kasar, poros bengkok"
      },
      {
        "label": "Pekerjaan tambahan",
        "value": "Lapping permukaan atau rekondisi dudukan jika diperlukan"
      }
    ],
    "checklist": [
      "Sampaikan jenis fluida yang dipompa (air bersih, air panas, atau kimia).",
      "Catat suhu operasi dan tekanan normal sebelum bermasalah.",
      "Kirim foto bagian seal dan kopling penggerak."
    ],
    "faq": [
      {
        "q": "Apakah motor penggerak pompa bisa diperiksa sekalian?",
        "a": "Bisa, pemeriksaan motor dan alignment terhadap pompa sangat dianjurkan dalam satu paket servis."
      },
      {
        "q": "Apakah suku cadang seal dan bearing dikonfirmasi dulu sebelum dipasang?",
        "a": "Seluruh penggantian mechanical seal, wear ring, dan bearing selalu dikonfirmasi tertulis melalui penawaran sebelum pengerjaan."
      }
    ],
    "tags": [
      "pompa industri",
      "overhaul pompa",
      "mechanical seal"
    ],
    "seo_title": "Jasa Overhaul Pompa Sentrifugal & Multistage | MESINDOTECH",
    "seo_description": "Jasa overhaul pompa sentrifugal dan booster multistage: cek impeller, wear ring, ganti mechanical seal, dan alignment poros Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "servis-roots-blower-dan-ring-blower-ipal",
    "title": "Jasa Servis Roots Blower & Regenerative Ring Blower Aerasi",
    "category_slug": "pompa-blower-industri",
    "location": "Jabodetabek, Jawa Barat & Jawa Timur",
    "region_key": "jawa",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-workshop.webp",
    "image_fit": "cover",
    "alt": "Area bengkel untuk servis roots blower dan blower aerasi IPAL",
    "summary": "Overhaul roots blower aerasi kolam limbah: penyetelan ulang clearance lobe, ganti timing gear, bearing, dan oil seal.",
    "body_intro": "Roots blower beroperasi 24 jam untuk suplai oksigen pada IPAL dan industri pengolahan. Penyetelan clearance lobe yang presisi sangat menentukan suhu kerja dan keawetan gear. Kami memeriksa keausan lobe, kebocoran oli sisi gear, serta kelonggaran rumah bearing.",
    "specs": [
      {
        "label": "Tipe unit",
        "value": "Roots blower 2/3 lobe, ring blower, side channel blower"
      },
      {
        "label": "Fokus overhaul",
        "value": "Timing gear, oil seal, clearance lobe, bearing, V-belt alignment"
      },
      {
        "label": "Gejala umum",
        "value": "Udara panas, suara benturan logam, oli rembes, tekanan lemah"
      },
      {
        "label": "Penggunaan",
        "value": "Aerasi IPAL, pneumatik pakan ternak, pengolahan air"
      }
    ],
    "checklist": [
      "Catat ukuran pipa outlet dan tekanan kerja (mmAq / bar).",
      "Sebutkan jam kerja harian serta riwayat penggantian oli terakhir.",
      "Infokan apakah blower berputar bebas atau sempat macet."
    ],
    "faq": [
      {
        "q": "Apakah timing gear yang aus harus diganti sepasang?",
        "a": "Idealnya diganti sepasang agar celah lobe tetap presisi dan tidak menimbulkan suara kasar."
      },
      {
        "q": "Apakah pelumas gearbox blower perlu diganti setelah overhaul?",
        "a": "Ya, oli lama wajib dikuras dan diganti sesuai viskositas rekomendasi beban kerja setelah clearance lobe disetel ulang."
      }
    ],
    "tags": [
      "roots blower",
      "ipal stp",
      "blower industri"
    ],
    "seo_title": "Jasa Servis Roots Blower & Ring Blower IPAL | MESINDOTECH",
    "seo_description": "Jasa overhaul roots blower dan ring blower aerasi IPAL: penyetelan clearance lobe, timing gear, oil seal, dan bearing Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "perbaikan-exhaust-fan-dan-centrifugal-blower",
    "title": "Jasa Perbaikan Exhaust Fan, Dust Collector & Centrifugal Blower",
    "category_slug": "pompa-blower-industri",
    "location": "Kawasan Industri Jabodetabek & Jawa",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/service-balancing.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan putaran dan perbaikan impeller centrifugal blower",
    "summary": "Pembersihan kerak debu impeller, penggantian pillow block bearing, perbaikan poros, dan balancing blower produksi.",
    "body_intro": "Penumpukan kerak debu pada sudu impeller membuat putaran blower tidak seimbang sehingga bearing cepat hancur. Perbaikan meliputi pembersihan menyeluruh, pengecekan ketebalan sudu akibat abrasi, penggantian pillow block bearing, serta penyeimbangan ulang putaran.",
    "specs": [
      {
        "label": "Jenis unit",
        "value": "Centrifugal blower, axial fan besar, exhaust ducting, dust collector"
      },
      {
        "label": "Tindakan mekanikal",
        "value": "Bersihkan impeller, cek retak las, ganti bearing, balancing"
      },
      {
        "label": "Masalah khas",
        "value": "Bodi bergetar keras, V-belt cepat putus, suara mendecit"
      },
      {
        "label": "Lingkup industri",
        "value": "Kayu, semen, pakan, tekstil, dapur industri, boiler"
      }
    ],
    "checklist": [
      "Sebutkan diameter kira-kira impeller dan kecepatan RPM motor.",
      "Infokan jenis material yang terhisap (debu kering, uap panas, atau asap).",
      "Lampiran foto posisi dudukan pillow block bearing."
    ],
    "faq": [
      {
        "q": "Apakah blower tetap harus di-balancing setelah dibersihkan?",
        "a": "Jika ada pengelasan sudu atau penggantian poros, balancing sangat disarankan agar getaran turun."
      },
      {
        "q": "Bagaimana jika dudukan pillow block ikut oblak saat bergetar?",
        "a": "Ukuran poros, baut rangka, dan rumah pillow block ikut diperiksa agar getaran tidak kambuh setelah perbaikan sudu."
      }
    ],
    "tags": [
      "centrifugal blower",
      "balancing dinamis",
      "bearing industri"
    ],
    "seo_title": "Jasa Perbaikan Exhaust & Centrifugal Blower | MESINDOTECH",
    "seo_description": "Servis exhaust fan, dust collector, dan centrifugal blower industri: bersihkan impeller, ganti pillow block, dan balancing Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "servis-pompa-sirkulasi-sawit-dan-industri-pangan",
    "title": "Jasa Servis Pompa Sirkulasi Industri Pangan, Sawit & Boiler",
    "category_slug": "pompa-blower-industri",
    "location": "Jawa, Sumatera & Kalimantan",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/project-petrochem.webp",
    "image_fit": "cover",
    "alt": "Sistem perpipaan dan pompa sirkulasi pada fasilitas pabrik industri",
    "summary": "Perbaikan pompa aliran panas dan fluida kental dengan pemeriksaan pemilihan material seal dan pelumas sesuai suhu.",
    "body_intro": "Pompa boiler feed, kondensat, maupun fluida kental membutuhkan kecocokan material elastomers pada mechanical seal agar tidak cepat mengeras. Pemeriksaan menyeluruh dilakukan untuk memastikan poros tidak tergores di area seal dan pendinginan motor tetap optimal.",
    "specs": [
      {
        "label": "Fluida umum",
        "value": "Air boiler, kondensat panas, minyak proses, sirup/cairan kental"
      },
      {
        "label": "Komponen kritis",
        "value": "Mechanical seal suhu tinggi, shaft sleeve, coupling insert"
      },
      {
        "label": "Pengujian",
        "value": "Cek kerataan permukaan seal dan putaran bebas poros"
      },
      {
        "label": "Skema",
        "value": "Perbaikan terjadwal saat shutdown pabrik"
      }
    ],
    "checklist": [
      "Cantumkan suhu maksimum fluida dan tekanan hisap/tekan.",
      "Sebutkan apakah ada ketentuan khusus area bersih (food grade) bila berlaku.",
      "Siapkan jadwal shutdown untuk pembongkaran unit."
    ],
    "faq": [
      {
        "q": "Bisakah kami hanya meminta inspeksi seal dan bearing?",
        "a": "Bisa, tindakan ditentukan sesuai hasil inspeksi dan persetujuan tertulis."
      },
      {
        "q": "Apa data utama agar material seal tidak salah pilih?",
        "a": "Cantumkan jenis fluida, suhu operasi maksimum dalam °C, tekanan kerja, serta RPM penggerak pada formulir RFQ."
      }
    ],
    "tags": [
      "pompa industri",
      "boiler",
      "sawit pakan"
    ],
    "seo_title": "Jasa Perbaikan Pompa Boiler, Pangan & Sawit | MESINDOTECH",
    "seo_description": "Perbaikan pompa sirkulasi fluida panas dan kental untuk industri pangan, boiler, dan sawit dengan cek seal suhu tinggi Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "overhaul-gearbox-helical-dan-worm-industri",
    "title": "Jasa Overhaul Gearbox Helical, Bevel & Worm Industri",
    "category_slug": "gearbox-transmisi",
    "location": "Jabodetabek, Karawang & Surabaya",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/jasa-overhaul-mesin-alat-berat.webp",
    "image_fit": "cover",
    "alt": "Overhaul unit gearbox dan komponen transmisi mekanikal industri",
    "summary": "Pembongkaran gearbox konveyor, mixer, dan agitator: ganti bearing, oil seal, cek keausan roda gigi, serta penyetelan backlash.",
    "body_intro": "Suara ketukan, oli berubah berkilau serpihan logam, atau rembesan seal poros menandakan gearbox perlu dibuka sebelum roda gigi patah. Tim memeriksa kontak gigi, keausan bantalan, kondisi poros input/output, dan kesesuaian jenis oli pelumas dengan beban torsi.",
    "specs": [
      {
        "label": "Tipe gearbox",
        "value": "Helical, bevel-helical, worm gear, planetary"
      },
      {
        "label": "Tindakan inti",
        "value": "Bongkar, cuci total, inspeksi gigi, ganti bearing & seal, set backlash"
      },
      {
        "label": "Gejala kritis",
        "value": "Oli bergram, suhu rumah gear tinggi, getaran & suara kasar"
      },
      {
        "label": "Aplikasi",
        "value": "Conveyor, agitator IPAL, extruder, mesin pakan ternak"
      }
    ],
    "checklist": [
      "Kirim foto nameplate rasio gearbox dan posisi pemasangan.",
      "Simpan sampel oli lama jika terlihat mengandung serpihan logam.",
      "Infokan tipe oli terakhir yang digunakan (ISO VG / sintetis)."
    ],
    "faq": [
      {
        "q": "Apakah gigi yang sudah gompal bisa langsung diperbaiki?",
        "a": "Bergantung tingkat kerusakan; keputusan rekondisi atau penggantian gear diberikan setelah pemeriksaan."
      },
      {
        "q": "Apakah estimasi waktu overhaul bisa disesuaikan jadwal shutdown?",
        "a": "Bisa, jadwal pembongkaran dan perakitan dikoordinasikan mengikuti jendela perawatan pabrik sesuai kesepakatan tertulis."
      }
    ],
    "tags": [
      "overhaul gearbox",
      "transmisi industri",
      "conveyor"
    ],
    "seo_title": "Jasa Overhaul Gearbox Helical, Bevel & Worm | MESINDOTECH",
    "seo_description": "Jasa overhaul gearbox industri konveyor dan mixer: cek keausan roda gigi, ganti bearing dan oil seal, serta setel backlash Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "rekondisi-poros-metal-spray-dan-bubut-dudukan",
    "title": "Jasa Rekondisi Poros Aus (Metal Spray) & Bubut Dudukan Bearing",
    "category_slug": "gearbox-transmisi",
    "location": "Jakarta, Bekasi & Tangerang",
    "region_key": "jabodetabek",
    "unit": "Titik / Poros",
    "min_order": "1 poros",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-metalspray-real.webp",
    "image_fit": "cover",
    "alt": "Proses pelapisan metal spray pada poros mesin industri yang aus",
    "summary": "Pemulihan dimensi poros motor, pompa, atau gearbox yang terkikis bearing tanpa harus mengganti poros baru.",
    "body_intro": "Bearing yang macet sering membuat cincin dalam berputar menggesek poros sehingga ukuran dudukan mengecil. Dengan metode metal spray berpanas rendah dan pembubutan presisi sesuai toleransi ukuran bearing asli, poros dapat dikembalikan ke dimensi kerja tanpa distorsi panas berlebih.",
    "specs": [
      {
        "label": "Metode",
        "value": "Metal spray / sleeve build-up + bubut & grinding presisi"
      },
      {
        "label": "Objek kerja",
        "value": "Dudukan bearing, area seal, alur pasak (keyway)"
      },
      {
        "label": "Keunggulan",
        "value": "Lebih minim distorsi panas dibanding pengelasan biasa pada poros"
      },
      {
        "label": "Pemeriksaan",
        "value": "Ukur mikrometer dan cek kelurusan poros (run-out)"
      }
    ],
    "checklist": [
      "Catat ukuran diameter standar bearing yang akan dipasang.",
      "Kirim dimensi panjang total dan perkiraan berat poros.",
      "Infokan apakah alur pasak (keyway) ikut melebar."
    ],
    "faq": [
      {
        "q": "Apakah aman untuk poros motor berputaran tinggi?",
        "a": "Aman bila proses persiapan permukaan, pelapisan, dan pengecekan kelurusan dikerjakan sesuai prosedur."
      },
      {
        "q": "Apa syarat utama poros masih layak di-metal spray?",
        "a": "Poros harus bebas retak struktural dalam, memiliki kelurusan yang dapat dikembalikan, serta ketebalan aus masih dalam batas aman."
      }
    ],
    "tags": [
      "metal spray",
      "rekondisi poros",
      "bubut industri"
    ],
    "seo_title": "Jasa Rekondisi Poros Aus dengan Metal Spray | MESINDOTECH",
    "seo_description": "Layanan pemulihan poros dinamo, pompa, dan gearbox aus menggunakan metal spray serta bubut presisi sesuai ukuran bearing Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "balancing-dinamis-rotor-impeller-dan-fan",
    "title": "Jasa Balancing Dinamis Rotor, Impeller Blower & Pulley",
    "category_slug": "gearbox-transmisi",
    "location": "Jabodetabek & Kawasan Industri Jawa",
    "region_key": "nasional",
    "unit": "Unit",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/gallery-balancing-rotor.webp",
    "image_fit": "cover",
    "alt": "Pekerjaan balancing dinamis rotor dan impeller mesin industri",
    "summary": "Penyeimbangan putaran rotor motor, impeller blower, roll, dan pulley untuk menekan getaran dan memperpanjang umur bearing.",
    "body_intro": "Ketidakseimbangan massa meski kecil dapat memicu gaya sentrifugal besar pada putaran 1.500–3.000 RPM. Layanan balancing dinamis dilakukan pada dua bidang (two-plane) agar getaran turun, baut dudukan tidak mudah kendor, dan usia bearing jauh lebih panjang.",
    "specs": [
      {
        "label": "Jenis benda",
        "value": "Rotor motor, impeller blower, flywheel, pulley, drum/roll"
      },
      {
        "label": "Tipe balancing",
        "value": "Dynamic balancing dua bidang (two-plane)"
      },
      {
        "label": "Laporan hasil",
        "value": "Data nilai ketidakseimbangan sebelum dan sesudah balancing"
      },
      {
        "label": "Dampak langsung",
        "value": "Getaran turun, suara lebih halus, beban bearing berkurang"
      }
    ],
    "checklist": [
      "Sebutkan RPM operasi mesin dan perkiraan berat benda putar.",
      "Pastikan pasak (key) atau half-key yang dipakai diikutsertakan.",
      "Cek kondisi fisik poros tidak bengkok sebelum proses balancing."
    ],
    "faq": [
      {
        "q": "Kapan rotor wajib di-balancing ulang?",
        "a": "Setelah gulung ulang rotor, perbaikan las impeller, rekondisi poros, atau muncul getaran baru pada mesin."
      },
      {
        "q": "Data apa saja yang perlu disertakan bersama unit yang dikirim?",
        "a": "Sertakan RPM kerja normal, pasak (key) atau half-key yang dipakai, serta catatan bila unit sebelumnya pernah bergetar keras."
      }
    ],
    "tags": [
      "balancing dinamis",
      "getaran mesin",
      "impeller"
    ],
    "seo_title": "Jasa Balancing Dinamis Rotor & Impeller Fan | MESINDOTECH",
    "seo_description": "Jasa dynamic balancing dua bidang untuk rotor motor, impeller blower, pulley, dan roll guna menekan getaran mesin industri Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "laser-alignment-kopling-motor-pompa",
    "title": "Jasa Laser Alignment Kopling Motor, Pompa & Gearbox",
    "category_slug": "gearbox-transmisi",
    "location": "Jabodetabek, Karawang, Cikarang & Bandung",
    "region_key": "jabodetabek",
    "unit": "Set Mesin",
    "min_order": "1 set",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-testarea-real.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan kelurusan kopling antara motor listrik dan mesin yang digerakkan",
    "summary": "Penyetelan kelurusan sumbu poros motor terhadap pompa, fan, atau gearbox di lokasi pabrik menggunakan alat presisi.",
    "body_intro": "Misalignment sudut maupun sejajar menyumbang sebagian besar kerusakan dini pada mechanical seal dan bearing. Setelah instalasi ulang motor hasil servis, penyetelan alignment dan pengecekan soft-foot baseplate wajib dilakukan agar tenaga tersalur lurus tanpa beban samping.",
    "specs": [
      {
        "label": "Objek penyetelan",
        "value": "Coupling motor–pompa, motor–gearbox, motor–blower"
      },
      {
        "label": "Cek pendukung",
        "value": "Deteksi soft-foot pada kaki baseplate dan kondisi baut"
      },
      {
        "label": "Penyetelan",
        "value": "Penambahan shim terukur di bawah kaki motor"
      },
      {
        "label": "Output",
        "value": "Catatan deviasi offset & angular sebelum/sesudah"
      }
    ],
    "checklist": [
      "Pastikan baut pondasi tidak berkarat parah atau patah.",
      "Siapkan kondisi mesin berhenti dan prosedur LOTO pabrik.",
      "Sampaikan apakah tersedia shim stainless di lokasi atau disiapkan tim."
    ],
    "faq": [
      {
        "q": "Apakah pengecekan dengan penggaris lurus sudah cukup?",
        "a": "Untuk putaran tinggi dan pompa ber-seal mekanikal, alat presisi memberi toleransi jauh lebih ketat dan konsisten."
      },
      {
        "q": "Apakah pemeriksaan soft-foot baseplate dilakukan sebelum alignment?",
        "a": "Ya, kaki baseplate diperiksa dan diratakan terlebih dahulu agar pengencangan baut tidak membengkokkan rangka motor."
      }
    ],
    "tags": [
      "alignment kopling",
      "getaran mesin",
      "perawatan preventif"
    ],
    "seo_title": "Jasa Laser Alignment Pompa, Motor & Gearbox | MESINDOTECH",
    "seo_description": "Jasa penyetelan alignment kopling motor ke pompa, blower, dan gearbox di pabrik lengkap dengan pengecekan soft-foot baseplate Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "bubut-milling-dan-fabrikasi-pasak-poros",
    "title": "Jasa Machining Bubut, Milling Alur Pasak & Sleeve Poros",
    "category_slug": "gearbox-transmisi",
    "location": "Jakarta & Bekasi",
    "region_key": "jabodetabek",
    "unit": "Pekerjaan",
    "min_order": "Sesuai gambar",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-lathe-real.webp",
    "image_fit": "cover",
    "alt": "Pengerjaan bubut presisi poros dan komponen mekanikal di workshop",
    "summary": "Pengerjaan bubut poros, pembuatan alur pasak (keyway), bushing rumah bearing, dan sleeve pelindung poros pompa.",
    "body_intro": "Banyak gangguan mekanikal sederhana seperti pasak oblak atau rumah bearing longgar dapat diselesaikan dengan pemesinan presisi di bengkel. Tim mendukung pembuatan sleeve penutup poros, bushing kuningan/baja, hingga perbaikan alur pasak yang melebar akibat beban kejut.",
    "specs": [
      {
        "label": "Fasilitas",
        "value": "Mesin bubut poros, milling alur pasak, boring dudukan"
      },
      {
        "label": "Material umum",
        "value": "Baja karbon, stainless steel, kuningan/bronze"
      },
      {
        "label": "Komponen khas",
        "value": "Shaft sleeve, keyway, bushing, housing adapter, flens"
      },
      {
        "label": "Acuan kerja",
        "value": "Gambar teknik atau contoh fisik komponen lama"
      }
    ],
    "checklist": [
      "Kirim sketsa ukuran atau bawa contoh fisik yang masih utuh.",
      "Tentukan toleransi lubang/poros yang dibutuhkan bila ada gambar.",
      "Jelaskan kondisi kerja (korosif, basah, atau beban kejut)."
    ],
    "faq": [
      {
        "q": "Apakah menerima pembuatan part tunggal untuk kebutuhan darurat?",
        "a": "Bisa, silakan kirim foto dan ukuran melalui formulir RFQ untuk konfirmasi waktu pengerjaan."
      },
      {
        "q": "Apakah bisa mengirim sketsa ukuran lewat WhatsApp untuk estimasi awal?",
        "a": "Bisa, kirim foto komponen beserta ukuran diameter, panjang, dan alur pasak dalam mm untuk peninjauan awal."
      }
    ],
    "tags": [
      "bubut industri",
      "milling pasak",
      "transmisi industri"
    ],
    "seo_title": "Jasa Machining Bubut & Milling Alur Pasak | MESINDOTECH",
    "seo_description": "Layanan bubut poros, milling keyway alur pasak, sleeve pompa, dan bushing rumah bearing berdasarkan gambar atau contoh fisik Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "diagnosa-motor-listrik-panas-trip-arus-timpang",
    "title": "Jasa Diagnosa Motor Listrik Panas, Sering Trip & Arus Timpang",
    "category_slug": "drive-panel-troubleshooting",
    "location": "Jabodetabek, Karawang & Bandung",
    "region_key": "jabodetabek",
    "unit": "Kunjungan",
    "min_order": "1 kunjungan",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/facility-testbench-real.webp",
    "image_fit": "cover",
    "alt": "Pengukuran kelistrikan dan diagnosa arus pada motor industri",
    "summary": "Inspeksi lapangan untuk mencari penyebab motor cepat panas, overload relay sering trip, atau perbedaan arus antar fasa.",
    "body_intro": "Motor yang sering trip belum tentu rusak gulungannya; masalah bisa berasal dari tegangan suplai tidak seimbang, kontaktor aus, beban mekanikal seret, atau pendinginan tersumbat. Diagnosa terstruktur menghemat biaya karena mencegah pembongkaran atau penggantian yang tidak perlu.",
    "specs": [
      {
        "label": "Parameter ukur",
        "value": "Tegangan 3 fasa, arus per fasa, tahanan isolasi, suhu bodi"
      },
      {
        "label": "Pengecekan panel",
        "value": "Terminasi kendor, kontaktor, setelan overload relay"
      },
      {
        "label": "Pengecekan beban",
        "value": "Kesesuaian beban mekanikal dan kebebasan putaran"
      },
      {
        "label": "Laporan",
        "value": "Rangkuman temuan dan saran prioritas perbaikan"
      }
    ],
    "checklist": [
      "Catat kode error atau berapa menit motor menyala sebelum trip.",
      "Infokan apakah masalah terjadi saat start awal atau saat beban penuh.",
      "Pastikan tim maintenance pabrik mendampingi untuk akses panel."
    ],
    "faq": [
      {
        "q": "Apakah kunjungan diagnosa bisa mencakup beberapa motor sekaligus?",
        "a": "Bisa, cantumkan jumlah unit dan lokasi pabrik agar alokasi waktu dan alat lebih tepat."
      },
      {
        "q": "Apa perbedaan cek saat mesin jalan dan saat mesin berhenti?",
        "a": "Arus 3 fasa, suhu bodi, dan bunyi diperiksa saat jalan; tahanan isolasi megger dan kekencangan terminal diperiksa saat daya mati."
      }
    ],
    "tags": [
      "troubleshooting motor",
      "uji megger",
      "arus timpang"
    ],
    "seo_title": "Jasa Diagnosa Motor Panas, Trip & Arus Timpang | MESINDOTECH",
    "seo_description": "Layanan diagnosa lapangan untuk motor listrik 3 phase overheating, overload sering trip, dan arus tidak seimbang di pabrik Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "uji-tahanan-isolasi-megger-dan-pi-index",
    "title": "Jasa Uji Tahanan Isolasi (Megger) & Polarization Index",
    "category_slug": "drive-panel-troubleshooting",
    "location": "Jabodetabek, Jawa Barat & Jawa Timur",
    "region_key": "nasional",
    "unit": "Unit / Paket",
    "min_order": "1 kunjungan",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/service-testing.webp",
    "image_fit": "cover",
    "alt": "Pengujian tahanan isolasi megger pada motor listrik industri",
    "summary": "Pengukuran kesehatan isolasi gulungan motor listrik saat inspeksi berkala, sebelum start ulang, atau pasca libur panjang.",
    "body_intro": "Uji megger dan Polarization Index (PI) membantu memantau kelembapan serta penuaan isolasi pada motor kritis sebelum terjadi kegagalan mendadak. Layanan sangat disarankan sebelum menyalakan kembali motor produksi yang lama mati atau berada di area lembap.",
    "specs": [
      {
        "label": "Jenis uji",
        "value": "Insulation resistance (IR) & Polarization Index (PI)"
      },
      {
        "label": "Tegangan uji",
        "value": "Disesuaikan kelas tegangan motor (500 V / 1000 V / 2500 V)"
      },
      {
        "label": "Prasyarat aman",
        "value": "Motor terputus dari VFD/inverter dan kabel dilepas sementara"
      },
      {
        "label": "Deliverable",
        "value": "Tabel rekap nilai ukur & status layak jalan / perlu oven"
      }
    ],
    "checklist": [
      "Pastikan sumber daya utama dalam posisi terkunci aman (LOTO).",
      "Catat suhu sekitar saat pengukuran (memengaruhi koreksi nilai).",
      "Informasikan jika motor terhubung ke VFD atau kapasitor bank."
    ],
    "faq": [
      {
        "q": "Apakah VFD boleh tetap terhubung saat uji megger?",
        "a": "Tidak boleh, tegangan uji megger dapat merusak komponen semikonduktor di dalam inverter/VFD."
      },
      {
        "q": "Berapa lama waktu jeda aman setelah kabel motor dilepas dari panel?",
        "a": "Pastikan tegangan sisa telah dibuang (discharge) dan sumber daya terkunci LOTO sebelum pengukuran dimulai."
      }
    ],
    "tags": [
      "uji megger",
      "perawatan preventif",
      "troubleshooting motor"
    ],
    "seo_title": "Jasa Uji Megger & Polarization Index Motor | MESINDOTECH",
    "seo_description": "Layanan pengukuran tahanan isolasi (megger) dan PI index motor industri untuk deteksi dini kelembapan dan penuaan lilitan Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "inspeksi-vfd-inverter-dan-soft-starter-motor",
    "title": "Jasa Inspeksi Gangguan VFD Inverter & Soft Starter Panel",
    "category_slug": "drive-panel-troubleshooting",
    "location": "Jabodetabek & Karawang",
    "region_key": "jabodetabek",
    "unit": "Unit / Kunjungan",
    "min_order": "1 unit",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/project-power-plant.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan panel kontrol drive dan sistem kelistrikan industri",
    "summary": "Penelusuran fault overcurrent, overvoltage, dan parameter akselerasi yang tidak cocok antara inverter dan beban motor.",
    "body_intro": "Error berulang pada VFD seperti OC (overcurrent) atau OL (overload) sering kali dipicu waktu akselerasi terlalu singkat, kabel motor terlalu panjang, atau gangguan isolasi di sisi motor. Kami memeriksa histori alarm, parameter dasar, kipas pendingin inverter, serta kondisi terminal daya.",
    "specs": [
      {
        "label": "Fokus pemeriksaan",
        "value": "Riwayat fault, parameter ramp/current limit, kipas, terminal"
      },
      {
        "label": "Pengujian pendamping",
        "value": "Cek isolasi kabel dan motor (terpisah dari unit VFD)"
      },
      {
        "label": "Masalah umum",
        "value": "Overcurrent saat start, overvoltage saat deselerasi, overheating"
      },
      {
        "label": "Target industri",
        "value": "HVAC, pompa booster, blower, mixer, conveyor"
      }
    ],
    "checklist": [
      "Catat merek, seri, daya kW inverter, dan kode fault terakhir.",
      "Infokan apakah perubahan beban atau penggantian motor baru saja dilakukan.",
      "Pastikan kondisi filter debu panel dan suhu ruangan panel."
    ],
    "faq": [
      {
        "q": "Apakah parameter lama disimpan sebelum penyesuaian?",
        "a": "Ya, parameter aktif dicatat terlebih dahulu sebagai cadangan sebelum perubahan dilakukan."
      },
      {
        "q": "Apakah motor tetap diperiksa bila error berasal dari VFD?",
        "a": "Ya, isolasi kabel dan lilitan motor ikut dicek terpisah agar akar masalah overcurrent tidak terlewat."
      }
    ],
    "tags": [
      "vfd inverter",
      "troubleshooting motor",
      "panel kontrol"
    ],
    "seo_title": "Jasa Inspeksi VFD Inverter & Soft Starter | MESINDOTECH",
    "seo_description": "Diagnosa alarm overcurrent, overvoltage, dan parameter VFD inverter atau soft starter agar cocok dengan beban motor industri Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "paket-audit-preventive-maintenance-motor-pabrik",
    "title": "Jasa Audit & Preventive Maintenance Motor Kritis Pabrik",
    "category_slug": "drive-panel-troubleshooting",
    "location": "Seluruh Indonesia",
    "region_key": "nasional",
    "unit": "Paket / Sesi",
    "min_order": "1 lokasi",
    "availability": "Konfirmasi jadwal via RFQ",
    "image": "/images/hero-home-bg.webp",
    "image_fit": "cover",
    "alt": "Pemeriksaan berkala motor listrik kritis untuk program preventive maintenance pabrik",
    "summary": "Pemetaan kondisi awal seluruh motor kritis di pabrik (arus, suhu, getaran, isolasi) untuk menyusun jadwal perawatan terukur.",
    "body_intro": "Downtime mendadak selalu jauh lebih mahal daripada perawatan terjadwal. Program audit mencakup pencatatan daftar aset motor kritis, pengecekan tanda awal kerusakan bearing, suhu terminal, serta rekomendasi suku cadang kritis yang sebaiknya tersedia di gudang pabrik.",
    "specs": [
      {
        "label": "Data tercatat",
        "value": "Tag aset, nameplate, arus beban, suhu bearing/bodi, kondisi isolasi"
      },
      {
        "label": "Klasifikasi risiko",
        "value": "Normal / Perlu Pantauan / Prioritas Servis"
      },
      {
        "label": "Output laporan",
        "value": "Rekap kondisi per mesin dan usulan jadwal shutdown"
      },
      {
        "label": "Cocok untuk",
        "value": "Pabrik FMCG, cold storage, tekstil, pakan, dan IPAL"
      }
    ],
    "checklist": [
      "Siapkan daftar perkiraan jumlah motor kritis yang ingin diaudit.",
      "Tentukan tanggal produksi ringan atau jadwal libur operasional.",
      "Infokan area akses terbatas atau persyaratan K3 pabrik."
    ],
    "faq": [
      {
        "q": "Apakah audit dilakukan saat mesin menyala?",
        "a": "Pengukuran arus, suhu, dan getaran dilakukan saat menyala; uji megger dilakukan saat mesin berhenti aman."
      },
      {
        "q": "Seberapa sering audit motor kritis sebaiknya dilakukan?",
        "a": "Untuk lini operasi berat 24 jam, pengecekan tren arus, suhu, dan getaran umumnya dilakukan berkala sesuai jadwal maintenance pabrik."
      }
    ],
    "tags": [
      "perawatan preventif",
      "audit motor",
      "uji megger"
    ],
    "seo_title": "Jasa Audit & Preventive Maintenance Motor | MESINDOTECH",
    "seo_description": "Program pemetaan kondisi motor kritis pabrik melalui cek arus, suhu, getaran, dan isolasi untuk menekan risiko downtime Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "kawat-tembaga-enamel-class-h-gulung-ulang",
    "title": "Jual Kawat Tembaga Enamel Class H untuk Gulung Ulang Dinamo",
    "category_slug": "komponen-perawatan-motor",
    "location": "Pengiriman Nasional",
    "region_key": "nasional",
    "unit": "Roll / Kg",
    "min_order": "Konfirmasi via RFQ",
    "availability": "Konfirmasi stok via RFQ",
    "image": "/images/spareparts/kawat-tembaga.webp",
    "image_fit": "contain",
    "alt": "Gulungan kawat tembaga enamel untuk kebutuhan rewinding dinamo industri",
    "summary": "Material kawat tembaga berisolasi enamel tahan suhu tinggi untuk kebutuhan gulung ulang stator dan rotor dinamo.",
    "body_intro": "Pemilihan kelas termal kawat enamel menentukan ketahanan lilitan saat motor bekerja pada beban berat atau suhu ruang tinggi. Cantumkan ukuran diameter kawat (mm/SWG) serta kebutuhan berat saat mengajukan permintaan penawaran agar kecocokan stok lebih cepat dipastikan.",
    "specs": [
      {
        "label": "Material inti",
        "value": "Tembaga enamel untuk motor listrik & kumparan"
      },
      {
        "label": "Kelas termal",
        "value": "Konfirmasi spesifikasi Class F / H saat RFQ"
      },
      {
        "label": "Satuan order",
        "value": "Kilogram atau roll sesuai ukuran diameter"
      },
      {
        "label": "Penggunaan",
        "value": "Stator motor 3 phase, pompa, dan perbaikan kumparan"
      }
    ],
    "checklist": [
      "Cantumkan ukuran diameter kawat (mm) yang dibutuhkan.",
      "Sebutkan estimasi kebutuhan dalam kg.",
      "Infokan alamat kota pengiriman untuk estimasi ekspedisi."
    ],
    "faq": [
      {
        "q": "Apakah ukuran kawat harus diukur dengan mikrometer?",
        "a": "Sangat disarankan mengukur kawat tanpa lapisan enamel agar rasio isi alur tetap akurat."
      },
      {
        "q": "Apakah tersedia konfirmasi kelas isolasi sebelum pemesanan?",
        "a": "Ya, spesifikasi termal, diameter kawat dalam mm, dan ketersediaan stok dikonfirmasi tertulis sebelum pengiriman."
      }
    ],
    "tags": [
      "kawat enamel",
      "gulung ulang stator",
      "komponen dinamo"
    ],
    "seo_title": "Jual Kawat Tembaga Enamel Class H Industri | MESINDOTECH",
    "seo_description": "Penyediaan kawat tembaga enamel untuk kebutuhan gulung ulang stator dan rotor dinamo industri dengan konfirmasi ukuran dan stok Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "bearing-motor-listrik-dan-pillow-block",
    "title": "Jual Bearing Motor Listrik (Ball/Roller) & Pillow Block Unit",
    "category_slug": "komponen-perawatan-motor",
    "location": "Pengiriman Nasional",
    "region_key": "nasional",
    "unit": "Pcs",
    "min_order": "Konfirmasi via RFQ",
    "availability": "Konfirmasi stok via RFQ",
    "image": "/images/spareparts/bearing-motor.webp",
    "image_fit": "contain",
    "alt": "Bearing motor listrik industri untuk penggantian saat servis dinamo",
    "summary": "Penggantian bearing sisi DE/NDE motor listrik, blower, dan pompa dengan konfirmasi clearance (C3/standar) dan jenis penutup.",
    "body_intro": "Bearing yang dipasang pada motor industri umumnya menggunakan spesifikasi clearance dan tipe shield/seal tertentu sesuai RPM serta suhu kerja. Menyertakan kode lengkap bearing dari unit lama mencegah kesalahan pemesanan.",
    "specs": [
      {
        "label": "Jenis umum",
        "value": "Deep groove ball bearing, cylindrical roller, pillow block"
      },
      {
        "label": "Kode penting",
        "value": "Ukuran, akhiran ZZ/2RS, clearance C3 bila diperlukan"
      },
      {
        "label": "Aplikasi",
        "value": "Motor 3 phase, pompa sentrifugal, exhaust blower, gearbox"
      },
      {
        "label": "Catatan",
        "value": "Stok & harga dikonfirmasi tertulis sebelum pengiriman"
      }
    ],
    "checklist": [
      "Kirim kode lengkap bearing (contoh format: 6312-2Z/C3).",
      "Sebutkan jumlah kebutuhan (sisi DE dan NDE).",
      "Infokan bila unit memakai insulated bearing (penggunaan VFD)."
    ],
    "faq": [
      {
        "q": "Apakah motor ber-VFD membutuhkan perhatian khusus pada bearing?",
        "a": "Pada daya besar, arus poros dapat merusak lintasan bearing sehingga opsi insulated bearing perlu dipertimbangkan."
      },
      {
        "q": "Bagaimana menghindari salah ukuran bearing saat order?",
        "a": "Kirim foto kode lengkap pada cincin bearing lama beserta diameter poros dan rumah bearing dalam satuan mm."
      }
    ],
    "tags": [
      "bearing industri",
      "komponen dinamo",
      "servis dinamo"
    ],
    "seo_title": "Jual Bearing Motor Listrik & Pillow Block | MESINDOTECH",
    "seo_description": "Kebutuhan bearing bola, roller, dan pillow block untuk penggantian servis dinamo, pompa, blower, dan gearbox industri Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "kertas-isolasi-stator-dan-slot-wedge-motor",
    "title": "Jual Kertas Isolasi Stator (Slot Liner) & Slot Wedge Motor",
    "category_slug": "komponen-perawatan-motor",
    "location": "Pengiriman Nasional",
    "region_key": "nasional",
    "unit": "Lembar / Batang",
    "min_order": "Konfirmasi via RFQ",
    "availability": "Konfirmasi stok via RFQ",
    "image": "/images/spareparts/isolasi-stator.webp",
    "image_fit": "contain",
    "alt": "Material kertas isolasi stator untuk penggulungan ulang dinamo",
    "summary": "Lapisan pelindung alur stator dan pengunci gulungan (slot wedge) agar kawat tidak bergesekan langsung dengan inti besi.",
    "body_intro": "Kualitas kertas isolasi alur dan slot wedge sangat menentukan ketahanan dielektrik serta kekencangan gulungan terhadap getaran magnetik. Pastikan ketebalan isolasi (mm) sesuai ruang alur agar kumparan dapat masuk rapi tanpa melukai lapisan enamel.",
    "specs": [
      {
        "label": "Fungsi utama",
        "value": "Penyekat antara kawat tembaga dan laminasi inti stator"
      },
      {
        "label": "Parameter pilih",
        "value": "Ketebalan (mm), kelas termal, lebar/ukuran alur"
      },
      {
        "label": "Pasangan material",
        "value": "Slot liner, phase separator, dan slot wedge"
      },
      {
        "label": "Pemesanan",
        "value": "Sertakan daftar ukuran ketebalan pada formulir RFQ"
      }
    ],
    "checklist": [
      "Sebutkan ketebalan isolasi (mis. 0,25 mm atau 0,35 mm).",
      "Infokan kebutuhan ukuran lembar atau potongan.",
      "Cantumkan kelas suhu kerja motor yang diperbaiki."
    ],
    "faq": [
      {
        "q": "Apakah bisa dipesan bersamaan dengan kawat enamel dan varnish?",
        "a": "Ya, seluruh kebutuhan material gulung ulang dapat digabung dalam satu keranjang RFQ."
      },
      {
        "q": "Apa yang membedakan slot liner dan slot wedge?",
        "a": "Slot liner melapisi dinding alur inti besi agar terisolasi, sedangkan slot wedge mengunci kumparan di bagian atas alur."
      }
    ],
    "tags": [
      "isolasi stator",
      "kertas isolasi",
      "komponen dinamo"
    ],
    "seo_title": "Jual Kertas Isolasi Stator & Slot Wedge Motor | MESINDOTECH",
    "seo_description": "Penyediaan kertas isolasi alur stator dan slot wedge tahan panas untuk pengamanan lilitan saat gulung ulang dinamo Hubungi tim teknis MESINDOTECH untuk."
  },
  {
    "slug": "oil-seal-dan-v-ring-pelindung-debu-motor",
    "title": "Jual Oil Seal & V-Ring Pelindung Debu/Air Poros Motor",
    "category_slug": "komponen-perawatan-motor",
    "location": "Pengiriman Nasional",
    "region_key": "nasional",
    "unit": "Pcs",
    "min_order": "Konfirmasi via RFQ",
    "availability": "Konfirmasi stok via RFQ",
    "image": "/images/spareparts/oil-seal.webp",
    "image_fit": "contain",
    "alt": "Oil seal karet untuk mencegah kebocoran oli dan masuknya debu ke poros motor",
    "summary": "Seal penahan oli dan pelindung masuknya air maupun debu pada poros dinamo, pompa, dan unit gearbox industri.",
    "body_intro": "Masuknya debu halus dan percikan air ke dalam rumah bearing merupakan penyebab umum kerusakan pelumas lebih cepat. Pastikan diameter dalam (ID), diameter luar (OD), dan tebal seal (T) diukur presisi agar bibir seal menempel rapat tanpa mengikis poros.",
    "specs": [
      {
        "label": "Ukuran utama",
        "value": "Diameter dalam × diameter luar × tebal (mm)"
      },
      {
        "label": "Jenis",
        "value": "Oil seal bibir tunggal/ganda & V-ring axial"
      },
      {
        "label": "Aplikasi",
        "value": "Gearbox, motor area basah, blower berdebu, pompa"
      },
      {
        "label": "Catatan",
        "value": "Pastikan info suhu & fluida agar material karet sesuai"
      }
    ],
    "checklist": [
      "Ukur diameter poros (ID), rumah seal (OD), dan ketebalan.",
      "Sebutkan jenis fluida (oli mineral, sintetis, atau air).",
      "Lampiran foto kode yang tercetak di sisi karet bila masih terbaca."
    ],
    "faq": [
      {
        "q": "Apakah ukuran yang sama pasti cocok untuk fluida kimia?",
        "a": "Belum tentu; jenis elastomer perlu disesuaikan dengan cairan dan suhu kerja mesin."
      },
      {
        "q": "Apakah dimensi seal harus diukur ulang jika kode karet sudah aus?",
        "a": "Ya, ukur diameter dalam, diameter luar, dan tebal seal dengan jangka sorong (mm) agar kecocokan lebih akurat."
      }
    ],
    "tags": [
      "mechanical seal",
      "oil seal",
      "komponen dinamo"
    ],
    "seo_title": "Jual Oil Seal & V-Ring Poros Motor Industri | MESINDOTECH",
    "seo_description": "Kebutuhan oil seal dan V-ring pelindung debu/air untuk poros dinamo, gearbox, serta pompa industri berdasarkan ukuran presisi Hubungi tim teknis MESINDOTECH."
  },
  {
    "slug": "kipas-pendingin-dan-terminal-block-motor",
    "title": "Jual Kipas Pendingin (Cooling Fan) & Terminal Block Dinamo",
    "category_slug": "komponen-perawatan-motor",
    "location": "Pengiriman Nasional",
    "region_key": "nasional",
    "unit": "Pcs",
    "min_order": "Konfirmasi via RFQ",
    "availability": "Konfirmasi stok via RFQ",
    "image": "/images/spareparts/cooling-fan.webp",
    "image_fit": "contain",
    "alt": "Kipas pendingin eksternal untuk menjaga suhu motor listrik 3 phase",
    "summary": "Penggantian daun kipas pendingin retak dan papan terminal baut (terminal block) gosong pada motor listrik industri.",
    "body_intro": "Kipas pendingin yang patah atau pecah langsung menurunkan aliran udara sehingga suhu bodi motor melonjak saat beban penuh. Terminal block yang retak atau gosong juga berisiko memicu loncatan bunga api antar fasa di dalam kotak sambungan.",
    "specs": [
      {
        "label": "Cooling fan",
        "value": "Cek diameter lubang poros, diameter luar daun, tinggi hub"
      },
      {
        "label": "Terminal block",
        "value": "Cek ukuran baut (M5/M6/M8/M10), jarak lubang dudukan"
      },
      {
        "label": "Kegunaan",
        "value": "Pendinginan eksternal motor TEFC & kerapian sambungan 3 fasa"
      },
      {
        "label": "Pengiriman",
        "value": "Konfirmasi ketersediaan & pengemasan melalui RFQ"
      }
    ],
    "checklist": [
      "Ukur diameter lubang poros kipas dan diameter luar kipas lama.",
      "Untuk terminal block, kirim foto serta jarak antar baut.",
      "Sebutkan frame size motor (mis. 132M, 160L, 200L) bila ada."
    ],
    "faq": [
      {
        "q": "Apakah aman mengoperasikan motor tanpa penutup atau kipas?",
        "a": "Tidak aman; suhu lilitan akan cepat naik melewati batas isolasi terutama pada beban normal."
      },
      {
        "q": "Bagaimana memastikan arah putaran dan ukuran lubang kipas sesuai?",
        "a": "Sertakan diameter poros, diameter luar daun kipas, tinggi hub dalam mm, serta kode frame motor bila masih terbaca."
      }
    ],
    "tags": [
      "cooling fan",
      "terminal block",
      "komponen dinamo"
    ],
    "seo_title": "Jual Kipas Pendingin & Terminal Block Dinamo | MESINDOTECH",
    "seo_description": "Penyediaan kipas pendingin eksternal (cooling fan) dan terminal block pengganti untuk motor listrik 3 phase industri Hubungi tim teknis MESINDOTECH untuk."
  }
];

export const PKP_ARTICLES: PkpArticleSeed[] = [
  {
    "slug": "estimasi-biaya-gulung-ulang-dinamo-per-kw",
    "title": "Faktor Penentu Biaya Gulung Ulang Dinamo 3 Phase per kW/HP",
    "category_slug": "servis-dinamo-3-phase",
    "excerpt": "Memahami komponen apa saja yang memengaruhi harga gulung ulang stator agar perbandingan penawaran antar bengkel lebih adil.",
    "image": "/images/facility-winding-real.webp",
    "alt": "Proses penggulungan ulang stator dinamo industri untuk memahami komponen biaya",
    "read_time": "5 menit baca",
    "sections": [
      {
        "heading": "Mengapa Harga per kW Tidak Selalu Sama?",
        "paragraphs": [
          "Dua motor dengan daya 15 kW yang sama dapat memiliki biaya gulung ulang stator berbeda jika putaran RPM berbeda. Motor 4 pole atau 6 pole umumnya menggunakan bobot tembaga dan dimensi frame lebih besar dibandingkan motor 2 pole."
        ]
      },
      {
        "heading": "Komponen Utama dalam Penawaran",
        "bullets": [
          "Berat dan kelas termal kawat tembaga enamel (Class F atau Class H).",
          "Tingkat kerusakan laminasi inti stator dan kebutuhan kertas isolasi baru.",
          "Penggantian bearing sisi DE/NDE, seal, dan perbaikan dudukan poros bila aus.",
          "Tahapan varnish, pengeringan oven, serta uji akhir tanpa beban."
        ]
      },
      {
        "heading": "Tips Saat Meminta Penawaran",
        "paragraphs": [
          "Sertakan foto nameplate jelas dan informasikan riwayat kerusakan. Penawaran yang merinci jenis material serta tindakan tambahan akan memudahkan evaluasi teknis dan menghindari biaya tak terduga."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Faktor Biaya Gulung Ulang Dinamo per kW | MESINDOTECH",
    "seo_description": "Panduan komponen penentu biaya gulung ulang stator dinamo 3 phase per kW/HP agar evaluasi penawaran bengkel lebih transparan Simak checklist teknis dan."
  },
  {
    "slug": "tanda-bearing-dinamo-rusak-sebelum-macet",
    "title": "5 Tanda Awal Bearing Dinamo Rusak Sebelum Mesin Macet Total",
    "category_slug": "servis-dinamo-3-phase",
    "excerpt": "Kenali bunyi kasar, lonjakan suhu bodi, hingga getaran ringan pada rumah bearing untuk mencegah stator ikut terbakar.",
    "image": "/images/spareparts/bearing-motor.webp",
    "alt": "Bearing motor listrik untuk deteksi dini kerusakan mekanikal",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Kenapa Bearing Wajib Ditangani Lebih Awal?",
        "paragraphs": [
          "Saat bearing mulai oblak, jarak celah udara antara rotor dan stator tidak lagi rata. Jika dibiarkan, rotor dapat menggesek inti stator hingga menimbulkan panas lokal dan membakar gulungan."
        ]
      },
      {
        "heading": "Gejala yang Paling Mudah Diamati",
        "bullets": [
          "Suara dengung logam atau bunyi gemeretak halus dari sisi depan/belakang.",
          "Suhu tutup bearing meningkat dibanding motor sejenis di jalur produksi sama.",
          "Getaran terasa jelas saat menempelkan tangan aman pada frame (di luar bagian berputar).",
          "Muncul bekas grease hitam atau kering di sekitar seal poros.",
          "Arus kerja naik pelan meski beban produksi tidak berubah."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "5 Tanda Bearing Dinamo Rusak Dini | MESINDOTECH",
    "seo_description": "Kenali 5 gejala awal bearing dinamo 3 phase mulai aus agar kerusakan dapat ditangani sebelum rotor menggesek stator Simak checklist teknis dan parameter ukur."
  },
  {
    "slug": "cara-membaca-hasil-uji-megger-motor-listrik",
    "title": "Cara Praktis Membaca Hasil Uji Megger Motor Listrik 3 Phase",
    "category_slug": "drive-panel-troubleshooting",
    "excerpt": "Panduan singkat membaca nilai megaohm saat mengecek kesehatan isolasi lilitan motor sebelum dioperasikan kembali.",
    "image": "/images/service-testing.webp",
    "alt": "Pengukuran uji megger untuk memeriksa tahanan isolasi motor listrik",
    "read_time": "5 menit baca",
    "sections": [
      {
        "heading": "Kapan Uji Megger Perlu Dilakukan?",
        "paragraphs": [
          "Uji megger sangat berguna sebelum menyalakan motor yang lama menganggur, setelah area produksi lembap, atau saat terjadi trip berulang. Pengukuran wajib dilakukan saat daya mati dan inverter/VFD telah terputus."
        ]
      },
      {
        "heading": "Acuan Pembacaan Umum",
        "bullets": [
          "Catat nilai fasa-ke-ground pada suhu kerja yang sama agar tren antar bulan dapat dibandingkan.",
          "Nilai rendah yang turun drastis dibanding catatan lalu biasanya menandakan kelembapan atau kontaminasi.",
          "Nilai sangat rendah mendekati nol menandakan potensi kerusakan isolasi permanen yang wajib diperiksa di bengkel."
        ]
      },
      {
        "heading": "Tindakan Jika Nilai Isolasi Lemah",
        "paragraphs": [
          "Hindari memaksa start motor berulang kali. Lakukan pembersihan aman isolasi dan pengeringan oven terlebih dahulu, kemudian ulangi uji megger sebelum pemasangan."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Cara Baca Hasil Uji Megger Motor 3 Phase | MESINDOTECH",
    "seo_description": "Panduan praktis membaca hasil ukur tahanan isolasi megger motor listrik 3 phase dan langkah aman bila nilai isolasi turun Simak checklist teknis dan parameter."
  },
  {
    "slug": "gulung-ulang-vs-beli-dinamo-baru",
    "title": "Gulung Ulang Dinamo vs Beli Baru: Mana Lebih Masuk Akal?",
    "category_slug": "servis-dinamo-3-phase",
    "excerpt": "Pertimbangan daya kW, kondisi rangka mekanikal, waktu tunggu stok baru, dan riwayat kerusakan sebelum mengambil keputusan.",
    "image": "/images/service-electro-motor.webp",
    "alt": "Unit motor listrik industri sebagai perbandingan servis vs ganti baru",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Kapan Lebih Rasional Beli Baru?",
        "paragraphs": [
          "Untuk motor ukuran kecil standar yang stoknya melimpah di pasaran dan mengalami kerusakan ganda (lilitan hangus, poros bengkok, serta rumah bearing pecah), membeli unit baru sering kali lebih cepat dan sebanding secara biaya."
        ]
      },
      {
        "heading": "Kapan Gulung Ulang Lebih Menguntungkan?",
        "bullets": [
          "Daya menengah hingga besar dengan harga unit baru tinggi dan waktu inden panjang.",
          "Motor bermerek atau mounting khusus yang harus cocok persis dengan baseplate lama.",
          "Kondisi inti stator, poros, dan casing masih sehat sehingga biaya pemulihan jauh lebih efisien."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Gulung Ulang Dinamo vs Beli Baru | MESINDOTECH",
    "seo_description": "Pertimbangan praktis kapan lebih baik gulung ulang stator dinamo industri dan kapan lebih efisien mengganti dengan motor baru Simak checklist teknis dan."
  },
  {
    "slug": "penyebab-pompa-submersible-ipal-sering-trip",
    "title": "Penyebab Pompa Submersible IPAL Sering Trip & Solusinya",
    "category_slug": "pompa-blower-industri",
    "excerpt": "Mengurai penyebab umum pompa celup IPAL mati mendadak mulai dari seal bocor, kabel getas, hingga penyumbatan impeller.",
    "image": "/images/service-mechanical.webp",
    "alt": "Pemeriksaan penyebab trip pada pompa submersible IPAL industri",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Masalah Utama Pompa Celup",
        "paragraphs": [
          "Berbeda dengan motor kering di atas permukaan, pompa submersible langsung menanggung tekanan air limbah. Kebocoran kecil saja di area mechanical seal atau gland kabel dapat merembes ke ruang lilitan."
        ]
      },
      {
        "heading": "Urutan Pengecekan Cepat",
        "bullets": [
          "Periksa kondisi visual kabel daya dari bekas terjepit atau retak di permukaan air.",
          "Cek apakah impeller tersangkut kain/sampah padat sehingga arus melonjak.",
          "Ukur tahanan isolasi menggunakan megger setelah kabel dilepas dari panel.",
          "Buka ruang oli untuk memastikan tidak berubah warna putih susu akibat masuknya air."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Penyebab Pompa Submersible IPAL Sering Trip | MESINDOTECH",
    "seo_description": "Identifikasi penyebab pompa submersible IPAL sering trip: kebocoran mechanical seal, kabel getas, dan impeller tersumbat Simak checklist teknis dan parameter."
  },
  {
    "slug": "tanda-roots-blower-aerasi-perlu-overhaul",
    "title": "Tanda Roots Blower Aerasi IPAL Perlu Segera di-Overhaul",
    "category_slug": "pompa-blower-industri",
    "excerpt": "Menghindari kerusakan total timing gear dan lobe dengan mengenali tanda panas berlebih, suara ketukan, serta rembesan oli.",
    "image": "/images/facility-workshop.webp",
    "alt": "Ruang servis mekanikal untuk overhaul roots blower aerasi",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Operasi 24 Jam Membutuhkan Pemantauan Rutin",
        "paragraphs": [
          "Roots blower yang memasok oksigen kolam aerasi jarang berhenti. Keausan bearing kecil dapat menggeser celah antar lobe sehingga suhu casing cepat meningkat dan suara berubah tajam."
        ]
      },
      {
        "heading": "Indikator Perlu Jadwal Overhaul",
        "bullets": [
          "Permukaan casing terasa jauh lebih panas dari kondisi operasi normal.",
          "Muncul bunyi ketukan logam saat start atau saat tekanan naik.",
          "Oli gearbox berkurang cepat atau terlihat keruh oleh serbuk logam.",
          "Filter hisap sudah bersih tetapi tekanan udara aerasi tetap melemah."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Tanda Roots Blower IPAL Perlu Overhaul | MESINDOTECH",
    "seo_description": "Kenali tanda roots blower aerasi IPAL perlu overhaul: suara logam, suhu casing naik, oli rembes, dan tekanan udara turun Simak checklist teknis dan parameter."
  },
  {
    "slug": "mengapa-alignment-kopling-menekan-biaya-seal",
    "title": "Mengapa Laser Alignment Kopling Menghemat Biaya Bearing & Seal",
    "category_slug": "gearbox-transmisi",
    "excerpt": "Menjelaskan hubungan langsung antara ketidaklurusan sumbu poros motor–pompa dengan kerusakan berulang di pabrik.",
    "image": "/images/facility-testarea-real.webp",
    "alt": "Penyetelan presisi kelurusan kopling motor dan pompa",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Dampak Misalignment pada Unit Pompa & Gearbox",
        "paragraphs": [
          "Poros yang tampak lurus di mata belum tentu sejajar dalam toleransi putaran 1.500–3.000 RPM. Gaya tekan samping dari kopling terus mendorong bearing dan menggetarkan permukaan mechanical seal."
        ]
      },
      {
        "heading": "Manfaat Alignment Setelah Servis",
        "bullets": [
          "Menurunkan getaran arah aksial dan radial pada dudukan mesin.",
          "Memperpanjang usia pakai karet kopling (coupling insert).",
          "Mengurangi risiko kebocoran dini mechanical seal pada pompa transfer.",
          "Memastikan pemasangan shim dan baut pondasi bebas soft-foot."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Manfaat Laser Alignment Kopling Mesin | MESINDOTECH",
    "seo_description": "Penjelasan mengapa laser alignment kopling motor dan pompa mampu menekan kerusakan berulang pada bearing serta mechanical seal Simak checklist teknis dan."
  },
  {
    "slug": "kapan-poros-aus-cukup-metal-spray",
    "title": "Kapan Poros Motor Aus Cukup Direkondisi dengan Metal Spray?",
    "category_slug": "gearbox-transmisi",
    "excerpt": "Membandingkan perbaikan dudukan bearing memakai metal spray berpanas rendah vs pengelasan konvensional atau ganti poros baru.",
    "image": "/images/facility-metalspray-real.webp",
    "alt": "Pekerjaan rekondisi poros motor menggunakan teknologi metal spray",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Risiko Pengelasan Biasa pada Poros",
        "paragraphs": [
          "Panas tinggi dari pengelasan listrik konvensional dapat melengkungkan poros panjang atau mengubah kekerasan baja di sekitar leher bearing. Akibatnya getaran baru muncul saat motor kembali berputar."
        ]
      },
      {
        "heading": "Kelebihan Metal Spray Presisi",
        "bullets": [
          "Masukan panas lebih rendah sehingga meminimalkan risiko distorsi poros.",
          "Permukaan hasil bubut/grinding dapat dikembalikan tepat ke ukuran bearing standar.",
          "Cocok untuk poros yang masih lurus, tidak retak dalam, dan hanya aus di dudukan bearing."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Kapan Poros Aus Cukup Metal Spray? | MESINDOTECH",
    "seo_description": "Panduan memilih metal spray berpanas rendah untuk memulihkan dudukan bearing poros motor aus tanpa risiko melengkung Simak checklist teknis dan parameter ukur."
  },
  {
    "slug": "penyebab-vfd-sering-muncul-overcurrent",
    "title": "Penyebab VFD Inverter Muncul Error Overcurrent (OC) & Cara Ceknya",
    "category_slug": "drive-panel-troubleshooting",
    "excerpt": "Daftar pemeriksaan berurutan saat inverter penggerak pompa, blower, atau mixer tiba-tiba berhenti karena alarm overcurrent.",
    "image": "/images/project-power-plant.webp",
    "alt": "Panel kontrol drive dan VFD inverter di lingkungan industri",
    "read_time": "5 menit baca",
    "sections": [
      {
        "heading": "Bedakan OC Saat Start, Jalan Stabil, atau Berhenti",
        "paragraphs": [
          "Waktu munculnya alarm membantu mempersempit penyebab. Overcurrent saat akselerasi sering terkait waktu ramp terlalu cepat, sedangkan OC saat berjalan normal lebih sering dipicu beban mekanikal seret atau kabel/lilitan bermasalah."
        ]
      },
      {
        "heading": "Langkah Cek Aman",
        "bullets": [
          "Periksa kelancaran putaran mekanikal beban (mis. valve tertutup atau bearing seret).",
          "Pastikan panjang kabel dan kondisi sambungan di terminal box tidak kendor.",
          "Pisahkan kabel motor dari inverter sebelum melakukan uji tahanan isolasi (uji megger).",
          "Cek apakah kipas pendingin inverter dan filter debu panel bekerja normal."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Penyebab Error Overcurrent (OC) pada VFD | MESINDOTECH",
    "seo_description": "Urutan pemeriksaan aman saat VFD inverter motor industri memunculkan alarm overcurrent saat start, running, maupun deselerasi Simak checklist teknis dan."
  },
  {
    "slug": "panduan-perawatan-motor-cold-storage-anti-lembap",
    "title": "Checklist Perawatan Motor Cold Storage agar Bebas Embun & Trip",
    "category_slug": "servis-dinamo-3-phase",
    "excerpt": "Langkah praktis menjaga keandalan motor kipas evaporator dan condenser di lingkungan ruang dingin dengan kelembapan tinggi.",
    "image": "/images/service-coil.webp",
    "alt": "Lilitan motor listrik untuk perawatan fasilitas cold storage",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Musuh Utama Motor Ruang Pendingin",
        "paragraphs": [
          "Perubahan suhu saat siklus defrost memicu kondensasi uap air di dalam terminal box maupun celah tutup bearing. Bila drain hole tersumbat, air terjebak di bagian bawah stator."
        ]
      },
      {
        "heading": "Checklist Bulanan Tim Teknisi",
        "bullets": [
          "Pastikan gasket karet terminal box rapat dan cable gland terpasang mengarah ke bawah (drip loop).",
          "Cek lubang pembuangan kondensasi (drain hole) di bagian bawah casing tidak buntu.",
          "Ukur arus kerja per fasa dan catat perubahannya setiap bulan.",
          "Pantau bunyi bearing evaporator fan secara berkala sebelum rusak mendadak."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Checklist Perawatan Motor Cold Storage | MESINDOTECH",
    "seo_description": "Panduan perawatan motor evaporator dan condenser fan cold storage agar tahan embun, kondensasi, dan risiko trip mendadak Simak checklist teknis dan parameter."
  },
  {
    "slug": "peran-balancing-dinamis-pada-centrifugal-blower",
    "title": "Kenapa Blower Bergetar Keras? Peran Balancing Dinamis Dua Bidang",
    "category_slug": "gearbox-transmisi",
    "excerpt": "Menghilangkan getaran berlebih pada exhaust fan dan blower produksi akibat kerak debu tidak merata atau aus pada impeller.",
    "image": "/images/gallery-balancing-rotor.webp",
    "alt": "Proses balancing dinamis impeller blower untuk menghilangkan getaran",
    "read_time": "4 menit baca",
    "sections": [
      {
        "heading": "Penyebab Getaran Mendadak pada Blower",
        "paragraphs": [
          "Kerak debu yang menempel tebal lalu rontok sebagian di satu sisi sudu dapat membuat titik berat impeller bergeser. Jika dibiarkan, getaran merusak pillow block bearing dan melonggarkan rangka baja."
        ]
      },
      {
        "heading": "Urutan Penanganan yang Benar",
        "bullets": [
          "Bersihkan seluruh kerak material pada permukaan depan dan belakang sudu.",
          "Inspeksi visual retakan las atau penipisan pelat akibat abrasi.",
          "Periksa kondisi poros, pulley, dan kekencangan V-belt.",
          "Lakukan balancing dinamis dua bidang agar putaran kembali stabil."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Atasi Blower Bergetar dengan Balancing Dinamis | MESINDOTECH",
    "seo_description": "Kenali penyebab getaran keras pada centrifugal blower dan cara mengatasinya dengan pembersihan sudu serta balancing dinamis Simak checklist teknis dan."
  },
  {
    "slug": "daftar-data-nameplate-sebelum-pesan-servis-dinamo",
    "title": "Daftar Data Nameplate yang Wajib Disiapkan Sebelum Pesan Servis Dinamo",
    "category_slug": "servis-dinamo-3-phase",
    "excerpt": "Menghemat waktu konsultasi dan mendapatkan estimasi lebih akurat cukup dengan memotret bagian nameplate dan kondisi unit.",
    "image": "/images/facility-milling-real.webp",
    "alt": "Persiapan data teknis mesin sebelum servis dinamo dan overhaul",
    "read_time": "3 menit baca",
    "sections": [
      {
        "heading": "Info Wajib untuk Estimasi Awal Lebih Cepat",
        "bullets": [
          "Daya motor (kW atau HP) dan kecepatan putaran (RPM / jumlah pole).",
          "Tegangan kerja (Volt), arus nominal (Ampere), dan frekuensi (50 Hz).",
          "Ukuran frame, posisi mounting (B3 kaki / B5 flange / B35), dan IP rating.",
          "Gejala kerusakan: trip, bau gosong, bunyi bearing, atau kemasukan air.",
          "Lokasi pabrik dan jadwal apakah butuh penjemputan atau inspeksi di tempat."
        ]
      },
      {
        "heading": "Kapan Perlu Konsultasi Teknisi?",
        "paragraphs": [
          "Segera hentikan pengoperasian paksa bila muncul gejala panas di atas normal, arus 3 phase tidak seimbang, atau bunyi logam."
        ]
      },
      {
        "heading": "Checklist Data Sebelum Inspeksi (kW, RPM, Volt)",
        "paragraphs": [
          "Menyiapkan data teknis sejak awal membantu tim maintenance dan bengkel mempersempit akar masalah lebih cepat. Catat perubahan arus beban, suhu bearing dalam °C, dan kondisi lingkungan kerja sekitar mesin."
        ],
        "bullets": [
          "Catat daya motor (kW/HP), putaran RPM, tegangan Volt, dan frekuensi 50 Hz dari nameplate.",
          "Bandingkan hasil ukur tahanan isolasi (megaohm) dan arus antar fasa sebelum dan sesudah perawatan.",
          "Sertakan lokasi unit serta jadwal kerja pabrik agar waktu inspeksi tidak mengganggu produksi."
        ]
      }
    ],
    "seo_title": "Data Nameplate Sebelum Pesan Servis Dinamo | MESINDOTECH",
    "seo_description": "Checklist informasi nameplate motor listrik 3 phase yang perlu disiapkan agar tim teknis dapat memberi estimasi lebih cepat Simak checklist teknis dan."
  }
];

export const PKP_INTERNAL_LINKS = [
  {
    "keyword": "gulung ulang stator",
    "target_url": "/kategori/servis-dinamo-3-phase",
    "max_per_page": 1
  },
  {
    "keyword": "dinamo 3 phase",
    "target_url": "/kategori/servis-dinamo-3-phase",
    "max_per_page": 1
  },
  {
    "keyword": "pompa submersible",
    "target_url": "/kategori/pompa-blower-industri",
    "max_per_page": 1
  },
  {
    "keyword": "overhaul gearbox",
    "target_url": "/kategori/gearbox-transmisi",
    "max_per_page": 1
  },
  {
    "keyword": "balancing dinamis",
    "target_url": "/produk/balancing-dinamis-rotor-impeller-dan-fan",
    "max_per_page": 1
  },
  {
    "keyword": "uji megger",
    "target_url": "/produk/uji-tahanan-isolasi-megger-dan-pi-index",
    "max_per_page": 1
  }
];
