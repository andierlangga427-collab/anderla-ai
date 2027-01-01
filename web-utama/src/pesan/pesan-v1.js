// Fitur pesan antar pengguna
ADDON.push(`<style>
#ms83{position:fixed;left:0;right:0;top:0;height:var(--vh,100%);z-index:35;display:none;background:radial-gradient(ellipse at 10% 0%,#25262c 0%,rgba(37,38,44,0) 55%),#06070c;color:#f4f5f8;font-family:inherit}
#ms83.on{display:block;animation:ms83in .28s cubic-bezier(.2,.9,.25,1)}
@keyframes ms83in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
#ms83 *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
#ms83 .vw{position:absolute;inset:0;display:none;flex-direction:column}
#ms83 .vw.on{display:flex}
#ms83 .hd{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;border-bottom:1px solid rgba(255,255,255,.1);background:rgba(8,9,15,.7);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);flex:none}
#ms83 .hd h2{margin:0;font-size:19px;font-weight:700;flex:1;min-width:0}
#ms83 .ib{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;display:flex;align-items:center;justify-content:center;flex:none;padding:0;cursor:pointer}
#ms83 .ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ms83 .sr{padding:10px 12px 4px;flex:none}
#ms83 .sr input{width:100%;padding:12px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#fff;font-size:15px;outline:0}
#ms83 .sc{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 8px 24px}
#ms83 .sc::-webkit-scrollbar{width:0}
#ms83 .sec{font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:#9aa0ae;padding:14px 10px 6px}
#ms83 .row{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:18px;cursor:pointer}
#ms83 .row:active{background:rgba(255,255,255,.08)}
#ms83 .row.ai{background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.2);margin:4px 0 2px}
#ms83 .av{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;color:#fff;overflow:hidden;background:#3b3f4d}
#ms83 .av img{width:100%;height:100%;object-fit:cover}
#ms83 .av.ai{background:#0b0c12;border:1.5px solid rgba(255,255,255,.7)}
#ms83 .av.ai img{width:70%;height:70%;object-fit:contain}
#ms83 .mid{flex:1;min-width:0}
#ms83 .mid b{display:flex;align-items:center;gap:6px;font-size:15.5px;overflow:hidden;white-space:nowrap}
#ms83 .mid b span{overflow:hidden;text-overflow:ellipsis}
#ms83 .mid small{display:block;color:#9aa0ae;font-size:13.5px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ms83 .vf{width:17px;height:17px;flex:none}
#ms83 .meta{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none;font-size:12px;color:#9aa0ae}
#ms83 .bdg{min-width:21px;height:21px;padding:0 6px;border-radius:99px;background:#fff;color:#0a0c12;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center}
#ms83 .chip{padding:6px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.25);font-size:12.5px;color:#e8e9ee;flex:none;background:none}
#ms83 .chip.ok{background:#fff;color:#0a0c12;border-color:#fff;font-weight:600}
#ms83 .acts{display:flex;gap:6px;flex:none}
#ms83 .intro{font-size:13px;color:#c9ccd6;margin-top:3px;font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ms83 .empty{padding:16px 12px;color:#9aa0ae;font-size:14px;text-align:center}
#ms83 .more{display:block;margin:8px auto;padding:10px 18px;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:none;color:#fff;font-size:14px}
#ms83 .th{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 8px;display:flex;flex-direction:column}
#ms83 .th::-webkit-scrollbar{width:0}
#ms83 .day{align-self:center;margin:10px 0;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.1);font-size:12px;color:#c4c7d2}
#ms83 .mw{display:flex;flex-direction:column;max-width:82%;margin:3px 0}
#ms83 .mw.me{align-self:flex-end;align-items:flex-end}
#ms83 .mw.th2{align-self:flex-start;align-items:flex-start}
#ms83 .bb{position:relative;padding:12px 19px 10px;border-radius:28px;font-size:16px;line-height:1.38;word-break:break-word;white-space:pre-wrap;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
#ms83 .me .bb{background:linear-gradient(180deg,rgba(255,255,255,.36),rgba(255,255,255,.17));border:1px solid rgba(255,255,255,.4);border-bottom-right-radius:9px;box-shadow:inset 0 3px 5px rgba(255,255,255,.4),inset 0 -5px 9px rgba(0,0,0,.22),0 6px 16px rgba(0,0,0,.4)}
#ms83 .th2 .bb{background:linear-gradient(180deg,rgba(60,64,80,.85),rgba(24,26,38,.9));border:1px solid rgba(255,255,255,.16);border-bottom-left-radius:9px;box-shadow:inset 0 3px 5px rgba(255,255,255,.12),inset 0 -5px 9px rgba(0,0,0,.35),0 6px 16px rgba(0,0,0,.4)}
#ms83 .bb.del{font-style:italic;color:#aeb2bf;background:rgba(255,255,255,.05);box-shadow:none}
#ms83 .bb.pend{opacity:.65}
#ms83 .mt{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:3px;font-size:11.5px;color:rgba(255,255,255,.7)}
#ms83 .mt svg{width:17px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#ms83 .mt .rd{color:#7dd3fc}
#ms83 .rq{border-left:3px solid rgba(255,255,255,.7);background:rgba(0,0,0,.22);border-radius:10px;padding:5px 10px;margin:0 0 6px;font-size:13px;color:#e3e5ec;max-width:100%}
#ms83 .rq b{display:block;font-size:12px;opacity:.8}
#ms83 .rq span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ms83 .rxs{display:flex;gap:4px;margin-top:-8px;margin-bottom:2px;position:relative;z-index:1;padding:0 8px;flex-wrap:wrap}
#ms83 .rxc{display:flex;align-items:center;gap:3px;padding:2px 8px;border-radius:99px;background:#1b1d29;border:1px solid rgba(255,255,255,.25);font-size:14px;color:#fff}
#ms83 .rxc.me{border-color:#7dd3fc}
#ms83 .rxc i{font-style:normal;font-size:11.5px;color:#c9ccd6}
#ms83 .cm{display:flex;align-items:flex-end;gap:8px;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px);border-top:1px solid rgba(255,255,255,.1);background:rgba(8,9,15,.8);flex:none}
#ms83 .cm textarea{flex:1;min-width:0;max-height:110px;min-height:46px;resize:none;border-radius:26px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.09);color:#fff;padding:12px 18px;font-size:16px;line-height:1.3;outline:0;font-family:inherit}
#ms83 .cm .snd{width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;display:flex;align-items:center;justify-content:center;flex:none}
#ms83 .cm .snd svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
#ms83 .rp{display:none;align-items:center;gap:10px;padding:8px 14px;border-top:1px solid rgba(255,255,255,.1);background:rgba(8,9,15,.85);flex:none}
#ms83 .rp.on{display:flex}
#ms83 .rp div{flex:1;min-width:0;border-left:3px solid #fff;padding-left:10px;font-size:13px}
#ms83 .rp b{display:block;font-size:12px;color:#c9ccd6}
#ms83 .rp span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e3e5ec}
#ms83 .mm{position:absolute;inset:0;z-index:5;background:rgba(3,4,8,.62);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);display:none}
#ms83 .mm.on{display:block}
#ms83 .mcol{position:absolute;left:14px;right:14px;display:flex;flex-direction:column;gap:10px}
#ms83 .mcol.me{align-items:flex-end}
#ms83 .mcol.th2{align-items:flex-start}
#ms83 .rbar{display:flex;gap:2px;padding:6px 8px;border-radius:99px;background:#20222e;border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(0,0,0,.5)}
#ms83 .rbar button{width:42px;height:42px;border-radius:50%;border:0;background:none;font-size:25px;padding:0;color:#fff}
#ms83 .rbar button.on{background:rgba(125,211,252,.28)}
#ms83 .mcol .mw{max-width:100%;margin:0}
#ms83 .amen{min-width:230px;border-radius:20px;background:#20222e;border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 26px rgba(0,0,0,.5);overflow:hidden}
#ms83 .amen button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:14px 18px;border:0;border-bottom:1px solid rgba(255,255,255,.08);background:none;color:#fff;font-size:16px;text-align:left}
#ms83 .amen button:last-child{border-bottom:0}
#ms83 .amen button.red{color:#ff7b7b}
#ms83 .amen svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ms83 .sheet{position:absolute;inset:0;z-index:6;background:rgba(3,4,8,.6);display:none;align-items:flex-end}
#ms83 .sheet.on{display:flex}
#ms83 .sheet>div{width:100%;max-height:88%;overflow-y:auto;padding:22px 18px calc(env(safe-area-inset-bottom) + 20px);border-radius:28px 28px 0 0;background:#14151d;border-top:1px solid rgba(255,255,255,.18);text-align:center}
#ms83 .sheet .av{width:92px;height:92px;font-size:36px;margin:0 auto 10px}
#ms83 .sheet h3{margin:0;font-size:20px}
#ms83 .sheet .un{color:#9aa0ae;font-size:14px;margin-top:2px}
#ms83 .sheet p{color:#d5d8e2;font-size:14.5px;margin:10px 0}
#ms83 .btn{display:block;width:100%;margin-top:10px;padding:14px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:none;color:#fff;font-size:15.5px;font-weight:600}
#ms83 .btn.pri{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:#fff}
#ms83 .btn.red{color:#ff7b7b}
#ms83 .fi{display:block;width:100%;margin-top:10px;padding:13px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font-size:15.5px;outline:0;font-family:inherit}
#ms83 .lb{display:block;text-align:left;margin:14px 4px 0;font-size:12.5px;color:#9aa0ae}
#ms83 .tg{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding:12px 4px;text-align:left;font-size:14.5px}
#ms83 .tg small{display:block;color:#9aa0ae;font-size:12.5px;margin-top:2px}
#ms83 .sw{width:52px;height:30px;border-radius:99px;background:rgba(255,255,255,.2);position:relative;flex:none;border:0;padding:0}
#ms83 .sw i{position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:.2s}
#ms83 .sw.on{background:#34d399}
#ms83 .sw.on i{left:25px}
#ms83 .pbody{padding:18px 16px 30px}
#ms83 .pbody .av{width:104px;height:104px;font-size:40px;margin:0 auto;position:relative;cursor:pointer}
#ms83 .pbody .cam{display:block;margin:8px auto 0;background:none;border:0;color:#cfd2dc;font-size:14px;text-decoration:underline}
#ms83 .tt{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);z-index:9;max-width:86%;padding:11px 18px;border-radius:99px;background:#fff;color:#0a0c12;font-size:14px;font-weight:600;display:none;text-align:center}
#ms83 .tt.on{display:block}
.ni .bg83{margin-left:auto;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#fff;color:#0a0c12;font-size:12px;font-weight:700;display:none;align-items:center;justify-content:center}
.ni .bg83.on{display:flex}
#menuBtn{position:relative}
#menuBtn .dot83{position:absolute;right:4px;top:4px;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #05060d;display:none}
#menuBtn .dot83.on{display:block}
#chat .top .ttl{cursor:pointer}
</style>
<script>
(function(){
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
var ac=el("div","acts");var ok=el("button","chip ok","Terima"),no=el("button","chip","Tolak");
ok.onclick=function(e){e.stopPropagation();respond(p,true)};no.onclick=function(e){e.stopPropagation();respond(p,false)};ac.appendChild(ok);ac.appendChild(no);r.appendChild(ac);r.onclick=function(){openSheet(p,"masuk")};rq.appendChild(r)})}
if(b.length){cv.appendChild(el("div","sec","Percakapan"));b.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;
var t=p.last_at?(p.last_deleted?"Pesan dihapus":(p.last_mine?"Kamu: ":"")+(p.last_body||"")):"Belum ada pesan - ketuk untuk menyapa";m.querySelector("small").textContent=t;r.appendChild(m);
var mt=el("div","meta");mt.appendChild(el("span","",lstTime(p.last_at)));if(p.unread>0)mt.appendChild(el("span","bdg",p.unread>99?"99+":""+p.unread));r.appendChild(mt);
r.onclick=function(){openThread(p)};cv.appendChild(r)})}
if(c.length){pd.appendChild(el("div","sec","Menunggu persetujuan"));c.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small>Permintaan terkirim</small>";m.querySelector("span").textContent=p.name;r.appendChild(m);r.onclick=function(){openSheet(p,"kirim")};pd.appendChild(r)})}}
async function loadDir(reset){
if(reset){DOFF=0;DIR=[]}
var d;try{d=await rpc("chat_directory",{p_q:DQ,p_lim:30,p_off:DOFF})}catch(e){toast(e.message);return}
DIR=DIR.concat(d);DOFF+=d.length;drawDir(d.length>=30)}
function drawDir(more){
var h=$("dr83");h.innerHTML="";h.appendChild(el("div","sec","Semua akun"));
if(!DIR.length){h.appendChild(el("div","empty",DQ?"Tidak ada akun yang cocok.":"Belum ada akun lain yang tampil."));return}
DIR.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent="@"+p.username+(p.bio?" - "+p.bio:"");r.appendChild(m);
var lb={teman:"Chat",kirim:"Menunggu",masuk:"Terima?",ditolak:"Ditolak",baru:"Tambah"}[p.rel];var c=el("span","chip"+(p.rel==="baru"||p.rel==="teman"?" ok":""),lb);r.appendChild(c);
r.onclick=function(){if(p.rel==="teman")openThread(p);else openSheet(p,p.rel)};h.appendChild(r)});
if(more){var b=el("button","more","Muat lebih banyak");b.onclick=function(){loadDir(false)};h.appendChild(b)}}
function setBadge(list){var n=0;list.forEach(function(x){n+=(x.unread||0)+(x.rel==="masuk"?1:0)});badge(n)}
function badge(n){var b=document.querySelector(".ni[data-k=pesan] .bg83");if(b){b.textContent=n>99?"99+":""+n;b.classList.toggle("on",n>0)}var d=document.querySelector("#menuBtn .dot83");if(d)d.classList.toggle("on",n>0)}
async function respond(p,ok){try{await rpc("chat_respond",{p_other:p.user_id,p_accept:ok});toast(ok?"Permintaan diterima.":"Permintaan ditolak.");closeSheet();await loadInbox();loadDir(true)}catch(e){toast(e.message)}}
/* ===== lembar profil orang lain ===== */
function closeSheet(){$("sh83").classList.remove("on")}
function openSheet(p,rel){
var c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
if(p.bio)c.appendChild(el("p","",p.bio));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b);return b}
if(rel==="teman"){btn("Buka chat","pri",function(){closeSheet();openThread(p)});btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak? Riwayat chat tidak akan tampil lagi."))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
else if(rel==="masuk"){if(p.intro)c.appendChild(el("p","",'"'+p.intro+'"'));btn("Terima","pri",function(){respond(p,true)});btn("Tolak","",function(){respond(p,false)})}
else if(rel==="kirim"){c.appendChild(el("p","","Menunggu persetujuan dari "+p.name+"."));btn("Batalkan permintaan","",async function(){try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
else if(rel==="ditolak"){c.appendChild(el("p","","Permintaan sebelumnya ditolak. Kamu bisa mencoba lagi setelah 7 hari."))}
else{var inp=el("input","fi");inp.placeholder="Pesan perkenalan (opsional)";inp.maxLength=200;c.appendChild(inp);
btn("Kirim permintaan chat","pri",async function(){try{var r=await rpc("chat_request",{p_other:p.user_id,p_intro:inp.value});toast(r==="teman"?"Kalian sudah terhubung.":"Permintaan terkirim.");closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
btn("Laporkan","red",function(){reportUser(p)});
btn("Blokir","red",function(){blockUser(p)});
btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
async function blockUser(p){if(!confirm("Blokir "+p.name+"? Kalian tidak akan saling melihat dan tidak bisa berkirim pesan."))return;try{await rpc("chat_block",{p_other:p.user_id});toast("Akun diblokir.");closeSheet();if(cur&&cur.user_id===p.user_id)hb();loadInbox();loadDir(true)}catch(e){toast(e.message)}}
async function reportUser(p,mid){var why=prompt("Alasan laporan (singkat):","");if(why===null)return;try{await rpc("chat_report",{p_other:p.user_id,p_reason:why,p_msg:mid||null});toast("Laporan terkirim ke admin.")}catch(e){toast(e.message)}}
/* ===== percakapan ===== */
async function openThread(p){
cur=p;TH=[];sig="";reply=null;editing=0;pend=[];
go("c");
var a=$("c83a");a.innerHTML="";a.appendChild(ava(p));
$("c83n").textContent=p.name;$("c83u").textContent="@"+p.username;
$("th83").innerHTML="";$("ta83").value="";$("ta83").style.height="auto";rpBar();
await loadTh(true);
clearInterval(pT);pT=setInterval(function(){if(cur&&!document.hidden&&stack[stack.length-1]==="c")loadTh(false)},3000)}
async function loadTh(first){
if(!cur)return;var who=cur.user_id,d;
try{d=await rpc("chat_thread",{p_other:who,p_lim:80})}catch(e){if(first)toast(e.message);return}
if(!cur||cur.user_id!==who)return;
TH=d;
var unread=d.some(function(m){return !m.mine&&!m.read&&!m.deleted});
var s=d.map(function(m){return m.id+":"+(m.edited_at||"")+":"+m.read+":"+m.deleted+":"+m.rx.map(function(r){return r.e+r.n+r.me}).join(",")}).join("|")+"#"+pend.length;
if(s!==sig){sig=s;drawTh(first)}
if(unread){try{await rpc("chat_read",{p_other:who});loadInbox()}catch(e){}}}
function bubble(m,inMenu){
var w=el("div","mw "+(m.mine?"me":"th2"));w.setAttribute("data-id",m.id);
var b=el("div","bb"+(m.deleted?" del":"")+(m.pending?" pend":""));
if(m.deleted){b.textContent="Pesan ini dihapus"}
else{
if(m.reply_to&&m.reply_body!=null){var q=el("div","rq");q.appendChild(el("b","",m.reply_mine?"Kamu":(cur?cur.name:"")));q.appendChild(el("span","",m.reply_body));b.appendChild(q)}
b.appendChild(el("span","",m.body))}
var mt=el("div","mt");
if(m.edited_at&&!m.deleted)mt.appendChild(el("span","","diedit"));
mt.appendChild(el("span","",hm(m.created_at)));
if(m.mine&&!m.deleted){var t=el("span",m.read?"rd":"");t.innerHTML=m.read?TICK2:TICK1;mt.appendChild(t)}
b.appendChild(mt);w.appendChild(b);
if(!inMenu&&m.rx&&m.rx.length&&!m.deleted){var rs=el("div","rxs");m.rx.forEach(function(r){var c=el("button","rxc"+(r.me?" me":""));c.appendChild(document.createTextNode(r.e));if(r.n>1)c.appendChild(el("i","",""+r.n));c.onclick=function(e){e.stopPropagation();react(m,r.e)};rs.appendChild(c)});w.appendChild(rs)}
return w}
function drawTh(first){
var h=$("th83");var near=first||(h.scrollHeight-h.scrollTop-h.clientHeight<140);
h.innerHTML="";var last="";
var all=TH.concat(pend.map(function(x){return x}));
all.forEach(function(m){var l=dayLbl(m.created_at);if(l!==last){h.appendChild(el("div","day",l));last=l}
var w=bubble(m,false);attachLP(w,m);h.appendChild(w)});
if(!all.length)h.appendChild(el("div","empty","Belum ada pesan. Sapa "+(cur?cur.name:"")+"!"));
if(near)h.scrollTop=h.scrollHeight}
/* ===== tekan lama ===== */
function attachLP(w,m){
if(m.pending)return;
var t=0,x=0,y=0,b=w.querySelector(".bb");
function clr(){clearTimeout(t);t=0}
b.addEventListener("pointerdown",function(e){x=e.clientX;y=e.clientY;clr();t=setTimeout(function(){t=0;openMenu(w,m)},430)});
b.addEventListener("pointermove",function(e){if(t&&(Math.abs(e.clientX-x)>9||Math.abs(e.clientY-y)>9))clr()});
["pointerup","pointercancel","pointerleave"].forEach(function(n){b.addEventListener(n,clr)});
b.addEventListener("contextmenu",function(e){e.preventDefault();clr();openMenu(w,m)})}
function closeMenu(){var mm=$("mm83");if(mm){mm.classList.remove("on");mm.innerHTML=""}}
function openMenu(w,m){
var mm=$("mm83");mm.innerHTML="";var r=w.getBoundingClientRect(),vh=root.clientHeight;
var col=el("div","mcol "+(m.mine?"me":"th2"));
if(!m.deleted){var bar=el("div","rbar");RX.forEach(function(e){var mine=(m.rx||[]).filter(function(x){return x.e===e&&x.me}).length;var b=el("button",mine?"on":"",e);b.onclick=function(){closeMenu();react(m,e)};bar.appendChild(b)});col.appendChild(bar)}
var cl=bubble(m,true);cl.style.width=Math.min(r.width,root.clientWidth-28)+"px";col.appendChild(cl);
var am=el("div","amen");
function it(lb,ic,fn,cls){var b=el("button",cls||"");b.innerHTML="<span>"+lb+"</span>"+ic;b.onclick=function(){closeMenu();fn()};am.appendChild(b)}
if(!m.deleted){
it("Balas",IC.reply,function(){editing=0;reply=m;rpBar();$("ta83").focus()});
it("Salin",IC.copy,function(){copyTxt(m.body)});
if(m.mine&&Date.now()-new Date(m.created_at).getTime()<15*60000)it("Edit",IC.edit,function(){reply=null;editing=m.id;$("ta83").value=m.body;rpBar();$("ta83").focus();$("ta83").dispatchEvent(new Event("input"))});
if(m.mine)it("Hapus",IC.trash,async function(){if(!confirm("Hapus pesan ini untuk semua orang?"))return;try{await rpc("chat_delete",{p_id:m.id});loadTh(false)}catch(e){toast(e.message)}},"red");
else it("Laporkan",IC.x,function(){reportUser(cur,m.id)},"red")}
col.appendChild(am);mm.appendChild(col);mm.classList.add("on");
var h=col.getBoundingClientRect().height;var top=r.top-(m.deleted?0:56);top=Math.max(10,Math.min(top,vh-h-14));col.style.top=top+"px";
mm.onclick=function(e){if(e.target===mm)closeMenu()};
try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function copyTxt(t){try{navigator.clipboard.writeText(t).then(function(){toast("Disalin.")},function(){toast("Gagal menyalin.")})}catch(e){toast("Gagal menyalin.")}}
async function react(m,e){try{await rpc("chat_react",{p_id:m.id,p_emoji:e});loadTh(false)}catch(x){toast(x.message)}}
function rpBar(){
var b=$("rp83");
if(editing){b.classList.add("on");$("rpn83").textContent="Mengedit pesan";$("rpt83").textContent="Ubah teks lalu kirim"}
else if(reply){b.classList.add("on");$("rpn83").textContent="Membalas "+(reply.mine?"dirimu":cur.name);$("rpt83").textContent=reply.body}
else b.classList.remove("on")}
async function sendMsg(){
if(busy||!cur)return;var ta=$("ta83"),t=ta.value.trim();if(!t)return;busy=true;
var who=cur.user_id,rid=reply?reply.id:null,ed=editing;
try{
if(ed){await rpc("chat_edit",{p_id:ed,p_body:t})}
else{pend.push({id:"p"+Date.now(),mine:true,body:t,created_at:new Date().toISOString(),pending:true,rx:[],read:false,deleted:false});drawTh(true);await rpc("chat_send",{p_to:who,p_body:t,p_reply:rid})}
ta.value="";ta.style.height="auto";reply=null;editing=0;rpBar();pend=[];sig="";await loadTh(true)}
catch(e){pend=[];sig="";drawTh(false);toast(e.message)}
busy=false}
function chatMenu(){
if(!cur)return;var p=cur;
var c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b)}
btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak?"))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();hb();loadInbox()}catch(e){toast(e.message)}});
btn("Laporkan","red",function(){reportUser(p)});btn("Blokir","red",function(){blockUser(p)});btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
/* ===== profil saya ===== */
function resizeImg(file,cb){
var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){
var c=document.createElement("canvas");c.width=c.height=96;var x=c.getContext("2d");var s=Math.min(im.width,im.height);
x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);
var q=.8,d=c.toDataURL("image/webp",q);
if(d.indexOf("data:image/webp")!==0){d=c.toDataURL("image/jpeg",q);while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/jpeg",q)}}
else{while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/webp",q)}}
cb(d.length>12000?null:d)};im.onerror=function(){cb(null)};im.src=fr.result};fr.readAsDataURL(file)}
async function drawProfile(){
var h=$("pb83");h.innerHTML="";
try{ME=await rpc("chat_me")}catch(e){toast(e.message);return}
var av=ava(ME),pic=ME.avatar||"",vis=!!ME.visible;
var file=document.createElement("input");file.type="file";file.accept="image/*";file.style.display="none";
function pick(){file.click()}
av.onclick=pick;h.appendChild(av);
var cam=el("button","cam","Ganti foto");cam.onclick=pick;h.appendChild(cam);
file.onchange=function(){var f=file.files&&file.files[0];if(!f)return;resizeImg(f,function(d){if(!d){toast("Foto tidak bisa dipakai, coba foto lain.");return}pic=d;var n=ava({name:nm.value,avatar:pic});av.innerHTML=n.innerHTML;av.style.background=n.style.background})};
h.appendChild(file);
h.appendChild(el("label","lb","Nama (bebas diubah)"));var nm=el("input","fi");nm.value=ME.name;nm.maxLength=30;h.appendChild(nm);
h.appendChild(el("label","lb","Username (huruf kecil, angka, _)"));var un=el("input","fi");un.value=ME.username;un.maxLength=20;un.autocapitalize="none";h.appendChild(un);
h.appendChild(el("label","lb","Bio singkat"));var bio=el("input","fi");bio.value=ME.bio||"";bio.maxLength=80;h.appendChild(bio);
var tg=el("div","tg");tg.innerHTML="<div>Tampil di daftar akun<small>Jika dimatikan, orang lain tidak bisa menemukanmu. Email tidak pernah ditampilkan.</small></div>";
var sw=el("button","sw"+(vis?" on":""));sw.innerHTML="<i></i>";sw.onclick=function(){vis=!vis;sw.classList.toggle("on",vis)};tg.appendChild(sw);h.appendChild(tg);
var sv=el("button","btn pri","Simpan");sv.onclick=async function(){try{ME=await rpc("chat_save_profile",{p_name:nm.value,p_username:un.value,p_bio:bio.value,p_avatar:pic,p_visible:vis});toast("Profil disimpan.")}catch(e){toast(e.message)}};h.appendChild(sv);
var bl=el("div");h.appendChild(bl);
try{var L=await rpc("chat_blocked_list");if(L.length){bl.appendChild(el("div","sec","Akun diblokir"));L.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b>";m.querySelector("span").textContent=p.name;r.appendChild(m);var b=el("button","chip","Buka blokir");b.onclick=async function(){try{await rpc("chat_unblock",{p_other:p.user_id});r.remove();toast("Blokir dibuka.")}catch(e){toast(e.message)}};r.appendChild(b);bl.appendChild(r)})}}catch(e){}}
/* ===== pintu masuk ===== */
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target:null;if(!t)return;
var ni=t.closest(".ni[data-k=pesan]");
if(ni||t.closest("#chat .top .ttl")){e.stopImmediatePropagation();e.preventDefault();open83()}},true);
function addItem(){
var n=document.querySelector(".nav");if(!n||n.querySelector(".ni[data-k=pesan]"))return;
var b=document.createElement("button");b.type="button";b.className="ni rip";b.setAttribute("data-k","pesan");
b.innerHTML=IC.chat+'Pesan<span class="bg83"></span>';
var sp=n.querySelector(".nsep");n.insertBefore(b,sp||null)}
function addDot(){var m=$("menuBtn");if(m&&!m.querySelector(".dot83")){var d=document.createElement("i");d.className="dot83";m.appendChild(d)}}
addItem();addDot();
new MutationObserver(function(){addItem();addDot()}).observe(document.body,{childList:true,subtree:true});
async function pollBadge(){try{if(root&&root.classList.contains("on"))return;if(!(await loggedIn()))return;var n=await rpc("chat_badge");badge(n)}catch(e){}}
setTimeout(pollBadge,4000);bT=setInterval(function(){if(!document.hidden)pollBadge()},30000);
})();
</script>
<script>setTimeout(function(){var d=document.createElement("div");d.style.cssText="position:fixed;left:8px;right:8px;bottom:70px;z-index:99998;background:#fff;color:#000;padding:10px;border-radius:12px;font:13px sans-serif";d.textContent=window.__ms83&&window.openPesan?"PESAN 83: BERHASIL dimuat (ketuk untuk tutup)":"PESAN 83: GAGAL dimuat";d.onclick=function(){d.remove()};document.body.appendChild(d)},3000);</script>`);
