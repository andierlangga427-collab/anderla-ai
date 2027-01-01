// Menggabungkan berkas sumber menjadi satu worker.js per web. Jalankan: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
const akar = path.dirname(new URL(import.meta.url).pathname);
for (const web of ['web-utama', 'web-admin', 'web-bantuan']) {
  const daftar = fs.readFileSync(path.join(akar, web, 'urutan.txt'), 'utf8').split('\n').filter(Boolean);
  const isi = daftar.map((f) => fs.readFileSync(path.join(akar, f), 'utf8')).join('\n');
  fs.writeFileSync(path.join(akar, web, 'worker.js'), isi);
  console.log(web, daftar.length, 'berkas ->', Math.round(isi.length / 1024), 'KB');
}
