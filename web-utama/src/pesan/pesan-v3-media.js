// Foto, video, dan suara di pesan
ADDON.unshift("<script>window.__ms84=1;</script>");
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

#ms83 .mm{position:absolute;inset:0;z-index:5;background:rgba(3,4,8,.62);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);display:none}
#ms83 .mm.on{display:block}
#ms83 .mcol{position:absolute;display:flex;flex-direction:column;gap:8px}
#ms83 .mcol .mw{max-width:100%;margin:0}
#ms83 .rbar{display:flex;align-items:center;gap:2px;padding:6px 8px;border-radius:99px;background:#20222e;border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(0,0,0,.5)}
#ms83 .rbar button{width:42px;height:42px;border-radius:50%;border:0;background:none;font-size:25px;padding:0;color:#fff}
#ms83 .rbar button.on{background:rgba(125,211,252,.28)}
#ms83 .rbar button.pl{background:rgba(255,255,255,.14);font-size:22px;line-height:1;width:38px;height:38px;margin-left:4px}
#ms83 .pk{display:grid;grid-template-columns:repeat(8,1fr);width:min(330px,calc(100vw - 28px));max-height:250px;overflow-y:auto;padding:8px;border-radius:22px;background:#20222e;border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(0,0,0,.5)}
#ms83 .pk button{height:38px;border:0;background:none;font-size:23px;padding:0;border-radius:10px;color:#fff}
#ms83 .amen{position:absolute;width:236px;padding:3px 0;border-radius:18px;background:#20222e;border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 26px rgba(0,0,0,.5);overflow:hidden;z-index:6}
#ms83 .amen button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 16px;border:0;border-bottom:1px solid rgba(255,255,255,.08);background:none;color:#fff;font-size:15px;text-align:left}
#ms83 .amen button:last-child{border-bottom:0}
#ms83 .amen button.red{color:#ff8d8d}
#ms83 .amen svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ms83 .st{color:#fbbf24;margin-right:2px}
#ms83 .ln{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14.5px;text-align:left}
#ms83 .ln span:first-child{color:#aeb2bf;flex:none}
#ms83 .ln span:last-child{text-align:right;word-break:break-word}
#ms83 .tabs{display:flex;gap:8px;overflow-x:auto;padding:8px 12px 4px;flex:none}
#ms83 .tabs::-webkit-scrollbar{height:0}
#ms83 .tb{flex:none;display:flex;align-items:center;gap:7px;padding:9px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:none;color:#d8dbe5;font-size:14.5px}
#ms83 .tb i{font-style:normal;font-size:12.5px;color:#9aa0ae}
#ms83 .tb.on{background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3)}
#ms83 .tb.on i{color:#fff}
#ms83 .arc{display:flex;align-items:center;gap:16px;padding:12px 12px;cursor:pointer;border-radius:16px}
#ms83 .arc:active{background:rgba(255,255,255,.07)}
#ms83 .arc .bx{width:46px;height:46px;display:flex;align-items:center;justify-content:center;color:#c9ccd6}
#ms83 .arc .bx svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#ms83 .arc b{font-weight:500;font-size:15.5px;color:#c9ccd6;flex:1}
#ms83 .arc span{color:#34d399;font-weight:700;font-size:14px}
#ms83 .tg{display:flex;align-items:center;gap:12px;margin-top:16px;padding:14px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);text-align:left;font-size:15px}
#ms83 .tg>div{flex:1;min-width:0}
#ms83 .tg small{display:block;color:#9aa0ae;font-size:12.5px;margin-top:3px;line-height:1.35}
#ms83 .hc{display:flex;gap:6px;flex:none}
#st83{display:none}

#ms83 .cm .pls{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.09);color:#fff;display:flex;align-items:center;justify-content:center;flex:none;padding:0}
#ms83 .pls svg,#ms83 .rec .snd svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#ms83 .rec{display:none;align-items:center;gap:10px;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px);border-top:1px solid rgba(255,255,255,.1);background:rgba(8,9,15,.85);flex:none}
#ms83 .rec.on{display:flex}
#ms83 .rec .dt{width:11px;height:11px;border-radius:50%;background:#ff4d4d;animation:rcb 1s infinite;flex:none}
@keyframes rcb{50%{opacity:.25}}
#ms83 .rec b{font-size:15px;min-width:38px}
#ms83 .lv{flex:1;display:flex;align-items:center;justify-content:space-between;height:40px;overflow:hidden}
#ms83 .lv i{width:3px;border-radius:2px;background:#ff7b7b;height:4px}
#ms83 .rec .snd{width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;display:flex;align-items:center;justify-content:center;flex:none}
#ms83 .bb.md{padding:6px 6px 8px}
#ms83 .bb.md>span{display:block;padding:6px 10px 0}
#ms83 .bb.md .mt{padding-right:8px}
#ms83 .mdb{position:relative;width:min(240px,62vw);min-height:150px;border-radius:22px;overflow:hidden;background:rgba(255,255,255,.08)}
#ms83 .mdb img,#ms83 .mdb video{display:block;width:100%;max-height:320px;object-fit:cover}
#ms83 .mdb .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:#aeb2bf;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.12),rgba(255,255,255,.04));background-size:200% 100%;animation:shm 1.3s infinite}
@keyframes shm{from{background-position:200% 0}to{background-position:-200% 0}}
#ms83 .vp{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;padding:0}
#ms83 .vp svg,#ms83 .pp svg{width:22px;height:22px;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
#ms83 .vn{display:flex;align-items:center;gap:10px;min-width:250px;padding:4px 8px 0}
#ms83 .pp{width:44px;height:44px;border-radius:50%;border:0;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;display:flex;align-items:center;justify-content:center;flex:none;padding:0}
#ms83 .wv{flex:1;min-width:150px;display:flex;align-items:center;justify-content:space-between;height:36px}
#ms83 .wv i{flex:none;width:3px;border-radius:2px;background:rgba(255,255,255,.38)}
#ms83 .wv i.on{background:#fff}
#ms83 .du{font-size:12px;color:rgba(255,255,255,.75);min-width:32px;text-align:right}
#ms83 .att{left:10px;bottom:calc(env(safe-area-inset-bottom) + 70px);z-index:8;width:240px}
#vw85,#ms83 #vw85{position:absolute;inset:0;z-index:20;background:#000;display:none;align-items:center;justify-content:center}
#ms83 #vw85.on{display:flex}
#ms83 #vw85 img,#ms83 #vw85 video{max-width:100%;max-height:100%}
#ms83 #vw85 .vx{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 12px);background:rgba(255,255,255,.16)}
#ms83 .pvm{display:block;max-width:100%;max-height:280px;margin:0 auto 4px;border-radius:18px}
#ms83 .tg.lk{margin-top:18px}
#ms83 .lki{width:22px;height:22px;flex:none;color:#34d399;display:flex}
#ms83 .lki svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
</style>
<script>
(function(){
if(window.__ms85)return;window.__ms85=1;
var $=function(i){return document.getElementById(i)};
function cp(a){return String.fromCodePoint.apply(null,[].concat(a))}
var RX=[cp(0x1F44D),cp([0x2764,0xFE0F]),cp(0x1F602),cp(0x1F62E),cp(0x1F622),cp(0x1F64F)];
var ALL=[];for(var q=0x1F600;q<=0x1F62F;q++)ALL.push(cp(q));
[0x1F44E,0x1F44F,0x1F64C,0x1F4AA,0x1F525,0x1F389,0x1F4AF,0x2728,0x1F4A1,0x1F440,0x1F914,0x1F92F,0x1F970,0x1F973,0x1F97A,0x1F911,0x1F926,0x1F937].forEach(function(x){ALL.push(cp(x))});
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
x:S('<path d="M6 6l12 12M18 6L6 18"/>'),
star:S('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
info:S('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
arc:S('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M12 12v5M9.5 14.5L12 17l2.5-2.5"/>'),
plus:S('<path d="M12 5v14M5 12h14"/>'),
mic:S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
play:S('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'),
pause:S('<path d="M8 5v14M16 5v14"/>'),
img:S('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),
cam:S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
lock:S('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
eye:S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')};
var TICK1='<svg viewBox="0 0 18 12"><path d="M2 6.5l3.5 3.5L12 2"/></svg>';
var TICK2='<svg viewBox="0 0 18 12"><path d="M1 6.5l3.5 3.5L11 2M7 9.5l1 1L16 2"/></svg>';
var VF='<svg class="vf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#0a0c12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var ME=null,INB=[],DIR=[],DOFF=0,DQ="",cur=null,TH=[],sig="",reply=null,editing=0,busy=false,stack=[],pT=0,iT=0,pend=[],TAB="all",ARC=false;
var root;
function ld(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return{}}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var AK="anderla:arsip84",SK="anderla:starm84";
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pad(n){return n<10?"0"+n:""+n}
function hm(iso){var d=new Date(iso);return pad(d.getHours())+":"+pad(d.getMinutes())}
var DAY=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],BLN=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function fmt(t){var d=new Date(t);return DAY[d.getDay()]+", "+d.getDate()+" "+BLN[d.getMonth()]+" "+d.getFullYear()+" "+pad(d.getHours())+"."+pad(d.getMinutes())}
function dayLbl(iso){var d=new Date(iso),n=new Date(),a=new Date(d.getFullYear(),d.getMonth(),d.getDate()),b=new Date(n.getFullYear(),n.getMonth(),n.getDate()),df=Math.round((b-a)/86400000);if(df<=0)return"Hari ini";if(df===1)return"Kemarin";return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()}
function lstTime(iso){if(!iso)return"";var l=dayLbl(iso);return l==="Hari ini"?hm(iso):l}
function toast(m){var t=$("tt83");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on")},2600)}
async function rpc(n,a){var r=await sb.rpc(n,a||{});if(r.error)throw new Error(r.error.message||"Gagal, coba lagi.");return r.data}
function hue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}
function ava(p,cls){var a=el("div","av"+(cls?" "+cls:""));var im=p&&p.avatar;if(im&&im.indexOf("data:image/")===0){var i=document.createElement("img");i.src=im;i.alt="";a.appendChild(i)}else{var n=(p&&p.name)||"?";a.textContent=n.trim().charAt(0).toUpperCase()||"?";a.style.background="hsl("+hue(n)+",38%,36%)"}return a}
function aiAva(){var a=el("div","av ai");var im=document.createElement("img");var lg=$("ttlLogo");im.src=lg&&lg.src?lg.src:"";im.alt="";a.appendChild(im);return a}
function loggedIn(){try{return sb.auth.getSession().then(function(r){return !!(r&&r.data&&r.data.session)})}catch(e){return Promise.resolve(false)}}
window.MS={rpc:rpc,toast:toast,el:el,ava:ava,IC:IC,S:S,cur:function(){return cur},me:function(){return ME},ld:ld,sv:sv,hooks:{}};
/* ===== bangun ===== */
function build(){
root=el("div");root.id="ms83";
root.innerHTML=
'<div class="vw on" id="v83l"><div class="hd"><button class="ib" id="b83x">'+IC.back+'</button><h2>Pesan</h2><button class="ib" id="b83p" aria-label="Profil saya">'+IC.user+'</button></div>'
+'<div class="sr"><input id="q83" placeholder="Cari nama atau username" autocomplete="off" maxlength="40"></div>'
+'<div class="tabs" id="tb83"></div>'
+'<div class="sc" id="sc83"><div id="st83"></div><div id="ai83"></div><div id="ar83"></div><div id="ls83"></div></div></div>'
+'<div class="vw" id="v83c"><div class="hd"><button class="ib" id="c83b">'+IC.back+'</button><div id="c83a"></div><div class="mid" style="min-width:0;flex:1"><b id="c83n" style="display:block;font-size:16.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></b><small id="c83u" style="color:#9aa0ae;font-size:12.5px"></small></div><div class="hc" id="c83h"></div><button class="ib" id="c83m">'+IC.more+'</button></div>'
+'<div class="th" id="th83"></div><div class="rp" id="rp83"><div><b id="rpn83"></b><span id="rpt83"></span></div><button class="ib" id="rpx83">'+IC.x+'</button></div>'
+'<div class="cm" id="cm83"><button class="pls" id="pl83" aria-label="Lampiran">'+IC.plus+'</button><textarea id="ta83" rows="1" maxlength="2000" placeholder="Ketik pesan"></textarea><button class="snd" id="sn83" aria-label="Kirim">'+IC.mic+'</button></div><div class="rec" id="rc83"><button class="ib" id="rcx" aria-label="Batal">'+IC.trash+'</button><i class="dt"></i><b id="rct">0:00</b><div class="lv" id="rcl"></div><button class="snd" id="rcs" aria-label="Kirim">'+IC.send+'</button></div></div>'
+'<div class="vw" id="v83p"><div class="hd"><button class="ib" id="p83b">'+IC.back+'</button><h2>Profil saya</h2></div><div class="sc"><div class="pbody" id="pb83"></div></div></div>'
+'<div class="mm" id="mm83"></div><div class="sheet" id="sh83"><div id="shc83"></div></div><div class="tt" id="tt83"></div>';
document.body.appendChild(root);
$("b83x").onclick=function(){shut(false)};
$("b83p").onclick=function(){go("p")};
$("p83b").onclick=hb;$("c83b").onclick=hb;$("c83m").onclick=chatMenu;
$("q83").addEventListener("input",function(){clearTimeout(this._h);this._h=setTimeout(function(){DQ=$("q83").value.trim();if(TAB==="global")loadDir(true);else drawList()},320)});
$("sh83").addEventListener("click",function(e){if(e.target===this)closeSheet()});
$("sn83").onclick=function(){if($("ta83").value.trim())sendMsg();else recStart()};$("rcx").onclick=function(){recStop(false)};$("rcs").onclick=function(){recStop(true)};$("pl83").onclick=attMenu;
$("rpx83").onclick=function(){reply=null;editing=0;$("ta83").value="";rpBar()};
var ta=$("ta83");ta.addEventListener("input",function(){ta.style.height="auto";ta.style.height=Math.min(110,ta.scrollHeight)+"px";sendIc()});
drawTabs()}
function hb(){try{history.back()}catch(e){}}
function show(v){["l","c","p"].forEach(function(k){$("v83"+k).classList.toggle("on",k===v)})}
function go(v){stack.push(v);try{history.pushState({ms83:1},"")}catch(e){}show(v);if(v==="p")drawProfile();if(v!=="c"){clearInterval(pT);pT=0;cur=null}}
function shut(fromPop){if(REC)recStop(false);stopVN();var n=stack.length;stack=[];clearInterval(pT);clearInterval(iT);pT=iT=0;cur=null;if(root)root.classList.remove("on");if(!fromPop&&n){try{history.go(-n)}catch(e){}}}
window.addEventListener("popstate",function(){
if(!root||!root.classList.contains("on"))return;
closeMenu();closeSheet();if(REC)recStop(false);stopVN();
stack.pop();if(!stack.length){shut(true);return}
var v=stack[stack.length-1];show(v);
if(v==="l"){clearInterval(pT);pT=0;cur=null;loadInbox();startInbox()}});
async function open84(){
try{closeDrawer()}catch(e){}
if(!root)build();
if(!(await loggedIn())){root.classList.add("on");toast("Silakan login dulu.");setTimeout(function(){root.classList.remove("on")},1500);return}
stack=["l"];try{history.pushState({ms83:1},"")}catch(e){}
root.classList.add("on");show("l");$("q83").value="";DQ="";TAB="all";ARC=false;drawTabs();drawAi();
try{ME=await rpc("chat_me")}catch(e){toast(e.message)}
rtStart();await loadInbox();startInbox();
try{if(MS.hooks.onOpen)MS.hooks.onOpen()}catch(e){}}
window.openPesan=open84;
function startInbox(){clearInterval(iT);iT=setInterval(function(){if(root.classList.contains("on")&&stack[stack.length-1]==="l"&&!document.hidden)loadInbox()},6000)}
/* ===== tab & daftar ===== */
function counts(){var A=ld(AK),un=0,rq=0;INB.forEach(function(x){if(x.rel==="teman"&&x.unread>0&&!A[x.user_id])un++;if(x.rel==="masuk")rq++});return{un:un,rq:rq}}
function drawTabs(){
var c=counts(),t=$("tb83");if(!t)return;t.innerHTML="";
[["all","Semua",0],["unread","Belum dibaca",c.un],["req","Permintaan",c.rq],["global","Global akun",0]].forEach(function(x){
var b=el("button","tb"+(TAB===x[0]&&!ARC?" on":""),x[1]);if(x[2]>0)b.appendChild(el("i","",""+x[2]));
b.onclick=function(){TAB=x[0];ARC=false;if(TAB==="global")loadDir(true);drawTabs();drawList()};t.appendChild(b)})}
function drawAi(){
var h=$("ai83");h.innerHTML="";
var r=el("div","row ai");r.appendChild(aiAva());
var m=el("div","mid");m.innerHTML='<b><span>Anderla AI</span>'+VF+'</b><small>Asisten AI resmi - ketuk untuk mulai</small>';
r.appendChild(m);
r.onclick=function(){var n=stack.length;stack=[];if(root)root.classList.remove("on");clearInterval(iT);clearInterval(pT);if(n){try{history.go(-n)}catch(e){}}setTimeout(function(){try{if(window.openNgobrol)window.openNgobrol();else openChat()}catch(e){}},80)};
h.appendChild(r)}
async function loadInbox(){try{INB=await rpc("chat_inbox")}catch(e){return}
var A=ld(AK),ch=false;INB.forEach(function(x){if(x.unread>0&&A[x.user_id]){delete A[x.user_id];ch=true}});if(ch)sv(AK,A);
drawTabs();drawList();badge(INB.reduce(function(n,x){return n+(x.unread||0)+(x.rel==="masuk"?1:0)},0))}
function match(p){if(!DQ)return true;var q=DQ.toLowerCase();return (p.name||"").toLowerCase().indexOf(q)>=0||(p.username||"").toLowerCase().indexOf(q)>=0}
function chatRow(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;
var t=p.last_at?(p.last_deleted?"Pesan dihapus":(p.last_mine?"Kamu: ":"")+(p.last_body||"")):"Belum ada pesan - ketuk untuk menyapa";m.querySelector("small").textContent=t;r.appendChild(m);
var mt=el("div","meta");mt.appendChild(el("span","",lstTime(p.last_at)));if(p.unread>0)mt.appendChild(el("span","bdg",p.unread>99?"99+":""+p.unread));r.appendChild(mt);
var tm=0,fired=false,x0=0,y0=0;
r.addEventListener("pointerdown",function(e){fired=false;x0=e.clientX;y0=e.clientY;clearTimeout(tm);tm=setTimeout(function(){fired=true;rowMenu(p)},480)});
r.addEventListener("pointermove",function(e){if(Math.abs(e.clientX-x0)>9||Math.abs(e.clientY-y0)>9)clearTimeout(tm)});
["pointerup","pointercancel","pointerleave"].forEach(function(n){r.addEventListener(n,function(){clearTimeout(tm)})});
r.addEventListener("contextmenu",function(e){e.preventDefault()});
r.onclick=function(){if(fired){fired=false;return}openThread(p)};return r}
function rowMenu(p){var A=ld(AK),c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b)}
btn(A[p.user_id]?"Keluarkan dari arsip":"Arsipkan","pri",function(){var a=ld(AK);if(a[p.user_id])delete a[p.user_id];else a[p.user_id]=1;sv(AK,a);closeSheet();drawTabs();drawList();toast(a[p.user_id]?"Chat diarsipkan.":"Dikeluarkan dari arsip.")});
btn("Lihat profil","",function(){openSheet(p,"teman")});btn("Tutup","",closeSheet);$("sh83").classList.add("on")}
function drawList(){
var ar=$("ar83"),ls=$("ls83"),st=$("st83"),ai=$("ai83");ar.innerHTML=ls.innerHTML="";
var A=ld(AK),all=INB.filter(function(x){return x.rel==="teman"}),act=all.filter(function(x){return !A[x.user_id]}),arch=all.filter(function(x){return A[x.user_id]});
ai.style.display=(TAB==="global"||ARC)?"none":"";if(st)st.style.display=(TAB==="all"&&!ARC&&st.childNodes.length)?"block":"none";
if(ARC){var bk=el("div","arc");bk.innerHTML='<div class="bx">'+IC.back+'</div><b>Diarsipkan</b>';bk.onclick=function(){ARC=false;drawTabs();drawList()};ar.appendChild(bk);
var l=arch.filter(match);if(!l.length)ls.appendChild(el("div","empty","Tidak ada chat yang diarsipkan."));l.forEach(function(p){ls.appendChild(chatRow(p))});return}
if(TAB==="all"){
if(arch.length){var a=el("div","arc");a.innerHTML='<div class="bx">'+IC.arc+'</div><b>Diarsipkan</b><span>'+arch.length+'</span>';a.onclick=function(){ARC=true;drawTabs();drawList()};ar.appendChild(a)}
var l2=act.filter(match);if(!l2.length)ls.appendChild(el("div","empty",DQ?"Tidak ada chat yang cocok.":"Belum ada percakapan. Buka tab Global akun untuk mulai kenalan."));
l2.forEach(function(p){ls.appendChild(chatRow(p))})}
else if(TAB==="unread"){var l3=act.filter(function(x){return x.unread>0&&match(x)});if(!l3.length)ls.appendChild(el("div","empty","Semua pesan sudah dibaca."));l3.forEach(function(p){ls.appendChild(chatRow(p))})}
else if(TAB==="req"){
var a1=INB.filter(function(x){return x.rel==="masuk"&&match(x)}),c1=INB.filter(function(x){return x.rel==="kirim"&&match(x)});
if(!a1.length&&!c1.length)ls.appendChild(el("div","empty","Tidak ada permintaan chat."));
if(a1.length){ls.appendChild(el("div","sec","Permintaan masuk ("+a1.length+")"));a1.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent=p.intro?'"'+p.intro+'"':"@"+p.username;r.appendChild(m);
var ac=el("div","acts");var ok=el("button","chip ok","Terima"),no=el("button","chip","Tolak");ok.onclick=function(e){e.stopPropagation();respond(p,true)};no.onclick=function(e){e.stopPropagation();respond(p,false)};ac.appendChild(ok);ac.appendChild(no);r.appendChild(ac);r.onclick=function(){openSheet(p,"masuk")};ls.appendChild(r)})}
if(c1.length){ls.appendChild(el("div","sec","Menunggu persetujuan"));c1.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small>Permintaan terkirim</small>";m.querySelector("span").textContent=p.name;r.appendChild(m);r.onclick=function(){openSheet(p,"kirim")};ls.appendChild(r)})}}
else if(TAB==="global")drawDir()}
async function loadDir(reset){
if(reset){DOFF=0;DIR=[]}
var d;try{d=await rpc("chat_directory",{p_q:DQ,p_lim:30,p_off:DOFF})}catch(e){toast(e.message);return}
DIR=DIR.concat(d);DOFF+=d.length;DMORE=d.length>=30;if(TAB==="global")drawList()}
var DMORE=false;
function drawDir(){
var h=$("ls83");
if(!DIR.length){h.appendChild(el("div","empty",DQ?"Tidak ada akun yang cocok.":"Belum ada akun lain yang tampil."));return}
DIR.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent="@"+p.username+(p.bio?" - "+p.bio:"");r.appendChild(m);
var lb={teman:"Chat",kirim:"Menunggu",masuk:"Terima?",ditolak:"Ditolak",baru:"Tambah"}[p.rel];r.appendChild(el("span","chip"+(p.rel==="baru"||p.rel==="teman"?" ok":""),lb));
r.onclick=function(){if(p.rel==="teman")openThread(p);else openSheet(p,p.rel)};h.appendChild(r)});
if(DMORE){var b=el("button","more","Muat lebih banyak");b.onclick=function(){loadDir(false)};h.appendChild(b)}}
function badge(n){var b=document.querySelector(".ni[data-k=pesan] .bg83");if(b){b.textContent=n>99?"99+":""+n;b.classList.toggle("on",n>0)}var d=document.querySelector("#menuBtn .dot83");if(d)d.classList.toggle("on",n>0)}
async function respond(p,ok){try{await rpc("chat_respond",{p_other:p.user_id,p_accept:ok});toast(ok?"Permintaan diterima.":"Permintaan ditolak.");closeSheet();await loadInbox();if(TAB==="global")loadDir(true)}catch(e){toast(e.message)}}
/* ===== lembar profil orang lain ===== */
function closeSheet(){var s=$("sh83");if(s)s.classList.remove("on")}
function refresh(){loadInbox();if(TAB==="global")loadDir(true)}
function openSheet(p,rel){
var c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
if(p.bio)c.appendChild(el("p","",p.bio));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b);return b}
if(rel==="teman"){btn("Buka chat","pri",function(){closeSheet();openThread(p)});btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak? Riwayat chat tidak akan tampil lagi."))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();refresh()}catch(e){toast(e.message)}})}
else if(rel==="masuk"){if(p.intro)c.appendChild(el("p","",'"'+p.intro+'"'));btn("Terima","pri",function(){respond(p,true)});btn("Tolak","",function(){respond(p,false)})}
else if(rel==="kirim"){c.appendChild(el("p","","Menunggu persetujuan dari "+p.name+"."));btn("Batalkan permintaan","",async function(){try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();refresh()}catch(e){toast(e.message)}})}
else if(rel==="ditolak"){c.appendChild(el("p","","Permintaan sebelumnya ditolak. Kamu bisa mencoba lagi setelah 7 hari."))}
else{var inp=el("input","fi");inp.placeholder="Pesan perkenalan (opsional)";inp.maxLength=200;c.appendChild(inp);
btn("Kirim permintaan chat","pri",async function(){try{var r=await rpc("chat_request",{p_other:p.user_id,p_intro:inp.value});toast(r==="teman"?"Kalian sudah terhubung.":"Permintaan terkirim.");closeSheet();refresh()}catch(e){toast(e.message)}})}
btn("Laporkan","red",function(){reportUser(p)});btn("Blokir","red",function(){blockUser(p)});btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
async function blockUser(p){if(!confirm("Blokir "+p.name+"? Kalian tidak akan saling melihat dan tidak bisa berkirim pesan."))return;try{await rpc("chat_block",{p_other:p.user_id});toast("Akun diblokir.");closeSheet();if(cur&&cur.user_id===p.user_id)hb();refresh()}catch(e){toast(e.message)}}
async function reportUser(p,mid){var why=prompt("Alasan laporan (singkat):","");if(why===null)return;try{await rpc("chat_report",{p_other:p.user_id,p_reason:why,p_msg:mid||null});toast("Laporan terkirim ke admin.")}catch(e){toast(e.message)}}
/* ===== percakapan ===== */
async function openThread(p){
cur=p;TH=[];sig="";reply=null;editing=0;pend=[];
go("c");
var a=$("c83a");a.innerHTML="";a.appendChild(ava(p));
$("c83n").textContent=p.name;$("c83u").textContent="@"+p.username;
var hc=$("c83h");hc.innerHTML="";
if(MS.call){[["voice","Telepon suara",S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>')],["video","Video call",S('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/>')]].forEach(function(k){var b=el("button","ib");b.innerHTML=k[2];b.setAttribute("aria-label",k[1]);b.onclick=function(){MS.call(k[0],cur)};hc.appendChild(b)})}
$("th83").innerHTML="";$("ta83").value="";$("ta83").style.height="auto";rpBar();
await loadTh(true);
clearInterval(pT);pT=setInterval(function(){if(cur&&!document.hidden&&stack[stack.length-1]==="c")loadTh(false)},2500)}
async function loadTh(first){
if(!cur)return;var who=cur.user_id,d;
try{d=await rpc("chat_thread",{p_other:who,p_lim:80})}catch(e){if(first)toast(e.message);return}
if(!cur||cur.user_id!==who)return;
TH=d;
var unread=d.some(function(m){return !m.mine&&!m.read&&!m.deleted});
var s=d.map(function(m){return m.id+":"+(m.edited_at||"")+":"+m.read+":"+m.deleted+":"+m.rx.map(function(r){return r.e+r.n+r.me}).join(",")}).join("|")+"#"+pend.length+"#"+Object.keys(ld(SK)).length;
if(s!==sig){sig=s;drawTh(first)}
if(unread){try{await rpc("chat_read",{p_other:who});loadInbox()}catch(e){}}}
function bubble(m,inMenu){
var w=el("div","mw "+(m.mine?"me":"th2"));w.setAttribute("data-id",m.id);
var b=el("div","bb"+(m.deleted?" del":"")+(m.pending?" pend":""));
if(m.deleted){b.textContent="Pesan ini dihapus"}
else{
if(m.kind&&m.kind!=="text"&&m.media_path)b.appendChild(mediaEl(m,inMenu));
if(m.reply_to&&m.reply_body!=null){var q=el("div","rq");q.appendChild(el("b","",m.reply_mine?"Kamu":(cur?cur.name:"")));q.appendChild(el("span","",m.reply_body));b.appendChild(q)}
if(m.body)b.appendChild(el("span","",m.body));if(m.kind&&m.kind!=="text")b.classList.add("md")}
var mt=el("div","mt");
if(!m.deleted&&ld(SK)[m.id])mt.appendChild(el("span","st",cp(0x2605)));
if(m.edited_at&&!m.deleted)mt.appendChild(el("span","","diedit"));
mt.appendChild(el("span","",hm(m.created_at)));
if(m.mine&&!m.deleted&&!m.pending){var t=el("span",m.read?"rd":"");t.innerHTML=m.read?TICK2:TICK1;mt.appendChild(t)}
b.appendChild(mt);w.appendChild(b);
if(!inMenu&&m.rx&&m.rx.length&&!m.deleted){var rs=el("div","rxs");m.rx.forEach(function(r){var c=el("button","rxc"+(r.me?" me":""));c.appendChild(document.createTextNode(r.e));if(r.n>1)c.appendChild(el("i","",""+r.n));c.onclick=function(e){e.stopPropagation();react(m,r.e)};rs.appendChild(c)});w.appendChild(rs)}
return w}
function drawTh(first){
var h=$("th83");var near=first||(h.scrollHeight-h.scrollTop-h.clientHeight<140);
h.innerHTML="";var last="";
var all=TH.concat(pend);
all.forEach(function(m){var l=dayLbl(m.created_at);if(l!==last){h.appendChild(el("div","day",l));last=l}
var w=bubble(m,false);attachLP(w,m);h.appendChild(w)});
if(!all.length)h.appendChild(el("div","empty","Belum ada pesan. Sapa "+(cur?cur.name:"")+"!"));
if(near)h.scrollTop=h.scrollHeight;rebind()}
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
var mm=$("mm83");mm.innerHTML="";var r=w.getBoundingClientRect(),vh=root.clientHeight,W=root.clientWidth,isU=m.mine;
var col=el("div","mcol");
var bar=el("div","rbar");
function pick(e){closeMenu();react(m,e)}
if(!m.deleted){
RX.forEach(function(e){var mine=(m.rx||[]).filter(function(x){return x.e===e&&x.me}).length;var b=el("button",mine?"on":"",e);b.onclick=function(){pick(e)};bar.appendChild(b)});
var pl=el("button","pl","+");pl.onclick=function(ev){ev.stopPropagation();var pk=el("div","pk");ALL.forEach(function(e){var b=el("button","",e);b.onclick=function(ev2){ev2.stopPropagation();pick(e)};pk.appendChild(b)});bar.replaceWith(pk);am.style.visibility="hidden";place()};
bar.appendChild(pl);col.appendChild(bar)}
var cl=bubble(m,true);cl.style.width=Math.min(r.width,W-28)+"px";col.appendChild(cl);
var am=el("div","amen");
function it(lb,ic,fn,cls){var b=el("button",cls||"");b.innerHTML="<span>"+lb+"</span>"+ic;b.onclick=function(){closeMenu();fn()};am.appendChild(b)}
if(!m.deleted){
it("Balas",IC.reply,function(){editing=0;reply=m;rpBar();$("ta83").focus()});
if(m.body)it("Salin",IC.copy,function(){copyTxt(m.body)});
var S2=ld(SK);
it(S2[m.id]?"Hapus bintang":"Beri bintang",IC.star,function(){var s=ld(SK);if(s[m.id])delete s[m.id];else s[m.id]={c:m.body,t:m.created_at,p:cur?cur.user_id:"",mine:m.mine};sv(SK,s);sig="";drawTh(false)});
it("Info",IC.info,function(){infoMsg(m)});
if(m.mine&&(!m.kind||m.kind==="text")&&Date.now()-new Date(m.created_at).getTime()<15*60000)it("Edit",IC.edit,function(){reply=null;editing=m.id;$("ta83").value=m.body;rpBar();$("ta83").focus();$("ta83").dispatchEvent(new Event("input"))});
it("Hapus untuk saya",IC.trash,function(){hideMsg(m)},"red");
if(m.mine)it("Hapus untuk semua",IC.trash,function(){delAll(m)},"red");
else it("Laporkan",IC.x,function(){reportUser(cur,m.id)},"red")}
else it("Hapus untuk saya",IC.trash,function(){hideMsg(m)},"red");
mm.appendChild(col);mm.appendChild(am);mm.classList.add("on");
if(isU)col.style.right=(W-r.right)+"px";else col.style.left=r.left+"px";
function place(){
var hc=col.getBoundingClientRect().height,vis=am.style.visibility!=="hidden",ah=vis?am.getBoundingClientRect().height:0;
var top=r.top-(m.deleted?0:56),total=hc+(vis?8+ah:0);top=Math.max(70,Math.min(top,vh-total-14));
col.style.top=top+"px";
var left=isU?(r.right-236):r.left;left=Math.max(12,Math.min(left,W-236-12));
am.style.left=left+"px";am.style.top=(top+hc+8)+"px"}
place();
mm.onclick=function(e){if(e.target===mm)closeMenu()};
try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function infoMsg(m){
var c=$("shc83");c.innerHTML="";c.appendChild(el("h3","","Info pesan"));
function ln(a,v){var r=el("div","ln");r.appendChild(el("span","",a));r.appendChild(el("span","",v));c.appendChild(r)}
ln("Pengirim",m.mine?"Kamu":(cur?cur.name:""));ln("Waktu",fmt(m.created_at));
if(m.edited_at)ln("Diedit",fmt(m.edited_at));
if(m.mine)ln("Status",m.read?"Dibaca":"Terkirim");
ln("Jenis",{image:"Foto",video:"Video",audio:"Pesan suara"}[m.kind]||"Teks");if(m.media_dur)ln("Durasi",dur(m.media_dur));if(!m.kind||m.kind==="text")ln("Panjang",String(m.body||"").length+" karakter");
ln("Reaksi",(m.rx||[]).map(function(r){return r.e+(r.n>1?" x"+r.n:"")}).join("  ")||"-");
var b=el("button","btn","Tutup");b.onclick=closeSheet;c.appendChild(b);$("sh83").classList.add("on")}
function starList(){
var s=ld(SK),a=Object.keys(s).map(function(k){return {id:k,o:s[k]}}).filter(function(x){return cur&&x.o.p===cur.user_id}).sort(function(x,y){return new Date(y.o.t)-new Date(x.o.t)});
var c=$("shc83");c.innerHTML="";c.appendChild(el("h3","","Pesan berbintang"));
if(!a.length)c.appendChild(el("p","","Belum ada. Tekan lama sebuah pesan lalu pilih Beri bintang."));
a.forEach(function(x){var d=el("div","ln");var l=el("span","",(x.o.mine?"Kamu":cur.name)+": "+String(x.o.c||"").slice(0,120));var r=el("span","",hm(x.o.t));d.appendChild(l);d.appendChild(r);c.appendChild(d)});
var b=el("button","btn","Tutup");b.onclick=closeSheet;c.appendChild(b);$("sh83").classList.add("on")}
function copyTxt(t){try{navigator.clipboard.writeText(t).then(function(){toast("Disalin.")},function(){toast("Gagal menyalin.")})}catch(e){toast("Gagal menyalin.")}}
async function react(m,e){try{await rpc("chat_react",{p_id:m.id,p_emoji:e});loadTh(false)}catch(x){toast(x.message)}}
function rpBar(){
var b=$("rp83");
if(editing){b.classList.add("on");$("rpn83").textContent="Mengedit pesan";$("rpt83").textContent="Ubah teks lalu kirim"}
else if(reply){b.classList.add("on");$("rpn83").textContent="Membalas "+(reply.mine?"dirimu":cur.name);$("rpt83").textContent=reply.body||lbl(reply)}
else b.classList.remove("on");sendIc()}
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
btn("Pesan berbintang","pri",starList);
btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak?"))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();hb();loadInbox()}catch(e){toast(e.message)}});
btn("Laporkan","red",function(){reportUser(p)});btn("Blokir","red",function(){blockUser(p)});btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
/* ===== media, suara, hapus untuk saya, realtime ===== */
var BK="chat-media",SU={},AUD=null,REC=null;
function lbl(m){return {image:"Foto",video:"Video",audio:"Pesan suara"}[m.kind]||""}
function dur(n){n=Math.round(n||0);return Math.floor(n/60)+":"+pad(n%60)}
function signed(p){if(SU[p]&&SU[p].t>Date.now())return Promise.resolve(SU[p].u);return sb.storage.from(BK).createSignedUrl(p,3600).then(function(r){if(r.error||!r.data)throw new Error("x");SU[p]={u:r.data.signedUrl,t:Date.now()+3000000};return r.data.signedUrl})}
function mediaEl(m,inMenu){
var k=m.kind,box;
if(k==="audio"){
box=el("div","vn");var pb=el("button","pp");pb.innerHTML=IC.play;var wv=el("div","wv");
var w=(m.media_wave||"").split("").map(Number);if(w.length<20){w=[];for(var j=0;j<40;j++)w.push(3)}
for(var i=0;i<40;i++){var bar=el("i");bar.style.height=(4+w[Math.floor(i*w.length/40)]*2.4)+"px";wv.appendChild(bar)}
var du=el("span","du",dur(m.media_dur||0));box.appendChild(pb);box.appendChild(wv);box.appendChild(du);
if(!inMenu)pb.onclick=function(e){e.stopPropagation();playVN(m,box)};
return box}
box=el("div","mdb "+k);var ph=el("div","ph");box.appendChild(ph);
signed(m.media_path).then(function(u){
if(k==="image"){var im=document.createElement("img");im.onload=function(){ph.remove()};im.src=u;im.alt="";box.appendChild(im);if(!inMenu)im.onclick=function(e){e.stopPropagation();viewer("image",u)}}
else{var v=document.createElement("video");v.src=u+"#t=0.1";v.preload="metadata";v.setAttribute("playsinline","");v.muted=true;box.appendChild(v);ph.remove();var pl=el("button","vp");pl.innerHTML=IC.play;box.appendChild(pl);if(!inMenu)pl.onclick=function(e){e.stopPropagation();viewer("video",u)}}
}).catch(function(){ph.textContent="Media tidak tersedia"});
return box}
function vnUi(box,a,m){var bs=box.querySelectorAll(".wv i"),pb=box.querySelector(".pp"),du=box.querySelector(".du");
var tot=isFinite(a.duration)&&a.duration>0?a.duration:(m.media_dur||1);var f=Math.min(1,a.currentTime/tot);
for(var i=0;i<bs.length;i++)bs[i].className=(i/bs.length)<f?"on":"";
pb.innerHTML=a.paused?IC.play:IC.pause;du.textContent=dur(a.paused&&a.currentTime===0?(m.media_dur||0):a.currentTime)}
function stopVN(){if(AUD){try{AUD.a.pause()}catch(e){}AUD=null}}
function playVN(m,box){
if(AUD&&AUD.id===m.id){if(AUD.a.paused)AUD.a.play();else AUD.a.pause();return}
stopVN();
signed(m.media_path).then(function(u){var a=new Audio(u);AUD={a:a,id:m.id,m:m,box:box};
function up(){if(AUD&&AUD.a===a)vnUi(AUD.box,a,m)}
a.ontimeupdate=up;a.onplay=up;a.onpause=up;a.onended=function(){a.currentTime=0;up();if(AUD&&AUD.a===a)AUD=null};
a.play().catch(function(){toast("Tidak bisa memutar suara.")})}).catch(function(){toast("Suara tidak tersedia.")})}
function rebind(){if(!AUD)return;var n=$("th83").querySelector('.mw[data-id="'+AUD.id+'"] .vn');if(n){AUD.box=n;vnUi(n,AUD.a,AUD.m)}}
function viewer(kind,u){
var v=$("vw85");if(!v){v=el("div");v.id="vw85";root.appendChild(v)}
v.innerHTML="";var x=el("button","ib vx");x.innerHTML=IC.x;x.onclick=function(){v.classList.remove("on");v.innerHTML=""};v.appendChild(x);
var e;if(kind==="image"){e=document.createElement("img");e.src=u}else{e=document.createElement("video");e.src=u;e.controls=true;e.autoplay=true;e.setAttribute("playsinline","")}
v.appendChild(e);v.classList.add("on")}
async function hideMsg(m){if(!confirm("Hapus pesan ini untuk saya saja? Pesan tetap ada di HP lawan bicara."))return;try{await rpc("chat_hide",{p_id:m.id});sig="";loadTh(false);loadInbox()}catch(e){toast(e.message)}}
async function delAll(m){if(!confirm("Hapus pesan ini untuk semua orang?"))return;try{var p=await rpc("chat_delete",{p_id:m.id});if(p){try{await sb.storage.from(BK).remove([p])}catch(e){}}loadTh(false);loadInbox()}catch(e){toast(e.message)}}
function sendIc(){var b=$("sn83");if(!b)return;var t=$("ta83").value.trim()?1:0;if(b._t!==t){b._t=t;b.innerHTML=t?IC.send:IC.mic}}
/* lampiran */
function attMenu(){
var o=$("at85");if(o){o.remove();return}
var m=el("div","amen att");m.id="at85";
function it(l,ic,fn){var b=el("button");b.innerHTML="<span>"+l+"</span>"+ic;b.onclick=function(){m.remove();fn()};m.appendChild(b)}
it("Foto atau video",IC.img,function(){pickF("image/*,video/*","")});
it("Kamera foto",IC.cam,function(){pickF("image/*","environment")});
it("Rekam video",IC.cam,function(){pickF("video/*","environment")});
$("v83c").appendChild(m);
setTimeout(function(){document.addEventListener("click",function f(e){if(!m.contains(e.target)&&e.target.id!=="pl83"){m.remove()}document.removeEventListener("click",f,true)},true)},50)}
function pickF(acc,cap){var f=document.createElement("input");f.type="file";f.accept=acc;if(cap)f.setAttribute("capture",cap);f.onchange=function(){var x=f.files&&f.files[0];if(x)gotFile(x)};f.click()}
function procImg(file,cb){var im=new Image(),u=URL.createObjectURL(file);
im.onload=function(){var sc=Math.min(1,1280/Math.max(im.width,im.height)),w=Math.round(im.width*sc),h=Math.round(im.height*sc),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
var q=.82,ty="image/webp";
function go2(){c.toBlob(function(b){if(!b){cb(null);return}if(b.type!==ty){ty=b.type}if(b.size>1300000&&q>.35){q-=.15;go2();return}cb(b)},ty,q)}
go2()};
im.onerror=function(){URL.revokeObjectURL(u);cb(null)};im.src=u}
function gotFile(f){
if(!cur)return;
if(f.type.indexOf("image/")===0){procImg(f,function(b){if(!b){toast("Foto tidak bisa dipakai.");return}prevSend("image",b)})}
else if(f.type.indexOf("video/")===0){if(f.size>12*1048576){toast("Video maksimal 12 MB.");return}prevSend("video",f)}
else toast("Hanya foto atau video.")}
function prevSend(kind,blob){
var c=$("shc83");c.innerHTML="";c.appendChild(el("h3","","Kirim "+(kind==="image"?"foto":"video")));
var u=URL.createObjectURL(blob),pv;
if(kind==="image"){pv=document.createElement("img");pv.src=u}else{pv=document.createElement("video");pv.src=u;pv.controls=true;pv.setAttribute("playsinline","")}
pv.className="pvm";c.appendChild(pv);
var cap=el("input","fi");cap.placeholder="Tambahkan keterangan (opsional)";cap.maxLength=500;c.appendChild(cap);
var ok=el("button","btn pri","Kirim");ok.onclick=async function(){ok.disabled=true;ok.textContent="Mengirim...";try{await sendMedia(kind,blob,cap.value,0,null);URL.revokeObjectURL(u);closeSheet()}catch(e){ok.disabled=false;ok.textContent="Kirim";toast(e.message)}};c.appendChild(ok);
var no=el("button","btn","Batal");no.onclick=function(){URL.revokeObjectURL(u);closeSheet()};c.appendChild(no);$("sh83").classList.add("on")}
var EX={"image/webp":"webp","image/jpeg":"jpg","image/png":"png","video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov","audio/webm":"webm","audio/mp4":"m4a","audio/ogg":"ogg","audio/mpeg":"mp3","audio/aac":"aac"};
async function sendMedia(kind,blob,cap,du,wave){
if(!cur)throw new Error("Chat tidak aktif.");if(!ME)ME=await rpc("chat_me");
var mime=(blob.type||"").split(";")[0],ext=EX[mime];if(!ext)throw new Error("Format berkas tidak didukung.");
var path=ME.user_id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
var up=await sb.storage.from(BK).upload(path,blob,{contentType:mime,upsert:false});
if(up.error)throw new Error("Gagal mengunggah: "+(up.error.message||"coba lagi"));
try{await rpc("chat_send_media",{p_to:cur.user_id,p_kind:kind,p_path:path,p_mime:mime,p_dur:du||null,p_wave:wave||null,p_caption:cap||"",p_reply:reply?reply.id:null})}
catch(e){try{await sb.storage.from(BK).remove([path])}catch(x){}throw e}
reply=null;rpBar();sig="";await loadTh(true)}
/* suara */
async function recStart(){
if(REC||!cur)return;
if(!navigator.mediaDevices||!window.MediaRecorder){toast("Perekam suara tidak didukung browser ini.");return}
var st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast("Izin mikrofon ditolak.");return}
var mt=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].filter(function(t){return MediaRecorder.isTypeSupported(t)})[0]||"";
var mr;try{mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}catch(e){st.getTracks().forEach(function(t){t.stop()});toast("Tidak bisa merekam.");return}
var ch=[];mr.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
var ac=null,an=null,buf=null;try{ac=new (window.AudioContext||window.webkitAudioContext)();var sc=ac.createMediaStreamSource(st);an=ac.createAnalyser();an.fftSize=512;sc.connect(an);buf=new Uint8Array(an.fftSize)}catch(e){an=null}
var R={mr:mr,st:st,ch:ch,lv:[],t0:Date.now(),ac:ac,mt:mt};REC=R;
mr.start(1000);
$("cm83").style.display="none";$("rc83").classList.add("on");
var lv=$("rcl");lv.innerHTML="";for(var i=0;i<30;i++)lv.appendChild(document.createElement("i"));
R.tm=setInterval(function(){
var d=(Date.now()-R.t0)/1000;$("rct").textContent=dur(d);var l=.15;
if(an){an.getByteTimeDomainData(buf);var mx=0;for(var j=0;j<buf.length;j++){var a=Math.abs(buf[j]-128);if(a>mx)mx=a}l=mx/128}
R.lv.push(l);var bs=lv.children,n=R.lv.length;for(var k=0;k<bs.length;k++){var v=R.lv[n-bs.length+k];bs[k].style.height=(4+(v||0)*32)+"px"}
if(d>=120)recStop(true)},100)}
function recStop(send){
var R=REC;if(!R)return;REC=null;clearInterval(R.tm);$("rc83").classList.remove("on");$("cm83").style.display="";
var d=Math.round((Date.now()-R.t0)/1000);
R.mr.onstop=function(){
R.st.getTracks().forEach(function(t){t.stop()});try{if(R.ac)R.ac.close()}catch(e){}
if(!send)return;if(d<1){toast("Terlalu singkat.");return}
var blob=new Blob(R.ch,{type:(R.mt||R.mr.mimeType||"audio/webm").split(";")[0]});
var N=40,L=R.lv,mx=0.05;L.forEach(function(x){if(x>mx)mx=x});var w="";
for(var i=0;i<N;i++){var a=Math.floor(i*L.length/N),b=Math.max(a+1,Math.floor((i+1)*L.length/N)),m2=0;for(var j=a;j<b&&j<L.length;j++)if(L[j]>m2)m2=L[j];w+=Math.min(9,Math.round(m2/mx*9))}
sendMedia("audio",blob,"",d,w).catch(function(e){toast(e.message)})};
try{R.mr.stop()}catch(e){R.mr.onstop()}}
/* realtime */
var RT=null,RTT=0;
function rtKick(){clearTimeout(RTT);RTT=setTimeout(function(){
if(cur&&root&&root.classList.contains("on")&&stack[stack.length-1]==="c")loadTh(false);
if(root&&root.classList.contains("on"))loadInbox();else pollBadge()},120)}
async function rtStart(){
if(RT)return;
try{if(!(await loggedIn())||!sb.channel)return;
var ch=sb.channel("ms85");["chat_messages","chat_reactions","chat_contacts"].forEach(function(t){ch.on("postgres_changes",{event:"*",schema:"public",table:t},rtKick)});
ch.subscribe();RT=ch}catch(e){RT=null}}
setTimeout(rtStart,2500);
/* ===== profil saya ===== */
function resizeImg(file,cb){
var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){
var c=document.createElement("canvas");c.width=c.height=96;var x=c.getContext("2d");var s=Math.min(im.width,im.height);
x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);
var q=.8,d=c.toDataURL("image/webp",q);
if(d.indexOf("data:image/webp")!==0){d=c.toDataURL("image/jpeg",q);while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/jpeg",q)}}
else{while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/webp",q)}}
cb(d.length>12000?null:d)};im.onerror=function(){cb(null)};im.src=fr.result};fr.readAsDataURL(file)}
MS.resizeImg=resizeImg;
async function drawProfile(){
var h=$("pb83");h.innerHTML="";
try{ME=await rpc("chat_me")}catch(e){toast(e.message);return}
var av=ava(ME),pic=ME.avatar||"";
var file=document.createElement("input");file.type="file";file.accept="image/*";file.style.display="none";
function pick(){file.click()}
av.onclick=pick;h.appendChild(av);
var cam=el("button","cam","Ganti foto");cam.onclick=pick;h.appendChild(cam);
file.onchange=function(){var f=file.files&&file.files[0];if(!f)return;resizeImg(f,function(d){if(!d){toast("Foto tidak bisa dipakai, coba foto lain.");return}pic=d;var n=ava({name:nm.value,avatar:pic});av.innerHTML=n.innerHTML;av.style.background=n.style.background})};
h.appendChild(file);
h.appendChild(el("label","lb","Nama (bebas diubah)"));var nm=el("input","fi");nm.value=ME.name;nm.maxLength=30;h.appendChild(nm);
h.appendChild(el("label","lb","Username (huruf kecil, angka, _)"));var un=el("input","fi");un.value=ME.username;un.maxLength=20;un.autocapitalize="none";h.appendChild(un);
h.appendChild(el("label","lb","Bio singkat"));var bio=el("input","fi");bio.value=ME.bio||"";bio.maxLength=80;h.appendChild(bio);
var tg=el("div","tg lk");var ico=el("span","lki");ico.innerHTML=IC.lock;tg.appendChild(ico);
var tx=el("div");tx.innerHTML="Profilmu selalu tampil di Global akun<small>Semua akun otomatis muncul di daftar supaya mudah saling menemukan. Email tidak pernah ditampilkan.</small>";tg.appendChild(tx);h.appendChild(tg);
var sv2=el("button","btn pri","Simpan");sv2.onclick=async function(){try{ME=await rpc("chat_save_profile",{p_name:nm.value,p_username:un.value,p_bio:bio.value,p_avatar:pic,p_visible:true});toast("Profil disimpan.")}catch(e){toast(e.message)}};h.appendChild(sv2);
var bl=el("div");h.appendChild(bl);
try{var L=await rpc("chat_blocked_list");if(L.length){bl.appendChild(el("div","sec","Akun diblokir"));L.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b>";m.querySelector("span").textContent=p.name;r.appendChild(m);var b=el("button","chip","Buka blokir");b.onclick=async function(){try{await rpc("chat_unblock",{p_other:p.user_id});r.remove();toast("Blokir dibuka.")}catch(e){toast(e.message)}};r.appendChild(b);bl.appendChild(r)})}}catch(e){}}
/* ===== pintu masuk (mengambil alih dari versi lama) ===== */
window.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target:null;if(!t)return;
if(t.closest(".ni[data-k=pesan]")||t.closest("#chat .top .ttl")||t.closest("#ngb .nga")||t.closest("#ngb .ngt")){e.stopImmediatePropagation();e.preventDefault();open84()}},true);
function addItem(){
var n=document.querySelector(".nav");if(!n||n.querySelector(".ni[data-k=pesan]"))return;
var b=document.createElement("button");b.type="button";b.className="ni rip";b.setAttribute("data-k","pesan");
b.innerHTML=IC.chat+'Pesan<span class="bg83"></span>';
n.insertBefore(b,n.querySelector(".nsep")||null)}
function addDot(){var m=$("menuBtn");if(m&&!m.querySelector(".dot83")){var d=document.createElement("i");d.className="dot83";m.appendChild(d)}}
addItem();addDot();
new MutationObserver(function(){addItem();addDot()}).observe(document.body,{childList:true,subtree:true});
async function pollBadge(){try{if(root&&root.classList.contains("on"))return;if(!(await loggedIn()))return;badge(await rpc("chat_badge"))}catch(e){}}
setTimeout(pollBadge,4000);setInterval(function(){if(!document.hidden)pollBadge()},30000);
})();
</script>
<script>setTimeout(function(){var d=document.createElement("div");d.style.cssText="position:fixed;left:8px;right:8px;bottom:70px;z-index:99998;background:#fff;color:#000;padding:10px;border-radius:12px;font:13px sans-serif";d.textContent=window.__ms85&&window.openPesan?"PESAN v3: berhasil dimuat":"PESAN v3: GAGAL dimuat";document.body.appendChild(d);setTimeout(function(){d.remove()},4000)},3000);</script>`);
