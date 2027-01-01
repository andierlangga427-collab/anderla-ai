# Anderla AI

Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan berkomunikasi.
Karya Andi Erlangga, XII Teknik Komputer dan Jaringan, SMKN 2 Luwu, untuk Traspac IT Competition 2027.

- Aplikasi: https://www.anderla-ai.my.id
- Pusat bantuan: https://support.anderla-help.my.id

## Susunan

Ada tiga web, masing-masing satu Cloudflare Worker.

| Web | Isi | Penyimpanan |
|---|---|---|
| `web-utama` | Aplikasi dan API pengguna | Supabase, D1, KV, Pinecone |
| `web-admin` | Panel pengelola | D1, Supabase |
| `web-bantuan` | Laporan, saran, dan rating | D1 |

Setiap web punya:

- `src/`: kode sumber, dipisah per fungsi
- `urutan.txt`: urutan penggabungan berkas
- `worker.js`: hasil gabungan yang siap dipasang

| Folder | Berkas | Isi |
|---|---|---|
| `web-utama/src/ai/` | 15 | Penyedia AI, cadangan, pencarian web, cache jawaban |
| `web-utama/src/aset/` | 8 | Gambar dan ikon |
| `web-utama/src/belajar/` | 12 | Mode Belajar, kuis, peringkat, sertifikat |
| `web-utama/src/halaman/` | 18 | Beranda, Tentang, syarat, privasi |
| `web-utama/src/inti/` | 6 | Konfigurasi, pembantu, dan pengarah permintaan |
| `web-utama/src/keamanan/` | 10 | Pembatasan permintaan, blokir IP, enkripsi |
| `web-utama/src/notifikasi/` | 2 | Notifikasi push |
| `web-utama/src/obrolan/` | 15 | AI Chat, ingatan, karakter, riwayat, suara di obrolan |
| `web-utama/src/panggilan/` | 8 | Telepon suara dan video |
| `web-utama/src/pembayaran/` | 1 | Layar bayar dan paket aktif otomatis |
| `web-utama/src/pengguna/` | 10 | Paket, jatah, profil, member, uji coba |
| `web-utama/src/pesan/` | 15 | Pesan antar pengguna |
| `web-utama/src/pwa/` | 2 | Pasang sebagai aplikasi |
| `web-utama/src/story/` | 3 | Status 24 jam |
| `web-utama/src/suara/` | 4 | Teks menjadi suara |
| `web-utama/src/tampilan/` | 20 | Warna, tema, tata letak |
| `web-admin/src/belajar/` | 2 | Mode Belajar, kuis, peringkat, sertifikat |
| `web-admin/src/inti/` | 1 | Konfigurasi, pembantu, dan pengarah permintaan |
| `web-admin/src/keamanan/` | 9 | Pembatasan permintaan, blokir IP, enkripsi |
| `web-admin/src/masukan/` | 3 | Masukan pengguna di panel |
| `web-admin/src/pembayaran/` | 1 | Layar bayar dan paket aktif otomatis |
| `web-admin/src/pengguna/` | 2 | Paket, jatah, profil, member, uji coba |
| `web-admin/src/pesan/` | 1 | Pesan antar pengguna |
| `web-admin/src/tampilan/` | 4 | Warna, tema, tata letak |
| `web-bantuan/src/halaman/` | 4 | Beranda, Tentang, syarat, privasi |
| `web-bantuan/src/inti/` | 1 | Konfigurasi, pembantu, dan pengarah permintaan |
| `web-bantuan/src/keamanan/` | 1 | Pembatasan permintaan, blokir IP, enkripsi |
| `web-bantuan/src/tampilan/` | 4 | Warna, tema, tata letak |

Folder `arsip/` berisi kode lama yang sudah tidak dipakai. Disimpan sebagai riwayat, tidak ikut digabung.

## Menggabungkan

```
node build.mjs
```

## Fitur

- Tanya jawab teks dan gambar, dokumen, bantuan kode, dan Mode Ngobrol (suara).
- Banyak penyedia AI dengan cadangan otomatis. Pertanyaan umum dapat dijawab beberapa AI lalu dipilih satu.
- Cache semantik: pertanyaan umum yang maknanya sama dijawab dari simpanan (skor minimal 0,90).
- Pencarian web untuk informasi yang berubah-ubah.
- Pesan antar pengguna, panggilan suara dan video (WebRTC), status 24 jam, notifikasi.
- Belajar, kuis, ujian mingguan, peringkat, dan sertifikat penghargaan internal.
- Paket Gratis, Go, dan Plus dengan jatah harian yang dihitung di server.

## Alur satu pertanyaan

1. Batas kecepatan dan ukuran permintaan diperiksa.
2. Token sesi diverifikasi ke Supabase Auth.
3. Bila butuh informasi terbaru, sistem mencari di web.
4. Pertanyaan umum dicari di cache semantik.
5. Jatah harian diperiksa (KV).
6. Penyedia AI dipanggil. Bila gagal, dicoba penyedia berikutnya.

## Cara kerja penggabungan

Permintaan ditawarkan ke daftar penangan (`HOOKS`) satu per satu, lalu ke `route`. Berkas di `src/` digabung
berurutan sesuai `urutan.txt` dan berbagi satu ruang nama. Berkas-berkas itu belum berupa modul yang berdiri sendiri,
jadi urutannya tidak boleh diubah sembarangan.

## Cara memasang

1. Jalankan `node build.mjs`, buat tiga Worker di Cloudflare, lalu tempel `worker.js` masing-masing.
2. Tambahkan binding: `DB` (D1), `LIMITS` (KV), dan `AI` (Workers AI). Web bantuan memakai D1 sendiri.
3. Ganti `PROJECT-ID` dan `sb_publishable_ISI_PUNYAMU` dengan milik proyek Supabase-mu, atau isi
   `SUPABASE_URL` dan `SUPABASE_ANON_KEY` bila tersedia.
4. Isi rahasia sebagai **Secret**, jangan ditulis di kode.
5. Tekan Deploy.

| Kelompok | Nama pengaturan |
|---|---|
| Akun dan data | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY` (hanya admin) |
| Penyedia AI | `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY`, `ZAI_API_KEY`, `AIHUBMIX_API_KEY`, `SILICONFLOW_API_KEY` |
| Cache dan pencarian | `PINECONE_API_KEY`, `PINECONE_HOST`, `TINYFISH_API_KEY`, `TAVILY_API_KEY` |
| Admin dan bantuan | `ADMIN_EMAILS`, `ADMIN_EMAIL`, `HASH_SALT`, `VIP_KEY` |
| Pembayaran otomatis (opsional) | `BAYAR_NOTIF_KEY` (Secret), `AUTO_BAYAR`, `GOPAY_NOMOR`, `GOPAY_NAMA` |
| Panggilan (opsional) | `TURN_KEY_ID`, `TURN_KEY_API_TOKEN` |

Tabel D1 dibuat otomatis oleh kode. Sebagian besar skema tabel dan fungsi Supabase belum disertakan. Fungsi untuk centang biru ada di `supabase/plus_ids.sql`.

## Keamanan

- Permintaan penting membutuhkan token sesi yang diperiksa di server.
- Pembatasan permintaan, alamat jebakan, dan pemblokiran IP sementara.
- Sesi admin memakai cookie HttpOnly.
- Pesan teks, foto, video, dan suara di chat dienkripsi ujung ke ujung bila kedua pengguna mengaktifkan PIN.
  Belum diaudit pihak lain dan belum punya forward secrecy.

Salinan publik ini tidak memuat kunci rahasia, gambar pembayaran, tanda tangan, tautan grup, maupun alamat panel admin.
Sebagian nilai diganti dengan teks contoh.

## Keterbatasan

- Bergantung pada layanan AI pihak ketiga.
- Sebagian bagian masih menimpa bagian sebelumnya dengan mengganti potongan teks. Ini perlu dirombak.
- Berkas sumber belum menjadi modul `import`/`export`.
- Belum ada pengujian otomatis di repositori.

## Bantuan yang dipakai

Penulisan kode dibantu asisten AI (Claude). Ide, rancangan fitur, pengujian, dan pemasangan dikerjakan oleh penulis.
