// Informasi hukum Member
if (!LEGAL_DOCS.privasi.sections.some((s) => String(s[0]).indexOf("Member Pengembangan") >= 0)) {
  const at = LEGAL_DOCS.privasi.sections.findIndex((s) => String(s[0]).indexOf("Cache jawaban") >= 0);
  LEGAL_DOCS.privasi.sections.splice(at >= 0 ? at + 1 : LEGAL_DOCS.privasi.sections.length, 0, [
    "5a. Data Member Pengembangan",
    [
      "Bagian ini berlaku hanya jika kamu mendaftar sebagai Member Pengembangan. Kami memproses: nama lengkap, nomor telepon, jenis dan nomor rekening bank atau DANA untuk pembayaran, serta (jika kamu isi) pekerjaan, alamat, dan kota. Kami juga menyimpan pertanyaan, jawaban, dan sumber yang kamu kirim, status tinjauannya, riwayat imbalan dan penarikan, serta catatan peringatan atau penangguhan akun.",
      "Tujuannya: memverifikasi kamu, mencegah penyalahgunaan dan pengiriman data asal-asalan, serta membayar imbalan. Data ini disimpan di basis data kami dengan akses yang dibatasi: hanya kamu dan pengelola yang dapat melihatnya. Data pribadimu tidak dijual dan tidak dibagikan kepada pihak lain, kecuali bila diwajibkan hukum.",
      "Jawaban yang disetujui masuk ke basis pengetahuan bersama (lihat bagian 5) tanpa namamu atau data pribadimu, dan dipakai untuk menjawab pengguna lain. Karena itu, jangan memasukkan data pribadi siapa pun ke dalam pertanyaan atau jawaban.",
      "Kamu dapat meminta penghapusan data member lewat kontak pengelola. Data pembayaran dapat kami simpan selama diperlukan untuk pembukuan dan kewajiban hukum. Jawaban yang sudah masuk basis pengetahuan bersama tidak terhubung ke identitasmu dan dapat tetap dipakai.",
    ],
  ]);
}
if (!LEGAL_DOCS.syarat.sections.some((s) => String(s[0]).indexOf("Member Pengembangan") >= 0)) {
  const at2 = LEGAL_DOCS.syarat.sections.findIndex((s) => /^7\./.test(String(s[0])));
  LEGAL_DOCS.syarat.sections.splice(at2 >= 0 ? at2 + 1 : LEGAL_DOCS.syarat.sections.length, 0, [
    "7a. Member Pengembangan",
    [
      "Member Pengembangan adalah program opsional bagi pengguna berusia minimal 17 tahun untuk mengirim pertanyaan dan jawaban yang bermanfaat. Pendaftaran mensyaratkan membaca dan menyetujui informasi hukum program yang tampil saat mendaftar.",
      "Imbalan (Rp10 per kiriman) hanya dihitung setelah kiriman ditinjau dan disetujui, dan tidak dijamin. Penarikan baru dapat diajukan saat saldo terverifikasi mencapai Rp50.000 dan dibayar manual ke rekening atau DANA yang kamu daftarkan. Kamu bertanggung jawab atas kebenaran nomor tujuan dan kewajiban pajakmu sendiri.",
      "Maksimal 50 kiriman per hari. Pertanyaan duplikat dan teks acak ditolak; teks acak yang terdeteksi 3 kali menyebabkan akun ditangguhkan 24 jam. Penyalahgunaan, penipuan, atau memakai banyak akun dapat berakhir dengan pemblokiran akun member dan pembatalan saldo yang belum dibayar. Kami dapat mengubah atau menghentikan program ini sewaktu-waktu.",
    ],
  ]);
}
