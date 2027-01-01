// Kebijakan pengembalian dana
if (!LEGAL_DOCS.syarat.sections.some((s) => String(s[0]).indexOf("Pengembalian dana") >= 0)) {
  LEGAL_DOCS.syarat.sections.splice(5, 0, [
    "5a. Pengembalian dana (refund)",
    [
      "Paket berbayar adalah layanan digital yang berlaku selama masa paketnya dan tidak diperpanjang otomatis. Setelah paket aktif dan dipakai, pembayaran pada dasarnya tidak dapat dikembalikan, termasuk bila kamu berubah pikiran atau tidak menghabiskan jatah harianmu.",
      "Pengembalian dana penuh diberikan bila: (a) kamu membayar dua kali untuk pesanan yang sama; (b) pembayaran sudah kami terima tetapi paket belum aktif dalam 3 x 24 jam sejak bukti transfer diunggah dan masalahnya tidak dapat kami selesaikan; atau (c) pesananmu ditolak karena kesalahan kami padahal pembayaran sudah masuk.",
      "Ajukan permintaan dalam 7 hari sejak pembayaran lewat kontak pengelola yang tertera di halaman ini. Sertakan email akun, nominal, dan bukti transfer. Setelah disetujui, dana dikembalikan ke rekening atau dompet digital pengirim dalam 14 hari kerja.",
      "Pembayaran dengan bukti transfer yang dipalsukan atau disalahgunakan tidak dapat dikembalikan dan dapat membuat akun ditutup.",
    ],
  ]);
}
