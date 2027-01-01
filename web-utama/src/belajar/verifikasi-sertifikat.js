// Cek sertifikat publik
// Halaman publik: /cek?no=NOMOR_SERTIFIKAT (menampilkan nama pendek, peringkat, jenjang, minggu).
HOOKS.unshift(async (request, env, url) => {
  try {
    const isApi = url.pathname === "/api/bl/verify";
    if ((url.pathname !== "/cek" && !isApi) || request.method !== "GET") return null;
    const no = String(url.searchParams.get("no") || "")
      .trim()
      .slice(0, 40);
    let r = null;
    if (/^AA-[0-9]{8}-[A-Z]{3}-[1-3]-[0-9A-Z]{6}$/.test(no)) {
      const db = await blDb(env);
      r = await db.prepare("SELECT name, wk, lvl, score FROM bl_ex WHERE cert = ?1").bind(no).first();
    }
    const out = r
      ? {
          valid: true,
          name: blShort(r.name),
          wk: r.wk,
          lvl: (BL_LVL[r.lvl] || {}).n || r.lvl,
          rank: parseInt(no.split("-")[3], 10) || 0,
          score: r.score,
        }
      : { valid: false };
    if (isApi) return blJson(out);
    const e = (s) =>
      String(s)
        .split("&")
        .join("&amp;")
        .split("<")
        .join("&lt;")
        .split(">")
        .join("&gt;")
        .split('"')
        .join("&quot;");
    const body = out.valid
      ? "<h1>Sertifikat valid</h1><p>Nomor: <b>" +
        e(no) +
        "</b></p><p>Penerima: <b>" +
        e(out.name) +
        "</b></p><p>Peringkat: <b>Juara " +
        out.rank +
        "</b></p><p>Jenjang: <b>" +
        e(out.lvl) +
        "</b></p><p>Ujian minggu: <b>" +
        e(out.wk) +
        "</b></p><p>Nilai: <b>" +
        out.score +
        "</b></p><p><small>Penghargaan Anderla Belajar dari Anderla AI.</small></p>"
      : "<h1>Sertifikat tidak ditemukan</h1><p>Nomor tidak terdaftar. Periksa kembali nomor pada sertifikat.</p>";
    return new Response(
      '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="robots" content="noindex"><title>Verifikasi sertifikat Anderla AI</title></head><body>' +
        body +
        '<p><a href="/">Anderla AI</a></p></body></html>',
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return null;
  }
});
