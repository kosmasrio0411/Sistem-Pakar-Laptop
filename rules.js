// ══════════════════════════════════════════════
//  KNOWLEDGE BASE — rules.js
//  Berisi semua data sistem pakar:
//  - GEJALA  : Daftar gejala (20 item)
//  - DIAGNOSA: Daftar diagnosa beserta penyebab & solusi (7 item)
//  - RULES   : Production Rules / aturan IF-THEN (20 aturan)
// ══════════════════════════════════════════════

const GEJALA = [
  { id: 'G01', label: 'Laptop tidak menyala sama sekali',             kategori: 'Daya & Power' },
  { id: 'G02', label: 'Tidak ada lampu indikator yang menyala',       kategori: 'Daya & Power' },
  { id: 'G03', label: 'Layar hitam/blank saat laptop dinyalakan',     kategori: 'Layar' },
  { id: 'G04', label: 'Terdengar bunyi beep berulang saat booting',   kategori: 'Layar' },
  { id: 'G05', label: 'Laptop mati/restart tiba-tiba sendiri',        kategori: 'Sistem' },
  { id: 'G06', label: 'Laptop terasa sangat panas (overheat)',        kategori: 'Pendingin' },
  { id: 'G07', label: 'Kipas laptop berbunyi keras atau berisik',     kategori: 'Pendingin' },
  { id: 'G08', label: 'Laptop sangat lambat/lemot saat digunakan',    kategori: 'Performa' },
  { id: 'G09', label: 'Aplikasi sering Not Responding / hang',        kategori: 'Performa' },
  { id: 'G10', label: 'Proses startup/booting sangat lama',           kategori: 'Performa' },
  { id: 'G11', label: 'Beberapa tombol keyboard tidak merespons',     kategori: 'Keyboard' },
  { id: 'G12', label: 'Semua tombol keyboard tidak berfungsi',        kategori: 'Keyboard' },
  { id: 'G13', label: 'WiFi tidak terdeteksi / tidak ada jaringan',   kategori: 'Jaringan' },
  { id: 'G14', label: 'Koneksi internet sering putus-putus',          kategori: 'Jaringan' },
  { id: 'G15', label: 'Baterai tidak mau mengisi saat dicharger',     kategori: 'Daya & Power' },
  { id: 'G16', label: 'Baterai cepat habis (daya tidak tahan lama)',  kategori: 'Daya & Power' },
  { id: 'G17', label: 'Layar retak, bergaris, atau flickering/kedip', kategori: 'Layar' },
  { id: 'G18', label: 'Suara/audio tidak keluar sama sekali',         kategori: 'Hardware' },
  { id: 'G19', label: 'Port USB atau HDMI tidak berfungsi',           kategori: 'Hardware' },
  { id: 'G20', label: 'Muncul Blue Screen of Death (BSOD)',           kategori: 'Sistem' },
];

const DIAGNOSA = {
  D_DAYA: {
    nama: 'Masalah Daya / Baterai',
    penyebab: [
      'Baterai sudah rusak atau drop',
      'Adapter/charger rusak',
      'Port charging kotor atau rusak',
      'IC charger pada motherboard bermasalah',
    ],
    solusi: [
      'Ganti baterai dengan yang baru',
      'Cek/ganti adapter charger',
      'Bersihkan atau perbaiki port charging',
      'Bawa ke teknisi untuk cek IC charger',
    ],
  },
  D_LAYAR: {
    nama: 'Kerusakan Layar (LCD/Display)',
    penyebab: [
      'Kabel flexibel layar longgar atau putus',
      'LCD panel rusak/pecah',
      'GPU/VGA card bermasalah',
      'Driver display korup',
    ],
    solusi: [
      'Periksa dan pasang ulang kabel layar',
      'Ganti panel LCD',
      'Update atau install ulang driver GPU',
      'Hubungkan ke monitor eksternal untuk diagnosa',
    ],
  },
  D_OVERHEAT: {
    nama: 'Overheat (Panas Berlebih)',
    penyebab: [
      'Thermal paste CPU/GPU sudah kering',
      'Kipas pendingin kotor atau rusak',
      'Ventilasi laptop tersumbat debu',
      'Heat pipe/heatsink bermasalah',
    ],
    solusi: [
      'Ganti thermal paste CPU/GPU',
      'Bersihkan kipas dan ventilasi',
      'Gunakan laptop di permukaan rata',
      'Ganti kipas jika sudah rusak',
    ],
  },
  D_RAM: {
    nama: 'Masalah RAM / Performa Rendah',
    penyebab: [
      'RAM tidak mencukupi kebutuhan aplikasi',
      'Hard disk/SSD hampir penuh',
      'Terlalu banyak program startup',
      'RAM rusak atau slot RAM kotor',
    ],
    solusi: [
      'Upgrade kapasitas RAM',
      'Hapus file tidak penting, tambah kapasitas storage',
      'Nonaktifkan program startup yang tidak perlu',
      'Bersihkan slot RAM atau ganti RAM yang rusak',
    ],
  },
  D_KEYBOARD: {
    nama: 'Kerusakan Keyboard',
    penyebab: [
      'Kabel fleksibel keyboard terlepas atau putus',
      'Keyboard kotor (debu/cairan)',
      'Driver keyboard bermasalah',
      'Keyboard sudah aus/rusak fisik',
    ],
    solusi: [
      'Pasang ulang kabel fleksibel keyboard',
      'Bersihkan keyboard dengan kuas dan cairan IPA',
      'Update/reinstall driver keyboard',
      'Ganti keyboard laptop',
    ],
  },
  D_WIFI: {
    nama: 'Masalah WiFi / Network Card',
    penyebab: [
      'Driver WiFi corrupt atau outdated',
      'WiFi card rusak atau longgar',
      'WiFi dinonaktifkan secara tidak sengaja',
      'Interferensi sinyal atau masalah router',
    ],
    solusi: [
      'Update atau reinstall driver WiFi',
      'Periksa/ganti WiFi card',
      'Aktifkan WiFi melalui tombol atau Device Manager',
      'Restart router atau pindah lokasi',
    ],
  },
  D_OS: {
    nama: 'Masalah Sistem Operasi / Software',
    penyebab: [
      'File sistem operasi korup',
      'Virus atau malware',
      'Driver yang tidak kompatibel',
      'Update OS yang bermasalah',
    ],
    solusi: [
      'Lakukan System Restore atau repair Windows',
      'Scan menggunakan antivirus terpercaya',
      'Uninstall driver bermasalah',
      'Lakukan install ulang sistem operasi jika perlu',
    ],
  },
};

// Production Rules
// Struktur: { id, conditions, negCond, diagnosis, cf, desc }
//   - conditions : array kode gejala yang HARUS terpenuhi (AND)
//   - negCond    : array kode gejala yang TIDAK BOLEH terpenuhi (AND NOT)
//   - diagnosis  : kode diagnosa tujuan
//   - cf         : Certainty Factor pakar (0.0 – 1.0)
//   - desc       : deskripsi singkat aturan

const RULES = [
  { id: 'R01', conditions: ['G01', 'G02'],       negCond: [],             diagnosis: 'D_DAYA',     cf: 0.90, desc: 'Laptop tidak menyala DAN tidak ada lampu indikator' },
  { id: 'R02', conditions: ['G01'],              negCond: ['G02'],        diagnosis: 'D_LAYAR',    cf: 0.60, desc: 'Laptop tidak menyala tetapi ada tanda aktivitas (tanpa G02)' },
  { id: 'R03', conditions: ['G03', 'G04'],       negCond: [],             diagnosis: 'D_RAM',      cf: 0.85, desc: 'Layar blank DAN ada bunyi beep (indikasi RAM error)' },
  { id: 'R04', conditions: ['G03', 'G17'],       negCond: [],             diagnosis: 'D_LAYAR',    cf: 0.92, desc: 'Layar blank DAN layar bergaris/retak' },
  { id: 'R05', conditions: ['G03'],              negCond: ['G04', 'G17'], diagnosis: 'D_LAYAR',    cf: 0.75, desc: 'Layar blank tanpa beep dan tanpa garis' },
  { id: 'R06', conditions: ['G05', 'G06', 'G07'],negCond: [],             diagnosis: 'D_OVERHEAT', cf: 0.95, desc: 'Mati sendiri DAN panas DAN kipas berisik' },
  { id: 'R07', conditions: ['G06', 'G07'],       negCond: [],             diagnosis: 'D_OVERHEAT', cf: 0.85, desc: 'Panas berlebih DAN kipas berisik' },
  { id: 'R08', conditions: ['G06', 'G08'],       negCond: [],             diagnosis: 'D_OVERHEAT', cf: 0.80, desc: 'Panas DAN lambat (overheat menyebabkan throttling)' },
  { id: 'R09', conditions: ['G05', 'G20'],       negCond: [],             diagnosis: 'D_OS',       cf: 0.82, desc: 'Restart sendiri DAN BSOD (crash OS)' },
  { id: 'R10', conditions: ['G08', 'G09', 'G10'],negCond: [],             diagnosis: 'D_RAM',      cf: 0.90, desc: 'Lambat DAN hang DAN startup lama (performa rendah)' },
  { id: 'R11', conditions: ['G08', 'G09'],       negCond: [],             diagnosis: 'D_RAM',      cf: 0.75, desc: 'Lambat DAN sering hang' },
  { id: 'R12', conditions: ['G20'],              negCond: [],             diagnosis: 'D_OS',       cf: 0.80, desc: 'Muncul Blue Screen of Death' },
  { id: 'R13', conditions: ['G11'],              negCond: [],             diagnosis: 'D_KEYBOARD', cf: 0.85, desc: 'Beberapa tombol keyboard tidak merespons' },
  { id: 'R14', conditions: ['G12'],              negCond: [],             diagnosis: 'D_KEYBOARD', cf: 0.95, desc: 'Semua keyboard tidak berfungsi' },
  { id: 'R15', conditions: ['G13'],              negCond: [],             diagnosis: 'D_WIFI',     cf: 0.90, desc: 'WiFi tidak terdeteksi sama sekali' },
  { id: 'R16', conditions: ['G14'],              negCond: [],             diagnosis: 'D_WIFI',     cf: 0.72, desc: 'Koneksi sering putus (kemungkinan WiFi card lemah)' },
  { id: 'R17', conditions: ['G15', 'G16'],       negCond: [],             diagnosis: 'D_DAYA',     cf: 0.92, desc: 'Tidak mau charge DAN baterai cepat habis' },
  { id: 'R18', conditions: ['G15'],              negCond: [],             diagnosis: 'D_DAYA',     cf: 0.82, desc: 'Baterai tidak mengisi saat dicharger' },
  { id: 'R19', conditions: ['G16'],              negCond: [],             diagnosis: 'D_DAYA',     cf: 0.65, desc: 'Baterai cepat habis' },
  { id: 'R20', conditions: ['G18', 'G19'],       negCond: [],             diagnosis: 'D_OS',       cf: 0.70, desc: 'Audio tidak keluar DAN port tidak berfungsi (driver/OS issue)' },
];
