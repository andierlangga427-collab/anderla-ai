// Pemindahan data jenjang lama
// Hasil ujian/kuis/buku yang tersimpan dengan jenjang lama (tkj) dipindah otomatis sekali, supaya peringkat tampil lagi.
let BL_MIG = false;
HOOKS.unshift(async (request, env, url) => {
  if (BL_MIG || !url.pathname.startsWith("/api/bl/")) return null;
  BL_MIG = true;
  try {
    await blDb(env);
    await env.DB.prepare("UPDATE OR IGNORE bl_ex SET lvl = 'smkn-tkj' WHERE lvl = 'tkj'").run();
    await env.DB.prepare("UPDATE OR IGNORE bl_quiz SET lvl = 'smkn-tkj' WHERE lvl = 'tkj'").run();
    await env.DB.prepare("UPDATE OR IGNORE bl_mat SET lvl = 'smkn-tkj' WHERE lvl = 'tkj'").run();
  } catch (e) {
    BL_MIG = false;
  }
  return null;
});
