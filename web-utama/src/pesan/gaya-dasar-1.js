// Gaya halaman pesan
globalThis.__m83 =
  (globalThis.__m83 || "") +
  `#ms83{position:fixed;left:0;right:0;top:0;height:var(--vh,100%);z-index:35;display:none;background:radial-gradient(ellipse at 10% 0%,#25262c 0%,rgba(37,38,44,0) 55%),#06070c;color:#f4f5f8;font-family:inherit}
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
    `;
