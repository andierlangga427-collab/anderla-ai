// Pembaruan Syarat dan Privasi
LEGAL_DOCS.privasi.sections = [
  [
    "1. Ringkasan",
    [
      "Kami mengumpulkan data seperlunya agar Anderla AI bisa berjalan: akun, riwayat obrolan, hitungan pemakaian harian, dan data pembayaran bila kamu berlangganan. Kami tidak menjual datamu.",
    ],
  ],
  [
    "2. Data yang kami proses",
    [
      "Akun: alamat email dan data login (email dan kata sandi, atau akun Google) dikelola oleh Supabase. Kami tidak menyimpan kata sandimu sendiri.",
      "Obrolan: judul dan isi pesan disimpan di database Supabase milik akunmu bila fitur database aktif, atau di penyimpanan peramban perangkatmu bila tidak.",
      "Lampiran (foto, PDF, file teks): dikirim sementara ke penyedia AI untuk dijawab. Isi lampiran tidak kami simpan di riwayat; yang tersimpan hanya nama file.",
      "Pemakaian: ID akun dan tanggal disimpan di Cloudflare untuk menghitung jatah harian dan jatah pencarian web.",
      "Pembayaran: bila kamu mengajukan paket berbayar, kami menyimpan email, paket, nominal, status pesanan, dan foto bukti transfer yang kamu unggah. Foto disimpan di penyimpanan pribadi Supabase dan hanya dapat dilihat olehmu dan pengelola untuk memverifikasi pembayaran. Kami tidak meminta dan tidak menyimpan PIN, OTP, atau kata sandi aplikasi pembayaranmu.",
      "Suara: teks yang dibacakan robot dikirim ke layanan suara AI. Pengenalan suara dari mikrofon dijalankan oleh peramban atau perangkatmu dan bisa memakai layanan penyedia peramban itu; kami tidak menyimpan rekaman suaramu.",
    ],
  ],
  [
    "3. Penyedia AI dan layanan pihak ketiga",
    [
      "Pertanyaanmu dapat diproses oleh salah satu atau beberapa penyedia AI: Groq, Google (Gemini), OpenRouter, Cloudflare Workers AI, Mistral AI, Z.ai, AIHubMix, dan SiliconFlow. Untuk pertanyaan umum, beberapa penyedia dapat menjawab bersamaan lalu satu jawaban dipilih. Infrastruktur dijalankan di Cloudflare, dan akun serta database di Supabase.",
      "Setiap penyedia punya kebijakan sendiri. Pada layanan gratis, sebagian penyedia dapat memakai data untuk meningkatkan atau melatih model mereka, dan sebagian dapat ditinjau oleh manusia. Hal ini berlaku, misalnya, pada paket gratis Google Gemini dan Mistral menurut ketentuan mereka. Karena itu jangan mengirim informasi pribadi yang sensitif atau rahasia.",
    ],
  ],
  [
    "4. Pencarian web",
    [
      "Untuk pertanyaan yang butuh informasi terbaru, teks pertanyaanmu dikirim ke layanan pencarian web (TinyFish atau Tavily, dan Google sebagai cadangan) untuk mencari sumber. Hasil pencarian lalu dipakai AI untuk menjawab dan ditampilkan sebagai daftar sumber.",
    ],
  ],
  [
    "5. Cache jawaban bersama",
    [
      "Agar pertanyaan yang sering muncul bisa dijawab lebih cepat dan hemat, pertanyaan umum pertama di obrolan baru dapat disimpan bersama jawabannya di basis data cache (Pinecone), tanpa ID atau email akunmu. Cache ini dipakai bersama oleh pengguna lain untuk pertanyaan yang mirip. Kami berusaha tidak menyimpan pertanyaan yang bersifat pribadi atau menyangkut waktu nyata, tetapi karena itu jangan menuliskan data pribadi di dalam pertanyaanmu.",
    ],
  ],
  [
    "6. Penyimpanan di perangkatmu",
    [
      "Kami memakai penyimpanan peramban untuk tema, preferensi suara, dan (bila database belum aktif) riwayat obrolan. Menghapus data situs di peramban akan menghapus data tersebut.",
    ],
  ],
  [
    "7. Menghapus data",
    [
      "Kamu dapat menghapus obrolan dari menu Riwayat. Untuk menghapus akun, bukti pembayaran, dan seluruh datanya, hubungi pengelola lewat kontak di bawah. Jawaban yang sudah masuk cache bersama tidak terhubung dengan akunmu sehingga tidak dapat dicari berdasarkan akun.",
    ],
  ],
  [
    "8. Keamanan",
    [
      "Koneksi memakai HTTPS dan akses data dibatasi per akun. Tidak ada sistem yang sepenuhnya bebas risiko, jadi jagalah kerahasiaan akunmu.",
    ],
  ],
  [
    "9. Usia",
    [
      "Layanan ditujukan bagi pengguna berusia 13 tahun ke atas. Pengguna di bawah 18 tahun sebaiknya didampingi orang tua atau wali.",
    ],
  ],
  [
    "10. Perubahan kebijakan",
    ["Kebijakan ini dapat diperbarui. Tanggal pembaruan terakhir tertera di bagian atas halaman."],
  ],
];

LEGAL_DOCS.syarat.sections = [
  [
    "1. Penerimaan",
    [
      "Dengan membuat akun atau memakai Anderla AI, kamu menyetujui Syarat Layanan ini dan Kebijakan Privasi. Jika tidak setuju, mohon jangan memakai layanan ini.",
    ],
  ],
  [
    "2. Tentang layanan",
    [
      "Anderla AI adalah asisten berbasis kecerdasan buatan untuk bertanya jawab, membaca lampiran, dan mengobrol dengan suara.",
      "Jawaban dibuat oleh model AI dan bisa saja keliru, tidak lengkap, atau tidak terbaru. Selalu periksa kembali hal yang penting.",
    ],
  ],
  [
    "3. Bukan nasihat profesional",
    [
      "Jawaban Anderla AI bukan pengganti nasihat medis, hukum, keuangan, atau profesional lainnya. Untuk keputusan penting, hubungi ahlinya.",
    ],
  ],
  [
    "4. Akun dan jatah pemakaian",
    [
      "Kamu bertanggung jawab menjaga kerahasiaan akunmu. Pemakaian dibatasi per hari untuk setiap akun, dan batas ini dapat berubah.",
      "Fitur, batas pemakaian, dan paket dapat diubah atau dihentikan sewaktu-waktu. Layanan diberikan sebagaimana adanya dan bisa saja terganggu.",
    ],
  ],
  [
    "5. Paket berbayar",
    [
      "Anderla AI menyediakan paket gratis dan paket berbayar (Go dan Plus). Harga, jatah harian, dan fitur tiap paket ditampilkan di halaman Upgrade dan dapat berubah.",
      "Pembayaran dilakukan lewat QRIS dengan nominal yang tertera, lalu kamu mengunggah bukti transfer. Pengelola memverifikasi pembayaran secara manual, sehingga aktivasi paket dapat memerlukan waktu. Paket berlaku selama masa yang tertera sejak disetujui dan tidak diperpanjang otomatis.",
      "Bukti transfer harus asli dan milikmu. Bukti yang dipalsukan atau disalahgunakan dapat membuat akun ditutup. Pertanyaan atau keberatan terkait pembayaran dapat disampaikan lewat kontak di bawah.",
    ],
  ],
  [
    "6. Penggunaan yang dilarang",
    [
      "Kamu tidak boleh memakai layanan ini untuk: melanggar hukum; membuat atau menyebarkan malware; menyerang, melecehkan, atau mengancam orang lain; membuat konten yang mengeksploitasi anak; mengirim data pribadi orang lain tanpa izin; spam; memalsukan bukti pembayaran; atau mencoba menembus, membebani, atau menyalahgunakan sistem, termasuk melewati batas pemakaian.",
    ],
  ],
  [
    "7. Isi yang kamu kirim",
    [
      "Kamu bertanggung jawab atas pertanyaan dan lampiran yang kamu kirim. Jangan mengirim kata sandi, nomor kartu, atau data rahasia. Pesanmu diproses oleh penyedia AI dan layanan pencarian pihak ketiga sebagaimana dijelaskan di Kebijakan Privasi.",
    ],
  ],
  [
    "8. Hak atas konten",
    [
      "Kamu tetap memiliki hak atas isi yang kamu kirim. Kamu mengizinkan kami memprosesnya hanya untuk menjalankan layanan. Nama, tampilan, dan kode Anderla AI adalah milik pengelola layanan.",
    ],
  ],
  [
    "9. Pembatasan tanggung jawab",
    [
      "Sejauh diizinkan hukum, pengelola tidak bertanggung jawab atas kerugian tidak langsung, kehilangan data, atau keputusan yang diambil berdasarkan jawaban AI.",
    ],
  ],
  [
    "10. Penghentian",
    [
      "Kami dapat menangguhkan atau menutup akun yang melanggar syarat ini. Kamu dapat berhenti memakai layanan kapan saja.",
    ],
  ],
  [
    "11. Hukum yang berlaku dan perubahan",
    [
      "Syarat ini tunduk pada hukum Republik Indonesia. Syarat dapat diperbarui; versi terbaru selalu tersedia di halaman ini.",
    ],
  ],
];
