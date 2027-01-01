// TIDAK DIPAKAI (arsip): Skrip pesan versi lama
globalThis.__m83 =
  (globalThis.__m83 || "") +
  `(function(){
if(window.__ms83)return;window.__ms83=1;
var $=function(i){return document.getElementById(i)};
function cp(a){return String.fromCodePoint.apply(null,[].concat(a))}
var RX=[cp(0x1F44D),cp([0x2764,0xFE0F]),cp(0x1F602),cp(0x1F62E),cp(0x1F622),cp(0x1F64F)];
var S=function(p){return '<svg viewBox="0 0 24 24">'+p+'</svg>'};
var IC={
back:S('<path d="M15 5l-7 7 7 7"/>'),
user:S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
more:S('<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>'),
send:S('<path d="M5 12l14-7-5 15-3-6z"/><path d="M11 14l8-9"/>'),
chat:S('<path d="M4 5h16v11H9l-5 4z"/>'),
reply:S('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6"/>'),
copy:S('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
edit:S('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
trash:S('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
x:S('<path d="M6 6l12 12M18 6L6 18"/>')};
var TICK1='<svg viewBox="0 0 18 12"><path d="M2 6.5l3.5 3.5L12 2"/></svg>';
var TICK2='<svg viewBox="0 0 18 12"><path d="M1 6.5l3.5 3.5L11 2M7 9.5l1 1L16 2"/></svg>';
var VF='<svg class="vf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#0a0c12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var ME=null,INB=[],DIR=[],DOFF=0,DQ="",cur=null,TH=[],sig="",reply=null,editing=0,busy=false,stack=[],pT=0,iT=0,bT=0,pend=[];
var root;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pad(n){return n<10?"0"+n:""+n}
function hm(iso){var d=new Date(iso);return pad(d.getHours())+":"+pad(d.getMinutes())}
function dayLbl(iso){var d=new Date(iso),n=new Date(),a=new Date(d.getFullYear(),d.getMonth(),d.getDate()),b=new Date(n.getFullYear(),n.getMonth(),n.getDate()),df=Math.round((b-a)/86400000);if(df<=0)return"Hari ini";if(df===1)return"Kemarin";return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()}
function lstTime(iso){if(!iso)return"";var l=dayLbl(iso);return l==="Hari ini"?hm(iso):l}
function toast(m){var t=$("tt83");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on")},2600)}
async function rpc(n,a){var r=await sb.rpc(n,a||{});if(r.error)throw new Error(r.error.message||"Gagal, coba lagi.");return r.data}
function hue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}
function ava(p,cls){var a=el("div","av"+(cls?" "+cls:""));var im=p&&p.avatar;if(im&&im.indexOf("data:image/")===0){var i=document.createElement("img");i.src=im;i.alt="";a.appendChild(i)}else{var n=(p&&p.name)||"?";a.textContent=n.trim().charAt(0).toUpperCase()||"?";a.style.background="hsl("+hue(n)+",38%,36%)"}return a}
function aiAva(){var a=el("div","av ai");var im=document.createElement("img");var lg=$("ttlLogo");im.src=lg&&lg.src?lg.src:"";im.alt="";a.appendChild(im);return a}
function loggedIn(){try{return sb.auth.getSession().then(function(r){return !!(r&&r.data&&r.data.session)})}catch(e){return Promise.resolve(false)}}

/* ===== bangun halaman ===== */
function build(){
root=el("div");root.id="ms83";
root.innerHTML=
'<div class="vw on" id="v83l"><div class="hd"><button class="ib" id="b83x">'+IC.back+'</button><h2>Pesan</h2><button class="ib" id="b83p" aria-label="Profil saya">'+IC.user+'</button></div>'
+'<div class="sr"><input id="q83" placeholder="Cari nama atau username" autocomplete="off" maxlength="40"></div>'
+'<div class="sc" id="sc83"><div id="ai83"></div><div id="rq83"></div><div id="cv83"></div><div id="pd83"></div><div id="dr83"></div></div></div>'
+'<div class="vw" id="v83c"><div class="hd"><button class="ib" id="c83b">'+IC.back+'</button><div id="c83a"></div><div class="mid" style="min-width:0;flex:1"><b id="c83n" style="display:block;font-size:16.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></b><small id="c83u" style="color:#9aa0ae;font-size:12.5px"></small></div><button class="ib" id="c83m">'+IC.more+'</button></div>'
+'<div class="th" id="th83"></div><div class="rp" id="rp83"><div><b id="rpn83"></b><span id="rpt83"></span></div><button class="ib" id="rpx83">'+IC.x+'</button></div>'
+'<div class="cm"><textarea id="ta83" rows="1" maxlength="2000" placeholder="Ketik pesan"></textarea><button class="snd" id="sn83" aria-label="Kirim">'+IC.send+'</button></div></div>'
+'<div class="vw" id="v83p"><div class="hd"><button class="ib" id="p83b">'+IC.back+'</button><h2>Profil saya</h2></div><div class="sc"><div class="pbody" id="pb83"></div></div></div>'
+'<div class="mm" id="mm83"></div><div class="sheet" id="sh83"><div id="shc83"></div></div><div class="tt" id="tt83"></div>';
document.body.appendChild(root);
$("b83x").onclick=function(){shut(false)};
$("b83p").onclick=function(){go("p")};
$("p83b").onclick=function(){hb()};
$("c83b").onclick=function(){hb()};
$("c83m").onclick=chatMenu;
$("q83").addEventListener("input",function(){clearTimeout(this._h);this._h=setTimeout(function(){DQ=$("q83").value.trim();drawInbox();loadDir(true)},320)});
$("sh83").addEventListener("click",function(e){if(e.target===this)closeSheet()});
$("sn83").onclick=sendMsg;
$("rpx83").onclick=function(){reply=null;editing=0;$("ta83").value="";rpBar()};
var ta=$("ta83");
ta.addEventListener("input",function(){ta.style.height="auto";ta.style.height=Math.min(110,ta.scrollHeight)+"px"});
}
/* ===== navigasi ===== */
function hb(){try{history.back()}catch(e){}}
function show(v){["l","c","p"].forEach(function(k){$("v83"+k).classList.toggle("on",k===v)})}
function go(v){stack.push(v);try{history.pushState({ms83:1},"")}catch(e){}show(v);if(v==="p")drawProfile();if(v!=="c"){clearInterval(pT);pT=0;cur=null}}
function shut(fromPop){
var n=stack.length;stack=[];clearInterval(pT);clearInterval(iT);pT=iT=0;cur=null;
if(root)root.classList.remove("on");
if(!fromPop&&n){try{history.go(-n)}catch(e){}}}
window.addEventListener("popstate",function(){
if(!root||!root.classList.contains("on"))return;
closeMenu();closeSheet();
stack.pop();
if(!stack.length){shut(true);return}
var v=stack[stack.length-1];show(v);
if(v==="l"){clearInterval(pT);pT=0;cur=null;loadInbox();loadDir(true);startInbox()}});
async function open83(){
try{closeDrawer()}catch(e){}
if(!root)build();
if(!(await loggedIn())){toast("Silakan login dulu.");root.classList.add("on");setTimeout(function(){root.classList.remove("on")},1500);return}
stack=["l"];try{history.pushState({ms83:1},"")}catch(e){}
root.classList.add("on");show("l");$("q83").value="";DQ="";
drawAi();
try{ME=await rpc("chat_me")}catch(e){toast(e.message)}
await loadInbox();loadDir(true);startInbox()}
window.openPesan=open83;
function startInbox(){clearInterval(iT);iT=setInterval(function(){if(root.classList.contains("on")&&stack[stack.length-1]==="l"&&!document.hidden)loadInbox()},10000)}
/* ===== daftar ===== */
function drawAi(){
var h=$("ai83");h.innerHTML="";
var r=el("div","row ai");r.appendChild(aiAva());
var m=el("div","mid");m.innerHTML='<b><span>Anderla AI</span>'+VF+'</b><small>Asisten AI resmi - ketuk untuk mulai</small>';
r.appendChild(m);
r.onclick=function(){var n=stack.length;stack=[];if(root)root.classList.remove("on");clearInterval(iT);clearInterval(pT);if(n){try{history.go(-n)}catch(e){}}setTimeout(function(){try{openChat()}catch(e){}},80)};
h.appendChild(r)}
async function loadInbox(){try{INB=await rpc("chat_inbox")}catch(e){return}drawInbox();setBadge(INB)}
function match(p){if(!DQ)return true;var q=DQ.toLowerCase();return (p.name||"").toLowerCase().indexOf(q)>=0||(p.username||"").toLowerCase().indexOf(q)>=0}
function drawInbox(){
var rq=$("rq83"),cv=$("cv83"),pd=$("pd83");rq.innerHTML=cv.innerHTML=pd.innerHTML="";
var a=INB.filter(function(x){return x.rel==="masuk"&&match(x)}),b=INB.filter(function(x){return x.rel==="teman"&&match(x)}),c=INB.filter(function(x){return x.rel==="kirim"&&match(x)});
if(a.length){rq.appendChild(el("div","sec","Permintaan chat ("+a.length+")"));a.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent=p.intro?'"'+p.intro+'"':"@"+p.username;r.appendChild(m);
`;
