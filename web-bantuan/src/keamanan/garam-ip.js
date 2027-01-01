// Penyamaran alamat IP
// Dulu, kalau HASH_SALT kosong, garamnya kata yang gampang ditebak. Sekarang dibuat dari kunci rahasia yang sudah ada.
if (!globalThis.__h144) {
globalThis.__h144 = true;
const IPHASH144 = ipHash;
ipHash = async function (request, env) {
  if (env.HASH_SALT) return IPHASH144(request, env);
  const rahasia = String(env.HELP_BOSS_KEY || "") + "|" + String(env.HELP_ADMIN_KEY || "");
  if (rahasia === "|") return IPHASH144(request, env);
  const garam = await sha("garam|" + rahasia);
  return IPHASH144(request, { HASH_SALT: garam });
};
}
