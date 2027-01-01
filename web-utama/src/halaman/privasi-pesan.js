// Syarat untuk pesan, panggilan, story
if (!LEGAL_DOCS.privasi.sections.some((s) => String(s[0]).indexOf("Pesan, panggilan, dan story") >= 0)) {
  const at = LEGAL_DOCS.privasi.sections.findIndex((s) => String(s[0]).indexOf("Member Pengembangan") >= 0);
  LEGAL_DOCS.privasi.sections.splice(at >= 0 ? at + 1 : LEGAL_DOCS.privasi.sections.length, 0, [
    "5b. Pesan, panggilan, dan story (diperbarui 21 Desember 2026)",
    [
      "Bagian ini berlaku bila kamu memakai fitur Pesan. Profil pesan berisi nama tampilan, username, bio, foto profil, dan pilihan apakah akunmu tampil di daftar Global. Semua akun yang terdaftar dapat dibuatkan profil pesan secara otomatis. Kamu dapat menyembunyikan akunmu dari Global lewat pengaturan profil.",
      "Pesan: isi pesan (teks, foto, pesan suara), waktu kirim, dan status baca disimpan di basis data Supabase, dan berkas media disimpan di penyimpanan pribadi yang diakses lewat tautan sementara. Pesan dikirim lewat koneksi HTTPS. Saat ini pesan belum dienkripsi end-to-end, artinya sistem kami dapat membaca isinya. Pengelola tidak membaca pesanmu, kecuali pesan yang dilaporkan seseorang atau yang diperlukan untuk menangani penyalahgunaan.",
      "Panggilan suara dan video memakai WebRTC. Isi panggilan dienkripsi antar perangkat (DTLS-SRTP) dan tidak direkam. Server kami hanya menyimpan data penghubung sementara dan catatan panggilan: siapa yang menelepon, jenis (suara atau video), waktu, durasi, dan statusnya (diangkat, ditolak, atau tidak terjawab). Saat panggilan tersambung, alamat IP-mu dapat terlihat oleh lawan bicara dan oleh server relay (TURN) yang meneruskan data terenkripsi bila sambungan langsung tidak memungkinkan.",
      "Story: foto, video (maksimal 1 menit), atau teks yang kamu bagikan dapat dilihat oleh temanmu dan tidak tampil lagi setelah 24 jam. Berkas story dapat masih tersimpan sementara di penyimpanan pribadi sebelum dibersihkan. Daftar yang melihat dan menyukai story dapat dilihat oleh pemilik story.",
      "Kontak, blokir, dan laporan: daftar teman, permintaan pertemanan, daftar blokir, dan laporan yang kamu kirim disimpan agar fitur berjalan dan untuk keamanan. Laporan memuat akun pelapor, akun yang dilaporkan, alasan, dan pesan yang dilaporkan bila ada; pengelola dapat melihatnya untuk menindaklanjuti.",
      "Penghapusan: kamu dapat menghapus pesanmu dari percakapan. Bila akunmu dihapus, data profil dan pesan yang terhubung dengan akunmu ikut dihapus. Catatan keamanan dan laporan dapat disimpan selama diperlukan untuk mencegah penyalahgunaan. Hubungi pengelola lewat kontak di bawah untuk meminta penghapusan.",
    ],
  ]);
}
if (!LEGAL_DOCS.syarat.sections.some((s) => String(s[0]).indexOf("Pesan, panggilan, dan story") >= 0)) {
  const at2 = LEGAL_DOCS.syarat.sections.findIndex((s) => String(s[0]).indexOf("Member Pengembangan") >= 0);
  LEGAL_DOCS.syarat.sections.splice(at2 >= 0 ? at2 + 1 : LEGAL_DOCS.syarat.sections.length, 0, [
    "7b. Pesan, panggilan, dan story (diperbarui 21 Desember 2026)",
    [
      "Fitur Pesan memungkinkan kamu berkirim pesan, menelepon, dan membagikan story dengan pengguna lain yang sudah terhubung denganmu. Kamu bertanggung jawab atas semua yang kamu kirim, ucapkan, dan bagikan lewat fitur ini.",
      "Dilarang: melecehkan, mengancam, atau menipu orang lain; mengirim spam atau pesan massal; menyebarkan konten seksual yang melibatkan anak, kekerasan ekstrem, atau konten ilegal; membagikan data pribadi orang lain tanpa izin; menyamar sebagai orang lain; merekam atau menyebarkan panggilan orang lain tanpa izin mereka. Kamu harus berusia minimal 13 tahun, dan pengguna di bawah 18 tahun sebaiknya didampingi orang tua atau wali.",
      "Kamu dapat memblokir akun, melaporkan pesan atau akun, dan menyembunyikan akunmu dari daftar Global. Laporan ditinjau oleh pengelola. Tergantung pelanggarannya, tindakan dapat berupa penghapusan pesan, penyembunyian akun dari Global, pembatasan sementara (tidak dapat mengirim pesan, menelepon, membuat story, atau meminta kontak), sampai penutupan akun. Laporan palsu atau berulang untuk mengganggu orang lain juga dapat ditindak.",
      "Panggilan bergantung pada kualitas jaringan dan izin mikrofon atau kamera di perangkatmu. Fitur panggilan bukan layanan darurat dan tidak boleh dipakai untuk menghubungi polisi, ambulans, atau layanan darurat lain. Pesan dan story dapat gagal terkirim atau terlambat sampai tanpa pemberitahuan.",
      "Isi pesan yang dilaporkan dapat dilihat dan disimpan oleh pengelola sebagai bukti penanganan laporan. Informasi lebih lengkap tentang data yang kami proses ada di Kebijakan Privasi bagian 5b.",
    ],
  ]);
}
