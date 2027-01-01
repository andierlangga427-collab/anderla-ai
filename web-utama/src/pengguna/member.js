// Member Pengembangan
ADDON.push(`<script>
(function(){
if(window.__mem)return;window.__mem=1;
var WA="https://chat.whatsapp.com/LINK_GRUP";
var st=document.createElement("style");
st.textContent=
".mmp{margin:12px 0 0;font-size:13.5px;color:#b8b8bc;line-height:1.45}"
+".mmo{display:flex;align-items:center;gap:12px;margin-top:14px;padding:14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}"
+".mmo svg{width:34px;height:34px;flex:none;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"
+".mmo small{display:block;font-size:12.5px;color:#b8b8bc}"
+".mmo b{font-size:26px;line-height:1.15}"
+".mmo em{display:block;font-style:normal;font-size:12.5px;color:#b8b8bc;margin-top:2px}"
+".mmi{display:flex;align-items:center;gap:9px;margin-top:10px;font-size:13.5px;color:#d0d0d4}"
+".mmi svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"
+".mmh{display:flex;align-items:center;justify-content:space-between;margin:18px 0 8px;padding-top:16px;border-top:1px solid rgba(255,255,255,.14);font-size:16.5px;font-weight:700}"
+".mmh span{font-size:12.5px;font-weight:500;color:#b8b8bc}"
+".mmf{width:100%;box-sizing:border-box;margin-top:8px;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(0,0,0,.35);color:#f5f5f5;font:inherit;font-size:16px;outline:0;resize:none}"
+".mmf:focus{border-color:rgba(255,255,255,.6)}"
+".mmf::placeholder{color:#8a8a90}"
+".mmf[readonly]{opacity:.65}"
+".mms{margin-top:10px;font-size:13.5px;line-height:1.4;color:#ff8d8d;min-height:1em}"
+".mms.ok{color:#7ee2b8}"
+".mmb{margin-top:12px;padding:11px 14px;border-radius:14px;background:rgba(255,141,141,.1);border:1px solid rgba(255,141,141,.4);font-size:13.5px;color:#ffb3b3;line-height:1.4}"
+".mmr{display:flex;margin-top:12px;padding-top:14px;border-top:1px solid rgba(255,255,255,.14)}"
+".mmr div{flex:1;min-width:0}"
+".mmr div+div{padding-left:10px;border-left:1px solid rgba(255,255,255,.14)}"
+".mmr small{display:block;font-size:11.5px;color:#a8a8ae}"
+".mmr b{font-size:15px;white-space:nowrap}"
+".mmx{position:absolute;inset:0;z-index:9;display:none;flex-direction:column;background:#050505}"
+".mmx.on{display:flex;animation:prIn .3s}"
+".mmxh{flex:none;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;border-bottom:1px solid rgba(255,255,255,.16);font-size:17px;font-weight:700}"
+".mmxh button{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:22px;cursor:pointer;padding:0}"
+".mmxb{flex:1;min-height:0;overflow-y:auto;padding:14px 16px 24px;-webkit-overflow-scrolling:touch}"
+".mmxb h4{margin:0 0 8px;font-size:15px}"
+".mml{font-size:14px;line-height:1.55;color:#d8d8dc;max-height:48vh;overflow-y:auto;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)}"
+".mml p{margin:0 0 10px}"
+".mmk{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:14px;line-height:1.4;color:#d8d8dc}"
+".mmk input{width:22px;height:22px;flex:none;margin-top:1px;accent-color:#fff}"
+".mmk.dis{opacity:.45}"
+".mmq{display:block;margin-top:12px;font-size:13px;color:#b8b8bc}"
+".mmbt{display:flex;align-items:center;justify-content:center;width:100%;margin-top:16px;padding:13px;border:0;border-radius:14px;background:linear-gradient(135deg,#f5f5f7,#c4c4ca);color:#111;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer;text-decoration:none;box-sizing:border-box}"
+".mmbt:disabled{opacity:.4}"
+".mmbt.ghost{background:transparent;color:#f5f5f7;border:1px solid rgba(255,255,255,.35)}";
document.head.appendChild(st);

var LEGAL=[
"Informasi hukum Member Pengembangan Anderla AI. Baca sampai habis sebelum mendaftar.",
"1. Tujuan. Member Pengembangan membantu Anderla AI memiliki kumpulan pertanyaan dan jawaban yang bermanfaat. Kamu mengirim pertanyaan, jawaban, dan (opsional) sumbernya.",
"2. Syarat. Kamu berusia minimal 17 tahun, memakai akun Anderla AI milikmu sendiri, dan datamu (nama, nomor telepon, rekening atau DANA) benar. Satu orang hanya boleh punya satu akun member.",
"3. Data yang boleh dikirim. Hanya jawaban yang benar, jelas, dan kamu tulis sendiri dengan kata-katamu. Dilarang mengirim teks acak atau asal-asalan, hoaks, konten dewasa, ujaran kebencian, data pribadi orang lain, atau tulisan yang disalin dari karya orang lain tanpa izin. Sumber boleh dicantumkan.",
"4. Hak atas data. Dengan mengirim data, kamu memberi Anderla AI hak non-eksklusif, bebas royalti, dan tanpa batas waktu untuk menyimpan, mengolah, dan memakai data itu untuk menjawab pengguna lain. Kamu menyatakan bahwa kamu berhak mengirimkannya.",
"5. Tinjauan dan imbalan. Setiap kiriman masuk status Tertunda dan ditinjau lebih dulu. Imbalan Rp10 per kiriman hanya dihitung setelah disetujui dan masuk Saldo Terverifikasi (10 kiriman = Rp100). Kiriman yang ditolak tidak mendapat imbalan. Imbalan tidak dijamin dan jumlah kiriman yang disetujui bergantung pada kualitas data.",
"6. Penarikan. Saldo bisa diajukan untuk ditarik saat Saldo Terverifikasi mencapai Rp50.000. Pembayaran dilakukan manual ke rekening atau DANA yang kamu daftarkan, dan prosesnya bisa memakan waktu. Kamu bertanggung jawab atas kebenaran nomor tujuan dan atas kewajiban pajakmu sendiri.",
"7. Batas dan pengamanan. Maksimal 50 kiriman per hari. Pertanyaan yang sama dengan yang sudah ada akan ditolak. Jika sistem mendeteksi teks acak sebanyak 3 kali, akunmu ditangguhkan 24 jam. Penyalahgunaan berulang, penipuan, atau banyak akun dapat berakhir dengan pemblokiran akun member dan saldo yang belum dibayar dibatalkan.",
"8. Data pribadi. Nama, nomor telepon, dan rekening atau DANA hanya dipakai untuk verifikasi dan pembayaran, serta tidak dijual kepada pihak lain. Rinciannya ada di Kebijakan Privasi.",
"9. Perubahan. Anderla AI dapat mengubah aturan ini, menghentikan program, atau menolak pendaftaran. Perubahan penting akan diumumkan di grup member atau di web.",
"Dengan mencentang persetujuan di bawah, kamu menyatakan sudah membaca, memahami, dan menyetujui seluruh isi di atas."
];

function g(i){return document.getElementById(i)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function fmt(n){var s=String(Math.max(0,Math.floor(n||0))),o="";for(var i=0;i<s.length;i++){if(i>0&&(s.length-i)%3===0)o+=".";o+=s.charAt(i)}return "Rp "+o}
function dt(iso){var d=new Date(iso);if(isNaN(d))return "";return d.toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
var ICON={
coin:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'};
function ic(k){return '<svg viewBox="0 0 24 24">'+ICON[k]+'</svg>'}

var box=null,state=null,busy=false;
function host(){return g("prMem")}

async function load(){
var h=host();if(!h)return;
var r;
try{r=await sb.rpc("member_me")}catch(e){return}
if(!r||r.error||!r.data||r.data.ok!==true)return;
state=r.data;render()}

function render(){
var h=host();if(!h||!state)return;
h.innerHTML="";
if(!state.joined){
h.appendChild(el("p","mmp","Kirim pertanyaan dan jawaban yang bermanfaat. Setelah ditinjau dan disetujui, kamu mendapat imbalan. Daftar dulu sebagai member."));
var b=el("button","prbt","Daftar sebagai Member");b.type="button";b.onclick=openReg;h.appendChild(b);
return}
var s=state;
var o=el("div","mmo",ic("coin")+'<div><small>Total Penghasilan (terverifikasi)</small><b>'+fmt(s.verified)+'</b><em>Tertunda: '+fmt(s.pending)+' (menunggu tinjauan)</em></div>');
h.appendChild(o);
h.appendChild(el("div","mmi",ic("info")+"<span>10 Input = Rp100 | 100 Input = Rp1.000</span>"));
h.appendChild(el("div","mmi",ic("warn")+"<span>Batas Minimal Penarikan: Rp 15.000</span>"));
var wb=el("button","prbt ghost","Tarik saldo");wb.type="button";
if(s.withdraw_pending){wb.textContent="Penarikan sedang diproses";wb.disabled=true}
else if(s.verified<s.min_withdraw){wb.textContent="Tarik saldo (min. Rp 15.000)";wb.disabled=true}
wb.onclick=withdraw;h.appendChild(wb);
if(s.banned)h.appendChild(el("div","mmb","Akun member ini diblokir. Hubungi admin lewat grup member."));
else if(s.suspended_until)h.appendChild(el("div","mmb","Akunmu ditangguhkan sampai "+dt(s.suspended_until)+" karena input tidak wajar."));
var hd=el("div","mmh","<div>Input Data Baru</div><span>Hari ini: "+s.today+"/"+s.daily_limit+"</span>");h.appendChild(hd);
var q=el("input","mmf");q.id="mmQ";q.placeholder="Pertanyaan (min. 15 karakter)";q.maxLength=300;q.autocomplete="off";
var a=el("textarea","mmf");a.id="mmA";a.rows=4;a.placeholder="Jawaban (min. 30 karakter)";a.maxLength=2000;
var sr=el("input","mmf");sr.id="mmS2";sr.placeholder="Sumber (opsional)";sr.maxLength=300;sr.autocomplete="off";
h.appendChild(q);h.appendChild(a);h.appendChild(sr);
var sb2=el("button","prbt","Kirim Data");sb2.type="button";sb2.id="mmSend";
if(s.banned||s.suspended_until)sb2.disabled=true;
sb2.onclick=submit;h.appendChild(sb2);
h.appendChild(el("div","mms")).id="mmMsg";
var rg=el("div","mmr",'<div><small>Total Input</small><b>'+s.total_inputs+' data</b></div><div><small>Disetujui</small><b>'+s.approved_count+' data</b></div><div><small>Ditarik</small><b>'+fmt(s.withdrawn)+'</b></div>');
h.appendChild(rg);
var wa=el("a","mmbt ghost","Gabung grup member (WhatsApp)");wa.href=WA;wa.target="_blank";wa.rel="noopener";h.appendChild(wa)}

function msg(t,ok){var m=g("mmMsg");if(!m)return;m.textContent=t||"";m.className="mms"+(ok?" ok":"")}

async function submit(){
if(busy)return;
var q=g("mmQ").value,a=g("mmA").value,s=g("mmS2").value;
var b=g("mmSend");busy=true;b.disabled=true;msg("Mengirim...");
try{
var r=await sb.rpc("member_submit",{p_q:q,p_a:a,p_src:s});
if(r.error){msg("Gagal terhubung. Coba lagi.");return}
var d=r.data||{};
if(d.ok){g("mmQ").value="";g("mmA").value="";g("mmS2").value="";msg("Terkirim. Menunggu tinjauan, imbalan masuk setelah disetujui.",true);await load();msg("Terkirim. Menunggu tinjauan, imbalan masuk setelah disetujui.",true);return}
var em=d.msg||"Gagal mengirim";msg(em);
if(d.code==="suspended"||d.code==="gibberish"||d.code==="daily_limit"){await load();if(g("mmQ")){g("mmQ").value=q;g("mmA").value=a;g("mmS2").value=s}msg(em)}
}catch(e){msg("Gagal terhubung. Coba lagi.")}
finally{busy=false;var b2=g("mmSend");if(b2&&!(state&&(state.banned||state.suspended_until)))b2.disabled=false}}

async function withdraw(){
if(busy)return;busy=true;
try{
var r=await sb.rpc("member_withdraw");var d=(r&&r.data)||{};
if(d.ok){toast("Penarikan "+fmt(d.amount)+" diajukan. Admin akan memproses.")}
else toast(d.msg||"Gagal mengajukan penarikan");
await load()}catch(e){toast("Gagal terhubung")}
finally{busy=false}}

// ===== pendaftaran =====
function openReg(){
if(box)box.remove();
box=el("div","mmx");
var root=g("prf");
box.innerHTML='<div class="mmxh"><button type="button" id="mmBack" aria-label="Tutup">&#8592;</button><span id="mmT">Informasi Hukum</span></div><div class="mmxb" id="mmBody"></div>';
root.appendChild(box);box.classList.add("on");
g("mmBack").onclick=closeReg;
stepLegal()}
function closeReg(){if(box){box.remove();box=null}}

function stepLegal(){
g("mmT").textContent="Informasi Hukum";
var b=g("mmBody");b.innerHTML="";
b.appendChild(el("h4",null,"Baca sampai habis"));
var l=el("div","mml");LEGAL.forEach(function(t){l.appendChild(el("p",null,"")).textContent=t});b.appendChild(l);
var k=el("label","mmk dis",'<input type="checkbox" id="mmAg" disabled><span>Saya sudah membaca dan menyetujui informasi hukum di atas.</span>');b.appendChild(k);
var nx=el("button","mmbt","Lanjut");nx.type="button";nx.disabled=true;b.appendChild(nx);
function chk(){if(l.scrollTop+l.clientHeight>=l.scrollHeight-8||l.scrollHeight<=l.clientHeight+2){g("mmAg").disabled=false;k.classList.remove("dis")}}
l.addEventListener("scroll",chk);setTimeout(chk,150);
g("mmAg").onchange=function(){nx.disabled=!this.checked};
nx.onclick=stepForm}

function stepForm(){
g("mmT").textContent="Data Member";
var b=g("mmBody");b.innerHTML="";
var email=(g("prE")&&g("prE").textContent)||"";
function f(id,label,ph,val,ro,type){var w=el("div");w.appendChild(el("label","mmq",label));var i=el("input","mmf");i.id=id;i.placeholder=ph||"";i.autocomplete="off";if(val)i.value=val;if(ro)i.readOnly=true;if(type)i.type=type;w.appendChild(i);b.appendChild(w);return i}
b.appendChild(el("h4",null,"Informasi pribadi"));
f("fN","Nama lengkap","Nama sesuai rekening atau DANA",(g("prN")&&g("prN").textContent)||"");
f("fE","Email","",email,true);
f("fJ","Pekerjaan (opsional)","Misalnya pelajar, karyawan");
f("fA","Alamat (opsional)","Alamat singkat");
f("fC","Kota (opsional)","Kota tempat tinggal");
f("fP","Nomor telepon","08xxxxxxxxxx","",false,"tel");
b.appendChild(el("label","mmq","Penarikan ke"));
var sel=el("select","mmf",'<option value="DANA">DANA</option><option value="BANK">Rekening bank</option>');sel.id="fM";b.appendChild(sel);
var bw=el("div");bw.style.display="none";bw.appendChild(el("label","mmq","Nama bank"));var bk=el("input","mmf");bk.id="fB";bk.placeholder="BCA, BRI, Mandiri, dll";bw.appendChild(bk);b.appendChild(bw);
sel.onchange=function(){bw.style.display=sel.value==="BANK"?"block":"none"};
var an=f("fR","Nomor DANA atau rekening","Hanya angka","",false,"tel");
b.appendChild(el("p","mmp","Akunmu memakai login yang sudah ada, jadi tidak perlu membuat username dan password baru."));
var ms=el("div","mms");ms.id="fMsg";b.appendChild(ms);
var go=el("button","mmbt","Daftar");go.type="button";b.appendChild(go);
go.onclick=async function(){
if(busy)return;busy=true;go.disabled=true;ms.className="mms";ms.textContent="Mendaftarkan...";
try{
var r=await sb.rpc("member_join",{p_name:g("fN").value,p_phone:g("fP").value,p_method:sel.value,p_bank:bk.value,p_account:an.value,p_job:g("fJ").value,p_city:g("fC").value,p_address:g("fA").value,p_agree:true});
var d=(r&&r.data)||{};
if(r.error||!d.ok){ms.textContent=d.msg||"Gagal mendaftar. Coba lagi.";return}
await load();stepDone()}
catch(e){ms.textContent="Gagal terhubung. Coba lagi."}
finally{busy=false;go.disabled=false}}}

function stepDone(){
g("mmT").textContent="Pendaftaran Berhasil";
var b=g("mmBody");b.innerHTML="";
b.appendChild(el("h4",null,"Selamat, kamu sudah jadi Member Pengembangan!"));
b.appendChild(el("p","mmp","Langkah terakhir: gabung grup member WhatsApp untuk pengumuman dan bantuan."));
var wa=el("a","mmbt","Gabung grup member (WhatsApp)");wa.href=WA;wa.target="_blank";wa.rel="noopener";b.appendChild(wa);
var ok=el("button","mmbt ghost","Mulai kirim data");ok.type="button";ok.onclick=closeReg;b.appendChild(ok)}

document.addEventListener("prf:open",function(){load()});
document.addEventListener("click",function(e){
var b=e.target&&e.target.closest?e.target.closest('.prnav [data-n="reg"]'):null;
if(b&&state&&!state.joined)setTimeout(openReg,400)});
})();

</script>`);
