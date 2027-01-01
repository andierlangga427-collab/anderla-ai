// Syarat tentang enkripsi
(function () {
  const OLD =
    "Saat ini pesan belum dienkripsi end-to-end, artinya sistem kami dapat membaca isinya. Pengelola tidak membaca pesanmu, kecuali pesan yang dilaporkan seseorang atau yang diperlukan untuk menangani penyalahgunaan.";
  const NEW =
    "Pesan teks dienkripsi end-to-end bila kamu dan temanmu sama-sama sudah membuat PIN pesan: isi teks dienkripsi di perangkatmu dan hanya dapat dibuka dengan kunci di perangkat kamu dan temanmu, sehingga sistem kami hanya menyimpan teks acak yang tidak dapat kami baca. Kunci privatmu disimpan di server hanya dalam bentuk terbungkus PIN pesanmu; PIN tidak pernah kami terima dan tidak dapat dipulihkan, jadi bila PIN lupa dan disetel ulang, pesan terenkripsi lama tidak dapat dibuka lagi. Perlu diketahui: foto, video, pesan suara, keterangan media, dan story belum dienkripsi end-to-end; informasi seperti siapa berkirim pesan dengan siapa, waktu, dan status baca tetap terlihat oleh sistem kami; dan bila temanmu belum membuat PIN pesan, pesan dikirim tanpa enkripsi end-to-end (aplikasi memberi tahu hal ini). Pengelola tidak membaca pesanmu. Bila kamu melaporkan sebuah pesan, aplikasi menyertakan cuplikan teks pesan itu (maksimal sekitar 140 karakter) pada laporan agar dapat ditinjau.";
  const ADD_PRIV =
    "Notifikasi dan suara: bila kamu mengaktifkan notifikasi, perangkatmu mendaftarkan alamat notifikasi ke server kami dan layanan notifikasi browser (misalnya milik Google atau Mozilla) meneruskannya; notifikasi hanya memuat nama pengirim dan kata umum seperti 'Pesan baru', bukan isi pesan. Pembacaan suara jawaban AI memakai layanan suara pihak ketiga (Google Cloud Text-to-Speech atau, sebagai cadangan, server suara milik pengelola di Hugging Face yang memakai layanan baca-teks Microsoft); teks yang dibacakan dikirim ke layanan tersebut dan tidak dipakai untuk melatih model oleh kami.";
  const ADD_SYR =
    "Enkripsi pesan: PIN pesan hanya diketahui olehmu dan tidak dapat dipulihkan oleh pengelola. Menjaga kerahasiaan PIN adalah tanggung jawabmu, dan kehilangan PIN berarti pesan terenkripsi lama tidak dapat dibuka. Enkripsi tidak melindungi dari orang yang memegang perangkatmu dalam keadaan terbuka atau dari temanmu sendiri yang menyalin atau melaporkan pesan.";
  function fix(doc, extra, mark) {
    if (typeof LEGAL_DOCS === "undefined" || !LEGAL_DOCS[doc]) return;
    const sec = LEGAL_DOCS[doc].sections.find(
      (s) => String(s[0]).indexOf("Pesan, panggilan, dan story") >= 0,
    );
    if (!sec || !Array.isArray(sec[1])) return;
    const arr = sec[1];
    for (let i = 0; i < arr.length; i++)
      if (typeof arr[i] === "string" && arr[i].indexOf(OLD) >= 0) arr[i] = arr[i].split(OLD).join(NEW);
    if (!arr.some((x) => typeof x === "string" && x.indexOf(mark) === 0)) arr.push(extra);
  }
  fix("privasi", ADD_PRIV, "Notifikasi dan suara:");
  fix("syarat", ADD_SYR, "Enkripsi pesan:");
})();
