// Tampilan layar peluncuran
(function () {
  const reps = [
    // 1) bidang layar: lebih tinggi di HP, logo lebih kecil
    [
      "SH=Math.min(H,W*.5625),SY=(H-SH)/2,LS=Math.min(W*.46,SH*.66),LS2=LS*.74",
      "SH=Math.min(H,Math.max(W*.5625,Math.min(H*.9,W*1.55))),SY=(H-SH)/2,LS=Math.min(W*.4,SH*.24),LS2=Math.min(W*.24,SH*.13)",
    ],
    // 2) domain di tengah, muat di layar
    ["var tf=Math.max(13,LS2*.3),cw,tw,gap=LS2*.16;", "var tf=Math.max(13,Math.min(26,W*.058)),cw,tw,gap=0;"],
    [
      "lay();var tot=LS2+gap+tw;if(tot>W*.92){tf=tf*W*.92/tot;lay();tot=LS2+gap+tw}",
      "lay();while(tw>W*.84&&tf>9){tf=tf-.5;lay()}var tot=tw;",
    ],
    [
      "var lx2=W/2-tot/2+LS2/2,tx0=W/2-tot/2+LS2+gap,LY1=SY+SH*.5,LY2=SY+SH*.4;",
      "var lx2=W/2,tx0=W/2-tw/2,LY1=SY+SH*.36,LYL=SY+SH*.17,LY2=LYL+LS2/2+SH*.045,LGY=LY2+SH*.06;",
    ],
    ["ly=LY1+(LY2-LY1)*mv", "ly=LY1+(LYL-LY1)*mv"],
    // 3) teks hukum: lebar penuh, tanpa dipotong (huruf mengecil bila perlu)
    [
      'var lf=Math.max(10,SH*.022),lines=[],cur="",wi,words=String(D&&D.legal||"").split(String.fromCharCode(10)).join(" ").split(" ");',
      'var lf=Math.max(10,Math.min(14,W*.036)),lines=[],cur="",wi,words=String(D&&D.legal||"").split(String.fromCharCode(10)).join(" ").split(" "),LW=W*.84,LH=SY+SH-LGY-14;',
    ],
    [
      'cx.font="400 "+lf+"px Arial, Helvetica, sans-serif";\nfor(wi=0;wi<words.length;wi++){var tl=cur?cur+" "+words[wi]:words[wi];if(cx.measureText(tl).width>W*.84&&cur){lines.push(cur);cur=words[wi]}else cur=tl}\nif(cur)lines.push(cur);',
      'function wrapL(){lines=[];cur="";cx.font="400 "+lf+"px Arial, Helvetica, sans-serif";for(wi=0;wi<words.length;wi++){var tl=cur?cur+" "+words[wi]:words[wi];if(cx.measureText(tl).width>LW&&cur){lines.push(cur);cur=words[wi]}else cur=tl}if(cur)lines.push(cur)}\nwrapL();while(lines.length*lf*1.5>LH&&lf>8){lf-=.5;wrapL()}',
    ],
    [
      'var maxL=Math.max(2,Math.floor((SY+SH-(LY2+LS2/2+SH*.06)-lf-6)/(lf*1.45)));\nif(lines.length>maxL){lines=lines.slice(0,maxL);lines[maxL-1]=lines[maxL-1]+"..."}',
      'var maxL=Math.max(2,Math.floor(LH/(lf*1.5)));\nif(lines.length>maxL){lines=lines.slice(0,maxL);lines[maxL-1]=lines[maxL-1]+"..."}',
    ],
    [
      "var ly0=LY2+LS2/2+SH*.06+lf;for(ci=0;ci<lines.length;ci++)cx.fillText(lines[ci],W/2,ly0+ci*lf*1.45)",
      "var ly0=LGY+lf;for(ci=0;ci<lines.length;ci++)cx.fillText(lines[ci],W/2,ly0+ci*lf*1.5)",
    ],
    // 4) angka api: lebih tipis supaya angka tetap jelas
    [
      'oc.shadowColor="rgba(255,70,5,1)";oc.shadowBlur=fs*.34;oc.fillStyle="rgba(255,100,20,.6)";oc.fillText(txt,X,Y);oc.fillText(txt,X,Y);',
      'oc.shadowColor="rgba(255,70,5,1)";oc.shadowBlur=fs*.14;oc.fillStyle="rgba(255,100,20,.32)";oc.fillText(txt,X,Y);',
    ],
    [
      'oc.shadowColor="rgba(255,160,50,1)";oc.shadowBlur=fs*.12;oc.fillStyle="rgba(255,175,70,.9)";oc.fillText(txt,X,Y);',
      'oc.shadowColor="rgba(255,160,50,1)";oc.shadowBlur=fs*.05;oc.fillStyle="rgba(255,175,70,.5)";oc.fillText(txt,X,Y);',
    ],
    ["Math.round(11+Math.random()*5)", "Math.round(3+Math.random()*3)"],
    ["z:16+Math.random()*22}", "z:8+Math.random()*10}"],
    ["cx.globalAlpha=(1-q)*.85;cx.drawImage(spr[st]", "cx.globalAlpha=(1-q)*.3;cx.drawImage(spr[st]"],
  ];
  try {
    for (let i = 0; i < ADDON.length; i++) {
      if (
        typeof ADDON[i] !== "string" ||
        ADDON[i].indexOf("function cinema()") < 0 ||
        ADDON[i].indexOf("__rapi58") >= 0
      )
        continue;
      let s = ADDON[i];
      let miss = 0;
      for (const [a, b] of reps) {
        const at = s.indexOf(a);
        if (at < 0) {
          miss++;
          continue;
        }
        s = s.slice(0, at) + b + s.slice(at + a.length);
      }
      if (miss) console.log("rapikan-peluncuran: bagian tidak cocok", miss);
      ADDON[i] = s.replace("<script>", "<script>/*__rapi58*/");
    }
  } catch (e) {
    console.log("rapikan-peluncuran-gagal", String((e && e.message) || "").slice(0, 120));
  }
})();
