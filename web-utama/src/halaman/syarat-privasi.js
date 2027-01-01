// Halaman Syarat Layanan dan Kebijakan Privasi
const LEGAL_UPDATED = "27 November 2026";

const LEGAL_DOCS = {
  syarat: {
    title: "Syarat Layanan",
    sections: [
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
        "5. Penggunaan yang dilarang",
        [
          "Kamu tidak boleh memakai layanan ini untuk: melanggar hukum; membuat atau menyebarkan malware; menyerang, melecehkan, atau mengancam orang lain; membuat konten yang mengeksploitasi anak; mengirim data pribadi orang lain tanpa izin; spam; atau mencoba menembus, membebani, atau menyalahgunakan sistem, termasuk melewati batas pemakaian.",
        ],
      ],
      [
        "6. Isi yang kamu kirim",
        [
          "Kamu bertanggung jawab atas pertanyaan dan lampiran yang kamu kirim. Jangan mengirim kata sandi, nomor kartu, atau data rahasia. Pesanmu diproses oleh penyedia AI pihak ketiga sebagaimana dijelaskan di Kebijakan Privasi.",
        ],
      ],
      [
        "7. Hak atas konten",
        [
          "Kamu tetap memiliki hak atas isi yang kamu kirim. Kamu mengizinkan kami memprosesnya hanya untuk menjalankan layanan. Nama, tampilan, dan kode Anderla AI adalah milik pengelola layanan.",
        ],
      ],
      [
        "8. Pembatasan tanggung jawab",
        [
          "Sejauh diizinkan hukum, pengelola tidak bertanggung jawab atas kerugian tidak langsung, kehilangan data, atau keputusan yang diambil berdasarkan jawaban AI.",
        ],
      ],
      [
        "9. Penghentian",
        [
          "Kami dapat menangguhkan atau menutup akun yang melanggar syarat ini. Kamu dapat berhenti memakai layanan kapan saja.",
        ],
      ],
      [
        "10. Hukum yang berlaku dan perubahan",
        [
          "Syarat ini tunduk pada hukum Republik Indonesia. Syarat dapat diperbarui; versi terbaru selalu tersedia di halaman ini.",
        ],
      ],
    ],
  },
  privasi: {
    title: "Kebijakan Privasi",
    sections: [
      [
        "1. Ringkasan",
        [
          "Kami mengumpulkan data seperlunya agar Anderla AI bisa berjalan: akun, riwayat obrolan, dan hitungan pemakaian harian. Kami tidak menjual datamu.",
        ],
      ],
      [
        "2. Data yang kami proses",
        [
          "Akun: alamat email dan data login (email dan kata sandi, atau akun Google) dikelola oleh Supabase. Kami tidak menyimpan kata sandimu sendiri.",
          "Obrolan: judul dan isi pesan disimpan di database Supabase milik akunmu bila fitur database aktif, atau di penyimpanan peramban perangkatmu bila tidak.",
          "Lampiran (foto, PDF, file teks): dikirim sementara ke penyedia AI untuk dijawab. Isi lampiran tidak kami simpan di riwayat; yang tersimpan hanya nama file.",
          "Pemakaian: ID akun dan tanggal disimpan di Cloudflare untuk menghitung jatah harian.",
          "Suara: teks yang dibacakan robot dikirim ke layanan suara AI. Pengenalan suara dari mikrofon dijalankan oleh peramban atau perangkatmu dan bisa memakai layanan penyedia peramban itu; kami tidak menyimpan rekaman suaramu.",
        ],
      ],
      [
        "3. Pihak ketiga",
        [
          "Pertanyaanmu dapat diproses oleh salah satu penyedia AI: Groq, Google (Gemini), OpenRouter, atau Cloudflare Workers AI. Infrastruktur dijalankan di Cloudflare, dan akun serta database di Supabase.",
          "Setiap penyedia punya kebijakan sendiri. Pada layanan gratis, sebagian penyedia dapat memakai data untuk meningkatkan layanan mereka. Karena itu jangan mengirim informasi pribadi yang sensitif atau rahasia.",
        ],
      ],
      [
        "4. Penyimpanan di perangkatmu",
        [
          "Kami memakai penyimpanan peramban untuk tema, preferensi suara, dan (bila database belum aktif) riwayat obrolan. Menghapus data situs di peramban akan menghapus data tersebut.",
        ],
      ],
      [
        "5. Menghapus data",
        [
          "Kamu dapat menghapus obrolan dari menu Riwayat. Untuk menghapus akun dan seluruh datanya, hubungi pengelola lewat kontak di bawah.",
        ],
      ],
      [
        "6. Keamanan",
        [
          "Koneksi memakai HTTPS dan akses data dibatasi per akun. Tidak ada sistem yang sepenuhnya bebas risiko, jadi jagalah kerahasiaan akunmu.",
        ],
      ],
      [
        "7. Usia",
        [
          "Layanan ditujukan bagi pengguna berusia 13 tahun ke atas. Pengguna di bawah 18 tahun sebaiknya didampingi orang tua atau wali.",
        ],
      ],
      [
        "8. Perubahan kebijakan",
        ["Kebijakan ini dapat diperbarui. Tanggal pembaruan terakhir tertera di bagian atas halaman."],
      ],
    ],
  },
};

function legalPage(kind, env) {
  const doc = LEGAL_DOCS[kind];
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const contact = env.CONTACT_EMAIL
    ? "Pertanyaan atau permintaan penghapusan data: " + esc(env.CONTACT_EMAIL)
    : "Pertanyaan atau permintaan penghapusan data: hubungi pengelola Anderla AI melalui kontak resmi yang tertera di aplikasi.";
  const other = kind === "syarat" ? ["/privasi", "Kebijakan Privasi"] : ["/syarat", "Syarat Layanan"];
  const body = doc.sections
    .map((s) => "<h2>" + esc(s[0]) + "</h2>" + s[1].map((p) => "<p>" + esc(p) + "</p>").join(""))
    .join("");
  return (
    '<!doctype html><html lang="id"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" +
    doc.title +
    " - Anderla AI</title>" +
    "<style>:root{color-scheme:dark light}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.65;background:#02030a;color:#eef1f8}" +
    "@media(prefers-color-scheme:light){body{background:#f4f6fb;color:#10131c}.box{border-color:rgba(20,30,70,.15)}a{color:#2a54d4}}" +
    ".box{max-width:720px;margin:0 auto;padding:28px 18px 60px}" +
    "h1{font-size:26px;margin:8px 0 4px}h2{font-size:17px;margin:26px 0 6px}p{margin:6px 0;opacity:.92}" +
    ".up{opacity:.65;font-size:13.5px;margin-bottom:6px}a{color:#7db0ff}.nav{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:10px}" +
    'footer{margin-top:34px;padding-top:16px;border-top:1px solid rgba(128,128,128,.3);font-size:14px}</style></head><body><div class="box">' +
    '<div class="nav"><a href="/">&larr; Kembali ke Anderla AI</a><a href="' +
    other[0] +
    '">' +
    other[1] +
    "</a></div>" +
    "<h1>" +
    doc.title +
    '</h1><div class="up">Terakhir diperbarui: ' +
    LEGAL_UPDATED +
    "</div>" +
    body +
    "<footer>" +
    contact +
    "</footer></div></body></html>"
  );
}

HOOKS.push(async (request, env, url) => {
  if (request.method !== "GET") return null;
  if (url.pathname !== "/syarat" && url.pathname !== "/privasi") return null;
  const kind = url.pathname === "/syarat" ? "syarat" : "privasi";
  return new Response(legalPage(kind, env), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
});

ADDON.push(`<script>
                                                                                                                                                                                                                                                                              (function(){
                                                                                                                                                                                                                                                                              var st=document.createElement("style");
                                                                                                                                                                                                                                                                              st.textContent=".lg{margin:14px 4px 0;text-align:center;font-size:12.5px;color:var(--muted);line-height:1.6}.lg a{color:var(--fg);text-decoration:underline}.lgp{display:flex;gap:16px;justify-content:center;padding:12px 0 2px;font-size:13px}.lgp a{color:var(--muted);text-decoration:underline}";
                                                                                                                                                                                                                                                                              document.head.appendChild(st);
                                                                                                                                                                                                                                                                              var f=$("authForm");
                                                                                                                                                                                                                                                                              if(f){var p=document.createElement("p");p.className="lg";
                                                                                                                                                                                                                                                                              p.innerHTML='Dengan masuk, kamu menyetujui <a href="/syarat" target="_blank" rel="noopener">Syarat Layanan</a> dan <a href="/privasi" target="_blank" rel="noopener">Kebijakan Privasi</a>.';
                                                                                                                                                                                                                                                                              f.appendChild(p)}
                                                                                                                                                                                                                                                                              var host=$("pProf")||document.querySelector("#drawer .foot");
                                                                                                                                                                                                                                                                              if(host){var d=document.createElement("div");d.className="lgp";
                                                                                                                                                                                                                                                                              d.innerHTML='<a href="/syarat" target="_blank" rel="noopener">Syarat Layanan</a><a href="/privasi" target="_blank" rel="noopener">Kebijakan Privasi</a>';
                                                                                                                                                                                                                                                                              host.appendChild(d)}
                                                                                                                                                                                                                                                                              })();
                                                                                                                                                                                                                                                                              </script>`);
