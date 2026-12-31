# Anderla AI

Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan berkomunikasi.
Karya Andi Erlangga, XII Teknik Komputer dan Jaringan, SMKN 2 Luwu, untuk Traspac IT Competition 2027.

- Aplikasi: https://www.anderla-ai.my.id
- Pusat bantuan: https://support.anderla-help.my.id

## Susunan

| Folder | Isi | Penyimpanan |
|---|---|---|
| `web-utama/worker.js` | Aplikasi dan API pengguna | Supabase, D1, KV, Pinecone |
| `web-admin/worker.js` | Panel pengelola | D1, Supabase |
| `web-bantuan/worker.js` | Laporan, saran, dan rating | D1 |

Ketiganya adalah Cloudflare Worker. HTML, CSS, dan JavaScript berada dalam satu berkas tiap web.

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

## Susunan kode

Permintaan ditawarkan ke daftar penangan (`HOOKS`) satu per satu, lalu ke `route`. Fitur baru ditambahkan sebagai
bagian berkomentar `LANGKAH ...` tanpa membongkar fitur lama.

## Cara memasang

1. Buat tiga Worker di Cloudflare, lalu tempel `worker.js` masing-masing.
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
| Panggilan (opsional) | `TURN_KEY_ID`, `TURN_KEY_API_TOKEN` |

Tabel D1 dibuat otomatis oleh kode. Skema tabel dan fungsi Supabase belum disertakan di repositori ini.

## Keamanan

- Permintaan penting membutuhkan token sesi yang diperiksa di server.
- Pembatasan permintaan, alamat jebakan, dan pemblokiran IP sementara.
- Sesi admin memakai cookie HttpOnly.
- Pesan teks dienkripsi ujung ke ujung bila kedua pengguna mengaktifkan PIN. Media belum.

Salinan publik ini tidak memuat kunci rahasia, gambar pembayaran, tanda tangan, tautan grup, maupun alamat panel admin.
Sebagian nilai diganti dengan teks contoh.

## Keterbatasan

Bergantung pada layanan AI pihak ketiga, enkripsi belum mencakup media, dan kode masih perlu dipecah menjadi modul.

## Bantuan yang dipakai

Penulisan kode dibantu asisten AI (Claude). Ide, rancangan fitur, pengujian, dan pemasangan dikerjakan oleh penulis.
