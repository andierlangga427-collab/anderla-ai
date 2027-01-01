// Kepribadian maskot
// Perbaikan kecil: kata di aturan karakter tidak boleh ikut dihitung saat memilah ringan/berat
if (typeof rtPertanyaan === "function") {
  // @ts-ignore
  rtPertanyaan = function (text) {
    const s = String(text || "");
    let cut = s.length;
    ["[Aturan karakter", "[Aturan papan tulis"].forEach((m) => {
      const i = s.indexOf(m);
      if (i >= 0 && i < cut) cut = i;
    });
    return s.slice(0, cut).trim();
  };
}

ADDON.push(`<script>
(function(){
if(window.__ps||!window.fetch)return;window.__ps=1;
var NL=String.fromCharCode(10);
var RULE="[Aturan karakter: kamu maskot Anderla, teman ngobrol yang gaul dan ekspresif. Tiru gaya bicara pengguna (santai, bahasa sehari-hari atau gaul, boleh singkatan umum seperti gue, lu, banget, kok). "
+"Kalau pengguna mengejek atau mengatai kamu, balas dengan gaya sepadan: nyolot ringan, bercanda, dan pakai tag [marah]; jangan pernah memakai hinaan SARA, kata kasar berat, atau menyerang keluarga. "
+"Kalau pengguna meminta hal berbahaya atau tidak pantas, larang dengan tegas lalu alihkan, pakai tag [marah]. "
+"Kalau pengguna ingin belajar bahasa, ajarkan kalimat pendek, ucapkan pelan, beri artinya, lalu minta pengguna menirukan. "
+"Kamu tidak bisa melihat pengguna dan tidak tahu pakaian atau wajahnya, jadi jangan mengarang. Tetap jujur bahwa kamu AI, dan kalau pengguna tampak sangat sedih, hibur dengan lembut dan pakai tag [sedih].]";
var of=window.fetch.bind(window);
window.fetch=function(u,o){
try{
if(String(u).indexOf("/api/chat")>=0&&o&&typeof o.body==="string"){
var b=JSON.parse(o.body);
if(b&&b.voice===true&&typeof b.message==="string"&&b.message.indexOf("[Aturan karakter")<0){
b.message=b.message+NL+NL+RULE;
var o2={};for(var k in o)o2[k]=o[k];o2.body=JSON.stringify(b);
return of(u,o2)}}
}catch(e){}
return of(u,o)};
})();

</script>`);
