// tambahan aplikasi
ADDON.push(`<script>
                                                                                                                                                                                                                                                                                            (function(){
                                                                                                                                                                                                                                                                                            var base=TTS,tok=0,curSrc=null,curO=null,tmr=0,down=0,cache={},keys=[];
                                                                                                                                                                                                                                                                                            var sel="ai:Kore";
                                                                                                                                                                                                                                                                                            try{sel=localStorage.getItem("anderla:voice")||sel}catch(e){}
                                                                                                                                                                                                                                                                                            function ctxGet(){
                                                                                                                                                                                                                                                                                            var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
                                                                                                                                                                                                                                                                                            var c=audioCtx||(audioCtx=new AC());
                                                                                                                                                                                                                                                                                            if(c.state==="suspended"){var r=c.resume();if(r&&r.catch)r.catch(function(){})}
                                                                                                                                                                                                                                                                                            return c}
                                                                                                                                                                                                                                                                                            document.addEventListener("pointerdown",function(){ctxGet()},{passive:true});
                                                                                                                                                                                                                                                                                            function stopAll(){
                                                                                                                                                                                                                                                                                            tok++;clearInterval(tmr);
                                                                                                                                                                                                                                                                                            if(curSrc){try{curSrc.onended=null;curSrc.stop()}catch(e){}curSrc=null}
                                                                                                                                                                                                                                                                                            var c=curO;curO=null;
                                                                                                                                                                                                                                                                                            if(c){if(c.btn)c.btn.classList.remove("on");if(c.end)c.end(true)}}
                                                                                                                                                                                                                                                                                            async function getAudio(text,voice){
                                                                                                                                                                                                                                                                                            var k=voice+"|"+text;
                                                                                                                                                                                                                                                                                            if(cache[k])return cache[k];
                                                                                                                                                                                                                                                                                            var t=await token();
                                                                                                                                                                                                                                                                                            var r=await fetch("/api/tts",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({text:text,voice:voice})});
                                                                                                                                                                                                                                                                                            if(!r.ok){var e=new Error("tts "+r.status);e.status=r.status;throw e}
                                                                                                                                                                                                                                                                                            var buf=await r.arrayBuffer();
                                                                                                                                                                                                                                                                                            cache[k]=buf;keys.push(k);
                                                                                                                                                                                                                                                                                            if(keys.length>6)delete cache[keys.shift()];
                                                                                                                                                                                                                                                                                            return buf}
                                                                                                                                                                                                                                                                                            function play(buf,o,my){
                                                                                                                                                                                                                                                                                            var c=ctxGet();
                                                                                                                                                                                                                                                                                            if(!c)throw new Error("tidak ada audio");
                                                                                                                                                                                                                                                                                            return c.decodeAudioData(buf.slice(0)).then(function(ab){
                                                                                                                                                                                                                                                                                            if(my!==tok)return;
                                                                                                                                                                                                                                                                                            var src=c.createBufferSource();src.buffer=ab;
                                                                                                                                                                                                                                                                                            var an=c.createAnalyser();an.fftSize=512;
                                                                                                                                                                                                                                                                                            src.connect(an);an.connect(c.destination);
                                                                                                                                                                                                                                                                                            var data=new Uint8Array(an.fftSize),prev=0;
                                                                                                                                                                                                                                                                                            curSrc=src;curO=o;
                                                                                                                                                                                                                                                                                            if(o.start)o.start();
                                                                                                                                                                                                                                                                                            tmr=setInterval(function(){
                                                                                                                                                                                                                                                                                            an.getByteTimeDomainData(data);
                                                                                                                                                                                                                                                                                            var s=0,i;for(i=0;i<data.length;i++){var d=(data[i]-128)/128;s+=d*d}
                                                                                                                                                                                                                                                                                            var rms=Math.sqrt(s/data.length);
                                                                                                                                                                                                                                                                                            if(rms>.03&&rms>prev*1.12)Face.kick();
                                                                                                                                                                                                                                                                                            prev=rms},70);
                                                                                                                                                                                                                                                                                            src.onended=function(){
                                                                                                                                                                                                                                                                                            if(my!==tok)return;
                                                                                                                                                                                                                                                                                            clearInterval(tmr);curSrc=null;curO=null;
                                                                                                                                                                                                                                                                                            if(o.btn)o.btn.classList.remove("on");
                                                                                                                                                                                                                                                                                            if(o.end)o.end(false)};
                                                                                                                                                                                                                                                                                            src.start()})}
                                                                                                                                                                                                                                                                                            function speak(text,o){
                                                                                                                                                                                                                                                                                            o=o||{};
                                                                                                                                                                                                                                                                                            var clean=base.clean(text);
                                                                                                                                                                                                                                                                                            if(sel.indexOf("ai:")!==0||!clean||clean.length>900||Date.now()<down||!ctxGet()){stopAll();return base.speak(text,o)}
                                                                                                                                                                                                                                                                                            base.stop();stopAll();
                                                                                                                                                                                                                                                                                            var my=++tok;
                                                                                                                                                                                                                                                                                            if(o.btn)o.btn.classList.add("on");
                                                                                                                                                                                                                                                                                            getAudio(clean,sel.slice(3)).then(function(buf){
                                                                                                                                                                                                                                                                                            if(my!==tok)return;
                                                                                                                                                                                                                                                                                            return play(buf,o,my)}).catch(function(err){
                                                                                                                                                                                                                                                                                            if(my!==tok)return;
                                                                                                                                                                                                                                                                                            if(o.btn)o.btn.classList.remove("on");
                                                                                                                                                                                                                                                                                            down=Date.now()+60000;
                                                                                                                                                                                                                                                                                            toast(err&&err.status===429?"Jatah suara AI hari ini habis, pakai suara HP dulu.":"Suara AI belum bisa dipakai, pakai suara HP dulu.");
                                                                                                                                                                                                                                                                                            base.speak(text,o)});
                                                                                                                                                                                                                                                                                            return true}
                                                                                                                                                                                                                                                                                            TTS={speak:speak,stop:function(){stopAll();base.stop()},clean:base.clean,on:function(){return!!curO||base.on()}};
                                                                                                                                                                                                                                                                                            var row=$("swAuto").parentNode;
                                                                                                                                                                                                                                                                                            row.insertAdjacentHTML("afterend",'<div class="row"><span>Suara robot</span><select class="sel" id="vsel"><option value="ai:Kore">AI: Kore (tegas)</option><option value="ai:Erinome">AI: Erinome (jernih)</option><option value="ai:Leda">AI: Leda (muda)</option><option value="ai:Achird">AI: Achird (ramah)</option><option value="ai:Sulafat">AI: Sulafat (hangat)</option><option value="ai:Puck">AI: Puck (ceria)</option><option value="ai:Iapetus">AI: Iapetus (pria)</option><option value="dev">Suara HP (bawaan)</option></select></div><button class="btn ghost rip" id="vtest" type="button" style="margin:0 0 8px;padding:10px">Coba suara</button>');
                                                                                                                                                                                                                                                                                            var st=document.createElement("style");
                                                                                                                                                                                                                                                                                            st.textContent=".sel{background:var(--field);color:var(--fg);border:1px solid var(--line);border-radius:999px;padding:8px 10px;font-size:13.5px;max-width:170px;font-family:inherit}.sel option{color:#10131c}";
                                                                                                                                                                                                                                                                                            document.head.appendChild(st);
                                                                                                                                                                                                                                                                                            var vs=$("vsel");
                                                                                                                                                                                                                                                                                            if(!vs.querySelector('option[value="'+sel+'"]'))sel="ai:Kore";
                                                                                                                                                                                                                                                                                            vs.value=sel;
                                                                                                                                                                                                                                                                                            vs.onchange=function(){sel=vs.value;down=0;try{localStorage.setItem("anderla:voice",sel)}catch(e){}};
                                                                                                                                                                                                                                                                                            $("vtest").onclick=function(){down=0;TTS.speak("Halo! Aku Anderla. Senang sekali bisa ngobrol sama kamu.",{})};
                                                                                                                                                                                                                                                                                            })();
                                                                                                                                                                                                                                                                                            </script>`);

ADDON.push(`<script>
    (function(){
    var PRE={
    anime:{voice:"Leda",style:"anime",detune:250},
    anak:{voice:"Zephyr",style:"anak",detune:450},
    imut:{voice:"Laomedeia",style:"imut",detune:320},
    sama:null};
    var rb="anime";
    try{var sv=localStorage.getItem("anderla:robot");if(sv&&PRE.hasOwnProperty(sv))rb=sv}catch(e){}
    function isRobot(o){return o.robot===true||(typeof o.start==="function"&&!o.btn)}
    var os=TTS.speak;
    TTS.speak=function(text,o){
    o=o||{};
    window.__rb=isRobot(o)?PRE[rb]:null;
    return os.call(TTS,text,o)};
    var of=window.fetch;
    window.fetch=function(u,opt){
    try{
    if(window.__rb&&String(u).indexOf("/api/tts")>-1&&opt&&opt.body){
    var b=JSON.parse(opt.body);b.voice=window.__rb.voice;b.style=window.__rb.style;
    opt=Object.assign({},opt,{body:JSON.stringify(b)})}
    }catch(e){}
    return of.call(this,u,opt)};
    var AC=window.AudioContext||window.webkitAudioContext;
    if(AC){
    var ocb=AC.prototype.createBufferSource;
    AC.prototype.createBufferSource=function(){
    var s=ocb.call(this);
    try{if(window.__rb&&window.__rb.detune)s.detune.value=window.__rb.detune}catch(e){}
    return s}}
    var first=$("vsel").parentNode.querySelector("span");
    if(first)first.textContent="Suara balasan chat";
    $("vsel").parentNode.insertAdjacentHTML("afterend",'<div class="row"><span>Suara robot</span><select class="sel" id="rsel"><option value="anime">Anime ceria</option><option value="anak">Anak kecil</option><option value="imut">Kucing robot imut</option><option value="sama">Sama seperti chat</option></select></div><button class="btn ghost rip" id="rtest" type="button" style="margin:0 0 8px;padding:10px">Coba suara robot</button>');
    $("rsel").value=rb;
    $("rsel").onchange=function(){rb=this.value;try{localStorage.setItem("anderla:robot",rb)}catch(e){}};
    $("rtest").onclick=function(){TTS.speak("Hehe, halo halo! Aku Anderla, teman ngobrolmu. Ayo kita main!",{robot:true})};
    })();
    </script>`);

ADDON.push(`<script>
      (function(){
      var TXT="Halo! Ini dengan asisten Anderla AI! Ada yang bisa saya bantu?";
      $("vbtn").addEventListener("click",function(){
      var vm=$("vm");
      if(!vm.classList.contains("on"))return;
      $("vMute").click();
      $("vStat").textContent="Menyapa…";
      $("vTxt").textContent=TXT;
      Face.set("senang");
      TTS.speak(TXT,{
      start:function(){Face.speaking(true);$("vStat").textContent="Berbicara…"},
      word:function(){Face.kick()},
      end:function(stopped){
      Face.speaking(false);
      if(stopped||!vm.classList.contains("on"))return;
      setTimeout(function(){
      if(vm.classList.contains("on")&&$("vMute").classList.contains("off"))$("vMute").click()},300)}})});
      })();
      </script>`);

ADDON.push(`<script>
      (function(){
      var st=document.createElement("style");
      st.textContent=".acts .spk{display:none!important}"
      +".foot{padding-top:12px}"
      +".set{background:var(--field);border:1px solid var(--line);border-radius:18px;padding:2px 14px;margin-bottom:12px}"
      +".set .row{min-height:52px;padding:8px 0;gap:10px}"
      +".set .row+.row{border-top:1px solid var(--line)}"
      +".set .row>span{font-size:14.5px;white-space:nowrap}"
      +".set .rr{display:flex;align-items:center;gap:8px;min-width:0}"
      +".set .sel{background:transparent;max-width:132px;padding:7px 8px}"
      +".set .try{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--fg);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none}"
      +".set .try svg{width:15px;height:15px;fill:currentColor}"
      +"#logout{margin-top:0}";
      document.head.appendChild(st);
      try{localStorage.setItem("anderla:autoread","0")}catch(e){}
      try{autoRead=false}catch(e){}
      var vs=$("vsel");
      if(vs){vs.value="ai:Kore";if(vs.onchange)vs.onchange();
      try{localStorage.setItem("anderla:voice","ai:Kore")}catch(e){}}
      var os=TTS.speak;
      TTS.speak=function(text,o){
      o=o||{};
      var robot=o.robot===true||(typeof o.start==="function"&&!o.btn);
      if(!robot)return false;
      return os.call(TTS,text,o)};
      var rs=$("rsel"),rt=$("rtest"),sw=$("swAuto"),seg=$("seg"),lo=$("logout");
      var foot=lo.parentNode;
      if(rs){var so=rs.querySelector('option[value="sama"]');if(so)so.remove();
      if(!rs.value||rs.value==="sama"){rs.value="anime";if(rs.onchange)rs.onchange()}}
      var card=document.createElement("div");card.className="set";
      var r1=document.createElement("div");r1.className="row";
      r1.innerHTML="<span>Suara robot</span>";
      var rr=document.createElement("div");rr.className="rr";
      if(rs)rr.appendChild(rs);
      var tb=document.createElement("button");tb.type="button";tb.className="try rip";tb.setAttribute("aria-label","Coba suara robot");
      tb.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      tb.onclick=function(){TTS.speak("Hehe, halo halo! Aku Anderla, teman ngobrolmu. Ayo kita main!",{robot:true})};
      rr.appendChild(tb);r1.appendChild(rr);
      var r2=document.createElement("div");r2.className="row";
      r2.innerHTML="<span>Tampilan</span>";r2.appendChild(seg);
      card.appendChild(r1);card.appendChild(r2);
      foot.insertBefore(card,foot.firstChild);
      Array.prototype.slice.call(foot.children).forEach(function(n){
      if(n!==card&&n!==lo)n.remove()});
      var bx=document.querySelectorAll("body>div");
      for(var i=0;i<bx.length;i++){if(bx[i].style.zIndex==="60"){bx[i].style.bottom="auto";bx[i].style.top="12px"}}
      })();
      </script>`);

ADDON.push(`<script>
        (function(){
        var DEF={ew:20,eh:26,hp:0,lid:0,ang:0,ch:0,ht:0,mw:14,mc:.4,mo:0,bl:.5,my:0,ey:0,er:255,eg:255,eb:255,gr:70,gg:130,gb:255};
        var COL={er:1,eg:1,eb:1,gr:1,gg:1,gb:1};
        function X(o){var r={},k;for(k in DEF)r[k]=DEF[k];for(k in o)r[k]=o[k];return r}
        var EX={
        netral:X({}),
        dengar:X({ew:21,eh:29,mc:.5,mw:12,bl:.6}),
        senang:X({hp:.9,mw:17,mc:.9,mo:.35,bl:1}),
        ketawa:X({ch:1,mw:19,mc:.9,mo:.85,bl:1}),
        sedih:X({lid:.4,ang:-.5,mc:-.8,mw:11,bl:0,ey:4,my:3,er:225,eg:235,eb:255,gr:90,gg:180,gb:255}),
        marah:X({lid:.48,ang:.5,eh:25,mc:-.55,mw:15,mo:.08,bl:0,er:255,eg:225,eb:215,gr:255,gg:60,gb:60}),
        kaget:X({ew:23,eh:33,mw:7,mc:0,mo:.85,bl:0}),
        mikir:X({eh:23,lid:.12,ang:.15,mw:9,mc:-.1,bl:.2,my:2}),
        cinta:X({ht:1,mw:15,mc:.9,mo:.3,bl:1,er:255,eg:150,eb:190,gr:255,gg:90,gb:160})};
        var cv,cx,lay,lx,hd,P=X({}),T=X({}),V={},run=false,raf=0,last=0,k=1,mode="idle",spk=false,cur="netral";
        var env=0,kick=0,nextG=0,nextB=1.5,bT=-1,B=1,nextL=4,tiltOff=0,tiltT=0,microT=0,micro=0;
        var G={x:0,y:0,vx:0,vy:0,tx:0,ty:0};
        var HY={yw:0,vyw:0,pt:0,vpt:0},EA={l:0,vl:0,r:0,vr:0},scanQ=[],nextScan=5,nextTw=2,built=false,eL=null,eR=null;
        var EO={netral:[0,0],dengar:[4,-4],senang:[3,-3],ketawa:[2,-2],sedih:[-8,8],marah:[-7,7],kaget:[5,-5],mikir:[4,-1],cinta:[2,-2]};
        var H={x:0,y:0,r:0,s:1,vx:0,vy:0,vr:0,vs:0};
        var PL={x:0,v:0};
        var i0;for(i0 in DEF)V[i0]=0;
        function cl(v,a,b){return v<a?a:(v>b?b:v)}
        function size(){
        var w=cv.clientWidth||300,d=Math.min(window.devicePixelRatio||1,2);
        cv.width=Math.round(w*d);cv.height=Math.round(w*340/376*d);
        lay.width=cv.width;lay.height=cv.height;k=cv.width/376}
        function rgb(r,g,b,a){return"rgba("+cl(r|0,0,255)+","+cl(g|0,0,255)+","+cl(b|0,0,255)+","+a+")"}
        function pick(t){
        var by=cur==="sedih"?.45:0,big;
        if(scanQ.length){var sq=scanQ.shift();G.tx=sq[0];G.ty=sq[1];nextG=t+.85;return}
        if(mode==="think"){G.tx=(Math.random()<.5?-1:1)*(.55+Math.random()*.4);G.ty=-.75;nextG=t+1+Math.random()*.9;return}
        if(cur==="marah"||cur==="cinta"){G.tx=(Math.random()-.5)*.3;G.ty=(Math.random()-.5)*.2;nextG=t+1.5+Math.random()*2;return}
        if(Math.random()<(mode==="listen"?.72:.55)){G.tx=(Math.random()-.5)*.35;G.ty=by+(Math.random()-.5)*.25;nextG=t+1+Math.random()*2.2}
        else{G.tx=(Math.random()<.5?-1:1)*(.5+Math.random()*.5);G.ty=by+(Math.random()-.5)*.8;nextG=t+.5+Math.random()*.9;if(Math.random()<.35&&bT<0)nextB=0}}
        function draw(){
        lx.setTransform(k,0,0,k,0,0);lx.clearRect(0,0,376,340);
        lx.lineCap="round";lx.lineJoin="round";
        var ox=G.x*10,oy=G.y*7,sx=1-Math.abs(G.x)*.1,i,ex,x,y,rx,ry,al,d,s;
        var ch=cl(P.ch,0,1),ht=cl(P.ht,0,1),lid=cl(P.lid,0,.92),hp=cl(P.hp,0,1.05);
        var fill=rgb(P.er,P.eg,P.eb,1),pul=1+PL.x*.16;
        for(i=0;i<2;i++){
        ex=i?252:122;x=ex+ox;y=187+P.ey+oy;rx=Math.max(4,P.ew*sx*(2-pul));ry=Math.max(1.6,P.eh*B*pul);
        al=(1-ch)*(1-ht);
        if(al>.01){
        lx.save();lx.globalAlpha=al;lx.fillStyle=fill;lx.beginPath();lx.ellipse(x,y,rx,ry,0,0,6.2832);lx.fill();
        lx.globalCompositeOperation="destination-out";lx.globalAlpha=1;
        if(lid>.01){lx.save();lx.translate(x,y);lx.rotate(i?-P.ang:P.ang);lx.fillRect(-70,-90,140,90-ry+2*ry*lid);lx.restore()}
        if(hp>.01){lx.beginPath();lx.arc(x,y+ry*(2.9-1.9*hp),ry*1.75,0,6.2832);lx.fill()}
        lx.restore()}
        if(ch>.01){
        lx.save();lx.globalAlpha=ch;lx.strokeStyle=fill;lx.lineWidth=6.5;d=i?-1:1;
        lx.beginPath();lx.moveTo(x-11*d,y-13);lx.lineTo(x+9*d,y);lx.lineTo(x-11*d,y+13);lx.stroke();lx.restore()}
        if(ht>.01){
        lx.save();lx.globalAlpha=ht;lx.fillStyle=fill;s=21*pul;lx.beginPath();
        lx.moveTo(x,y+s*.95);lx.bezierCurveTo(x-s*1.55,y+s*.05,x-s*.95,y-s*1.05,x,y-s*.35);
        lx.bezierCurveTo(x+s*.95,y-s*1.05,x+s*1.55,y+s*.05,x,y+s*.95);lx.fill();lx.restore()}}
        var o=cl(P.mo+env*.85,0,1),w=Math.max(3,P.mw),c=P.mc,yb=c*7+o*30;
        lx.save();lx.translate(187+G.x*4,219+P.my+G.y*2);
        if(w<10&&o>.15){
        var oy2=3+o*9;lx.beginPath();lx.ellipse(0,oy2,w*.85,oy2,0,0,6.2832);
        var g2=lx.createLinearGradient(0,0,0,oy2*2);g2.addColorStop(0,"#2f6bff");g2.addColorStop(1,"#62b9ff");lx.fillStyle=g2;lx.fill();
        lx.strokeStyle="#fff";lx.lineWidth=2.6;lx.stroke()}
        else{
        if(o>.05){
        lx.beginPath();lx.moveTo(-w,0);lx.quadraticCurveTo(0,c*14,w,0);lx.quadraticCurveTo(0,2*yb,-w,0);lx.closePath();
        var g=lx.createLinearGradient(0,0,0,yb+2);g.addColorStop(0,"#2f6bff");g.addColorStop(1,"#62b9ff");
        lx.fillStyle=g;lx.fill();
        lx.save();lx.clip();lx.fillStyle="rgba(150,220,255,.9)";lx.beginPath();lx.ellipse(0,yb*.92,w*.45,Math.max(1,o*6),0,0,6.2832);lx.fill();lx.restore()}
        lx.strokeStyle="#fff";lx.lineWidth=3.3;lx.beginPath();lx.moveTo(-w,0);lx.quadraticCurveTo(0,c*14,w,0);lx.stroke()}
        lx.restore();
        var bl=cl(P.bl,0,1);
        if(bl>.02){
        lx.save();lx.globalAlpha=bl;lx.strokeStyle="rgb(90,155,255)";lx.lineWidth=2.4;
        [100,276].forEach(function(bx){for(var j=0;j<3;j++){lx.beginPath();lx.moveTo(bx-8+j*7,226);lx.lineTo(bx-4+j*7,217);lx.stroke()}});
        lx.restore()}
        cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
        cx.shadowColor=rgb(P.gr,P.gg,P.gb,.95);cx.shadowBlur=20*k;cx.drawImage(lay,0,0);
        cx.shadowBlur=8*k;cx.drawImage(lay,0,0);cx.shadowBlur=0}
        function sp(o,p,tg,kk,dd,dt){var a=(tg-o[p])*kk-o["v"+p]*dd;o["v"+p]+=a*dt;o[p]+=o["v"+p]*dt}
        function step(dt,t){
        var i,a;
        for(i in DEF){
        var kk=COL[i]?60:170,dd=COL[i]?15.5:17;
        a=(T[i]-P[i])*kk-V[i]*dd;V[i]+=a*dt;P[i]+=V[i]*dt}
        a=-PL.x*150-PL.v*9;PL.v+=a*dt;PL.x+=PL.v*dt;
        sp(G,"x",G.tx+Math.sin(t*1.1)*.03,150,15,dt);sp(G,"y",G.ty+Math.sin(t*.9+1)*.03,150,15,dt);
        var tg=spk?.3+.55*Math.abs(Math.sin(t*9.3+Math.sin(t*2.3)*1.5)*Math.sin(t*3.1+1)):0;
        kick=Math.max(0,kick-dt*3);
        var want=Math.max(tg,kick);
        env+=(want-env)*Math.min(1,dt*(want>env?24:9));
        var mt=mode==="think"?5:(mode==="listen"?-3+Math.sin(t*.5)*3:0);
        if(cur==="sedih")mt-=3;
        var hxT=Math.sin(t*.7)*3+Math.sin(t*1.9)*1.1+G.x*5;
        var hyT=Math.sin(t*1.25)*4+Math.sin(t*.43)*2+env*2.5+Math.sin(t*5.2)*env*1.6+(cur==="sedih"?4:0);
        var hrT=G.x*2.2+Math.sin(t*.6)*1.1+mt+tiltOff;
        var hsT=1+Math.sin(t*1.6)*.008+env*.012;
        sp(H,"x",hxT,46,8,dt);sp(H,"y",hyT,46,8,dt);sp(H,"r",hrT,38,7.5,dt);sp(H,"s",hsT,60,8,dt);
        var yT=G.x*(mode==="speak"?.55:.95),pT=G.y*.9;
        if(cur==="marah")yT*=.5;
        sp(HY,"yw",yT,34,7.5,dt);sp(HY,"pt",pT,34,7.5,dt);
        var eo=EO[cur]||EO.netral,wig=cur==="ketawa"?Math.sin(t*14)*3:0,sw=Math.sin(t*10)*env*2.2,lg=-HY.vyw*3;
        sp(EA,"l",eo[0]+lg+wig+sw,150,9,dt);sp(EA,"r",eo[1]+lg-wig-sw,150,9,dt)}
        function loop(now){
        if(!run)return;
        raf=requestAnimationFrame(loop);
        var dt=Math.min(.05,(now-last)/1000),t=now/1000,n=dt>.024?2:1,j;
        last=now;
        if(t>nextScan&&mode!=="think"&&!spk&&!scanQ.length&&(cur==="netral"||cur==="dengar"||cur==="senang")){var sg=Math.random()<.5?1:-1;scanQ=[[-sg,.1],[sg,.1],[.1,.9],[0,0]];nextScan=t+9+Math.random()*7;nextG=0}
        if(t>nextTw){var wh=Math.random();if(wh<.4)EA.vl+=(Math.random()<.5?-1:1)*110;else if(wh<.8)EA.vr+=(Math.random()<.5?-1:1)*110;else{EA.vl+=95;EA.vr-=95}nextTw=t+1.2+Math.random()*3}
        if(t>nextG)pick(t);
        if(t>nextL){tiltOff=(Math.random()-.5)*7;nextL=t+3+Math.random()*3.5;
        if(Math.random()<.25&&(cur==="dengar"||cur==="netral")&&mode!=="think"&&!spk){var back=cur;set("senang");setTimeout(function(){if(run&&cur==="senang"&&!spk)set(mode==="listen"?"dengar":back)},1300)}}
        for(j=0;j<n;j++)step(dt/n,t);
        if(bT<0&&t>nextB)bT=t;
        if(bT>=0){var u=(t-bT)/.2;if(u>=1){bT=-1;B=1;nextB=t+(Math.random()<.2?.2:2.2+Math.random()*3)}else{var e=u<.36?u/.36:1-(u-.36)/.64;B=1-.96*(e*e*(3-2*e))}}
        draw();
        hd.style.transform="perspective(640px) translate("+H.x.toFixed(2)+"px,"+H.y.toFixed(2)+"px) rotate("+H.r.toFixed(2)+"deg) scale("+H.s.toFixed(4)+") rotateY("+(HY.yw*YAW).toFixed(2)+"deg) rotateX("+(-HY.pt*PIT).toFixed(2)+"deg)";
        if(eL)eL.style.transform="rotate("+EA.l.toFixed(2)+"deg)";if(eR)eR.style.transform="rotate("+EA.r.toFixed(2)+"deg)";
        var q=(cv.clientWidth||300)/376;
        cv.style.transform="translate("+(G.x*3.2*q+HY.yw*13*q).toFixed(2)+"px,"+(G.y*2.4*q+HY.pt*7*q).toFixed(2)+"px) scale("+(1-Math.abs(HY.yw)*.07).toFixed(3)+",1)";
        var ac=document.getElementById("vm");if(ac)ac.style.setProperty("--ac",cl(P.gr|0,0,255)+","+cl(P.gg|0,0,255)+","+cl(P.gb|0,0,255))}
        function set(n){
        n=emoName(n)||"netral";
        if(n!==cur){PL.v+=3.2}
        cur=n;var e=EX[n],i;
        for(i in DEF)T[i]=e[i];nextG=0}
        var YAW=17,PIT=10;
        var PEL=[[28,100],[40,62],[60,24],[76,0],[92,0],[130,48],[122,62],[100,68],[70,76],[48,100]];
        var PSL=[[28,110],[40,62],[60,24],[76,0],[92,0],[130,48],[124,66],[102,76],[72,86],[50,110]];
        var PER=[[262,62],[280,40],[296,16],[310,0],[322,0],[340,30],[356,78],[352,100],[330,94],[300,84],[274,74]];
        var PSR=[[262,62],[280,40],[296,16],[310,0],[322,0],[340,30],[356,78],[354,110],[330,104],[300,94],[272,84]];
        function poly(c,p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()}
        function buildEars(h){
        if(built)return;
        var im=h.querySelector("img");if(!im)return;
        if(!im.complete||!im.naturalWidth){if(!im._w){im._w=1;im.addEventListener("load",function(){buildEars(h)})}return}
        try{
        var bd=document.createElement("canvas");bd.width=376;bd.height=340;
        var bx=bd.getContext("2d");bx.drawImage(im,0,0,376,340);
        var sp2=function(p,px,py){var s=document.createElement("canvas");s.width=376;s.height=340;
        var c=s.getContext("2d");c.save();poly(c,p);c.clip();c.drawImage(im,0,0,376,340);c.restore();
        s.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:"+(px/3.76)+"% "+(py/3.4)+"%";return s};
        var sl=sp2(PSL,70,84),sr=sp2(PSR,305,92);
        bx.globalCompositeOperation="destination-out";
        poly(bx,PEL);bx.fill();poly(bx,PER);bx.fill();
        var fc=h.querySelector("canvas");h.insertBefore(sl,fc);h.insertBefore(sr,fc);
        im.src=bd.toDataURL("image/webp",.95);
        eL=sl;eR=sr;built=true}catch(e){}}
        Face={
        start:function(c,h){
        cv=c;hd=h;buildEars(h);cx=cv.getContext("2d");lay=document.createElement("canvas");lx=lay.getContext("2d");size();
        H.s=.82;H.vs=0;H.y=14;H.vy=0;
        if(!run){run=true;last=performance.now();raf=requestAnimationFrame(loop)}},
        stop:function(){run=false;cancelAnimationFrame(raf);spk=false;env=0},
        resize:function(){if(cv)size()},
        set:set,
        mode:function(m){mode=m;nextG=0;if(m==="speak")H.vs+=.5},
        speaking:function(v){spk=!!v},
        kick:function(){kick=1},
        jump:function(n){set(n);var i;for(i in DEF){P[i]=T[i];V[i]=0}PL.x=0;PL.v=0}};
        })();
        </script>`);

ADDON.push(`<script>
          (function(){
          var hd=$("vHead"),vm=$("vm"),stage=$("vStage");
          if(!hd||!vm||!stage)return;
          var css=document.createElement("style");
          css.textContent="#vHead{touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer;-webkit-user-select:none;user-select:none}"
          +".tchfx{position:absolute;pointer-events:none;z-index:6;font-weight:800;line-height:1;text-shadow:0 0 14px currentColor;animation:tchup 1.5s ease-out forwards}"
          +"@keyframes tchup{0%{opacity:0;transform:translateY(12px) scale(.5)}18%{opacity:1}100%{opacity:0;transform:translateY(-80px) scale(1.15)}}";
          document.head.appendChild(css);
          var H=String.fromCharCode(9829),L1="Hey! Apa yang kamu lakukan?!",L2="Heyy, hentikan itu!!!";
          var down=null,taps=0,lastTap=0,ang=0,lastAng=0,hold=0,busy=0,petI=0,muted=false;
          var AC=null,purr=null;
          function ctx(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}return AC}
          function tone(type,f1,f2,dur,vol,lp){
          var c=ctx();if(!c)return;
          try{
          var o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),t=c.currentTime;
          o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
          f.type="lowpass";f.frequency.value=lp;
          g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.2);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
          o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.05)}catch(e){}}
          function blip(){tone("sine",520,760,.2,.05,2400)}
          function grr(){tone("sawtooth",110,70,.4,.06,520)}
          function purrOn(){
          var c=ctx();if(!c||purr)return;
          try{
          var o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();
          o.type="sawtooth";o.frequency.value=72;f.type="lowpass";f.frequency.value=420;
          g.gain.value=0;l.frequency.value=23;lg.gain.value=.018;l.connect(lg);lg.connect(g.gain);
          o.connect(f);f.connect(g);g.connect(c.destination);
          g.gain.setTargetAtTime(.04,c.currentTime,.15);
          o.start();l.start();purr={o:o,l:l,g:g}}catch(e){purr=null}}
          function purrOff(){
          if(!purr)return;var p=purr;purr=null;
          try{p.g.gain.setTargetAtTime(0,AC.currentTime,.12);setTimeout(function(){try{p.o.stop();p.l.stop()}catch(e){}},600)}catch(e){}}
          function state(){return vm.getAttribute("data-s")||"idle"}
          function active(){return vm.classList.contains("on")}
          function earEls(){var a=[],c=hd.querySelectorAll("canvas"),i;for(i=0;i<c.length;i++)if(c[i].id!=="vFace")a.push(c[i]);return a}
          function ears(a,b){
          var e=earEls();if(e.length<2)return;
          e[0].style.transition=e[1].style.transition="rotate .25s ease-out";
          e[0].style.rotate=a==null?"":a+"deg";e[1].style.rotate=b==null?"":b+"deg"}
          function lean(d){hd.style.transition="rotate .3s ease-out";hd.style.rotate=d==null?"":d+"deg"}
          function spawn(ch,col,size){
          var r=hd.getBoundingClientRect(),s=stage.getBoundingClientRect(),d=document.createElement("div");
          d.className="tchfx";d.textContent=ch;d.style.color=col;d.style.fontSize=size+"px";
          d.style.left=(r.left-s.left+r.width*(.2+Math.random()*.6))+"px";
          d.style.top=(r.top-s.top+r.height*(.02+Math.random()*.14))+"px";
          stage.appendChild(d);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},1600)}
          function hearts(n){for(var i=0;i<n;i++)(function(k){setTimeout(function(){spawn(H,"#ff7ab6",26+Math.random()*14)},k*230)})(i)}
          function clear(){clearTimeout(hold);clearInterval(petI);petI=0;purrOff();lean(null);ears(null,null)}
          function restore(){
          clear();
          if(!active())return;
          Face.set(state()==="listen"?"dengar":"netral")}
          function back(ms){clearTimeout(hold);hold=setTimeout(restore,ms)}
          function reactQ(){
          clear();Face.set("mikir");lean(9);ears(9,-3);blip();spawn("?","#8fc1ff",40);back(1600)}
          function reactLove(){
          clear();Face.set("cinta");lean(-7);ears(-4,4);purrOn();hearts(4);
          hold=setTimeout(function(){purrOff()},1300);back(2400)}
          function setMute(){var b=$("vMute");if(b&&!b.classList.contains("off")){b.click();muted=true}else muted=false}
          function unMute(){var b=$("vMute");if(muted&&active()&&b&&b.classList.contains("off"))b.click();muted=false}
          function reactAngry(){
          var now=Date.now();
          if(now-lastAng>25000)ang=0;
          ang++;lastAng=now;
          var line=ang===1?L1:L2,fin=false;
          busy=now+15000;
          clear();setMute();
          Face.set("marah");ears(-10,10);
          $("vStat").textContent="Hmph!";$("vTxt").textContent=line;
          grr();spawn("!","#ff5a5a",44);setTimeout(function(){spawn("!","#ff5a5a",34)},180);setTimeout(function(){spawn("!","#ff5a5a",40)},330);
          try{hd.animate([{translate:"0 0"},{translate:"-10px 0"},{translate:"10px 0"},{translate:"-8px 0"},{translate:"8px 0"},{translate:"-4px 0"},{translate:"0 0"}],{duration:650})}catch(e){}
          function done(){
          if(fin)return;fin=true;
          try{Face.speaking(false)}catch(e){}
          unMute();busy=Date.now()+700;
          setTimeout(function(){if(active()){restore();$("vTxt").textContent=""}},500)}
          var ok=false;
          try{ok=TTS.speak(line,{robot:true,start:function(){Face.speaking(true)},word:function(){Face.kick()},end:done})}catch(e){}
          setTimeout(done,12000)}
          function tap(){
          var now=Date.now();
          if(now<busy)return;
          if(now-lastTap>600)taps=0;
          taps++;lastTap=now;
          if(taps===1)reactQ();
          else if(taps===2)reactLove();
          else{taps=0;reactAngry()}}
          function petStart(){
          clear();Face.set("cinta");ears(-4,4);purrOn();
          spawn(H,"#ff7ab6",30);
          petI=setInterval(function(){spawn(H,"#ff7ab6",24+Math.random()*14)},450)}
          function petEnd(){
          clearInterval(petI);petI=0;purrOff();
          clearTimeout(hold);hold=setTimeout(function(){if(active()){Face.set("senang");lean(null);ears(null,null);hold=setTimeout(restore,1000)}},900)}
          hd.addEventListener("pointerdown",function(e){
          if(!active())return;
          var s=state();
          if(s==="speak"||s==="think"||Date.now()<busy){down=null;return}
          down={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,t:Date.now(),len:0,pet:false};
          ctx();
          try{hd.setPointerCapture(e.pointerId)}catch(x){}});
          hd.addEventListener("pointermove",function(e){
          if(!down)return;
          down.len+=Math.abs(e.clientX-down.px)+Math.abs(e.clientY-down.py);
          down.px=e.clientX;down.py=e.clientY;
          if(!down.pet&&down.len>36){down.pet=true;taps=0;petStart()}
          if(down.pet){var d=(e.clientX-down.x)/5;lean(d<-9?-9:(d>9?9:d))}});
          function up(e,cancel){
          if(!down)return;
          var d=down;down=null;
          if(d.pet){petEnd();return}
          if(!cancel&&Date.now()-d.t<500&&d.len<20)tap()}
          hd.addEventListener("pointerup",function(e){up(e,false)});
          hd.addEventListener("pointercancel",function(e){up(e,true)});
          hd.addEventListener("click",function(e){
          var s=state();
          if(s==="speak"||s==="think")return;
          e.stopPropagation()},true);
          })();
          </script>`);

ADDON.push(`<script>
            (function(){
            var dr=$("drawer");
            if(!dr)return;
            var st=document.createElement("style");
            st.textContent=
            ".capin{flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px 8px 12px}"
            +".capin textarea{order:1;flex:0 0 100%;padding:8px 4px 4px;height:40px}"
            +".capin #plus{order:2;margin-right:auto;width:40px;height:40px;background:var(--field)}"
            +".capin .slot{order:3;width:40px;height:40px}"
            +".capin #vbtn{order:4;width:40px;height:40px}"
            +".capin .slot .ib{border-radius:50%}"
            +".capin #mic{background:var(--field)}"
            +"#modeTag{display:none;align-items:center;gap:6px;margin:0 4px 8px;padding:4px 6px 4px 12px;border-radius:99px;border:1px solid var(--line);background:var(--field);font-size:12.5px;width:max-content;max-width:100%}"
            +"#modeTag.on{display:flex}"
            +"#modeTag button{width:24px;height:24px;border:0;border-radius:50%;background:var(--hov);color:inherit;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}"
            +"#modeTag svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}"
            +".nav{background:var(--field);border:1px solid var(--line);border-radius:20px;padding:5px;margin:2px 0 10px;flex:none}"
            +".nav .ni{display:flex;align-items:center;gap:14px;width:100%;padding:10px 12px;border:0;background:transparent;color:inherit;font:inherit;font-size:15.5px;font-weight:650;border-radius:14px;text-align:left;cursor:pointer;transition:background .2s,transform .3s cubic-bezier(.34,1.7,.5,1)}"
            +".nav .ni:active{transform:scale(.97)}"
            +".nav .ni.on{background:var(--hov)}"
            +".nav .ni svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"
            +".nav .ni em{margin-left:auto;font-style:normal;font-size:11px;font-weight:600;color:#6ea2ff;border:1px solid rgba(110,162,255,.5);border-radius:99px;padding:1px 8px}"
            +".nav .nsep{height:1px;background:var(--line);margin:4px 10px}"
            +"#pan{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto}"
            +"#pan::-webkit-scrollbar{width:0}"
            +".pn{display:none;flex-direction:column;min-height:0;flex:1}"
            +".pn.on{display:flex}"
            +"#pHist #hist{flex:1;min-height:80px}"
            +"#pProf .dh{padding:4px 4px 10px}"
            +"#pProf #logout{margin-top:4px}";
            document.head.appendChild(st);
            var IC={
            home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
            chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
            voice:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
            vision:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="M21 16l-5-5-9 9"/>',
            docs:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 9h6M9 13h6M9 17h3"/>',
            code:'<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
            learn:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5M22 9v6"/>',
            hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
            set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
            user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'};
            var ITEMS=[
            ["home","Beranda"],["chat","AI Chat"],["voice","AI Voice"],["vision","AI Vision"],["docs","AI Documents"],["code","AI Code"],["learn","AI Learning"],
            null,["hist","Riwayat"],["set","Pengaturan"],["user","Profil"]];
            var nav=document.createElement("div");nav.className="nav";
            var btn={};
            ITEMS.forEach(function(it){
            if(!it){var s=document.createElement("div");s.className="nsep";nav.appendChild(s);return}
            var b=document.createElement("button");b.type="button";b.className="ni rip";
            b.innerHTML='<svg viewBox="0 0 24 24">'+IC[it[0]]+'</svg>'+it[1];
            b.setAttribute("data-k",it[0]);nav.appendChild(b);btn[it[0]]=b});
            var dh=dr.querySelector(".dh"),qb=dr.querySelector(".qbox"),dn=$("dNew"),sect=dr.querySelector(".sect"),hist=$("hist"),foot=dr.querySelector(".foot"),lo=$("logout"),card=dr.querySelector(".set");
            var pan=document.createElement("div");pan.id="pan";
            function mk(id){var d=document.createElement("div");d.id=id;d.className="pn";pan.appendChild(d);return d}
            var pH=mk("pHist"),pS=mk("pSet"),pP=mk("pProf");
            if(sect)pH.appendChild(sect);pH.appendChild(hist);
            if(dh)pP.appendChild(dh);if(qb)pP.appendChild(qb);pP.appendChild(lo);
            if(card)pS.appendChild(card);else if(foot)pS.appendChild(foot);
            if(dn)dn.style.display="none";
            if(foot&&card)foot.style.display="none";
            dr.insertBefore(nav,dr.firstChild);dr.appendChild(pan);
            var cur="hist";
            function panel(k){
            cur=k;
            pH.classList.toggle("on",k==="hist");pS.classList.toggle("on",k==="set");pP.classList.toggle("on",k==="prof");
            btn.hist.classList.toggle("on",k==="hist");btn.set.classList.toggle("on",k==="set");btn.user.classList.toggle("on",k==="prof");
            if(k==="hist"){try{renderHist()}catch(e){}}
            if(k==="prof"){try{refreshQuota()}catch(e){}}}
            panel("hist");
            var MODE=null,NAME={kode:"Kode",belajar:"Belajar"};
            var PRE={
            kode:"Kamu sedang dalam Mode Kode. Jawab sebagai asisten pemrograman: beri kode yang lengkap dan bisa dijalankan di dalam blok kode, jelaskan singkat dalam bahasa Indonesia, dan sebutkan asumsi jika ada. Pertanyaan pengguna: ",
            belajar:"Kamu sedang dalam Mode Belajar. Jelaskan seperti guru yang sabar: langkah demi langkah, beri contoh sederhana, lalu tutup dengan satu pertanyaan latihan singkat. Gunakan bahasa Indonesia yang mudah dipahami. Pertanyaan pengguna: "};
            var tag=document.createElement("div");tag.id="modeTag";
            tag.innerHTML='<span></span><button type="button" aria-label="Matikan mode"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
            var di=dr.ownerDocument.querySelector(".dockin"),chips=$("chips");
            if(di&&chips)di.insertBefore(tag,chips);
            function setMode(m){
            MODE=m;
            tag.classList.toggle("on",!!m);
            if(m)tag.querySelector("span").textContent="Mode "+NAME[m];
            var o=btn.code.querySelector("em"),o2=btn.learn.querySelector("em");
            if(o)o.remove();if(o2)o2.remove();
            if(m==="kode")btn.code.insertAdjacentHTML("beforeend","<em>aktif</em>");
            if(m==="belajar")btn.learn.insertAdjacentHTML("beforeend","<em>aktif</em>")}
            tag.querySelector("button").onclick=function(){setMode(null);toast("Mode dimatikan")};
            var of=window.fetch;
            window.fetch=function(u,o){
            try{
            if(MODE&&String(u).indexOf("/api/chat")>-1&&o&&typeof o.body==="string"){
            var b=JSON.parse(o.body);
            if(b&&!b.voice&&typeof b.message==="string"){b.message=PRE[MODE]+b.message;o=Object.assign({},o,{body:JSON.stringify(b)})}}}catch(e){}
            return of.call(this,u,o)};
            nav.addEventListener("click",function(e){
            var b=e.target.closest(".ni");if(!b)return;
            var k=b.getAttribute("data-k");
            if(k==="hist"||k==="set"||k==="user"){panel(k==="user"?"prof":k);return}
            if(k==="home"){setMode(null);closeDrawer();newChat();return}
            if(k==="chat"){setMode(null);closeDrawer();setTimeout(function(){ta.focus()},300);return}
            if(k==="voice"){closeDrawer();$("vbtn").click();return}
            if(k==="vision"){$("fImg").click();closeDrawer();toast("Pilih foto yang mau dianalisis");return}
            if(k==="docs"){$("fDoc").click();closeDrawer();toast("Pilih file yang mau dibaca");return}
            if(k==="code"){setMode("kode");closeDrawer();toast("Mode Kode aktif");setTimeout(function(){ta.focus()},300);return}
            if(k==="learn"){setMode("belajar");closeDrawer();toast("Mode Belajar aktif");setTimeout(function(){ta.focus()},300);return}});
            })();
            </script>`);

ADDON.push(`<script>
              (function(){
              var of=window.fetch,last=null,lastSt=0;
              function fake(st,msg,detail){
              lastSt=st;
              return new Response(JSON.stringify({error:msg,detail:detail||""}),{status:st,headers:{"Content-Type":"application/json"}})}
              var MSG_DOWN="Layanan AI sedang tidak tersedia. Riwayat, pengaturan, dan akunmu tetap bisa dipakai. Coba lagi sebentar lagi.";
              window.fetch=async function(u,o){
              if(!(String(u).indexOf("/api/chat")>-1&&o&&typeof o.body==="string"))return of.call(this,u,o);
              last={o:o};
              lastSt=0;
              try{last.raw=JSON.parse(o.body)}catch(e){}
              if(navigator.onLine===false)return fake(503,"Kamu sedang offline. Cek koneksi internet, lalu coba lagi.");
              var ac=new AbortController(),to=setTimeout(function(){ac.abort()},60000);
              try{
              var r=await of.call(this,u,Object.assign({},o,{signal:ac.signal}));
              clearTimeout(to);
              if(r.ok||r.status===429||r.status===400)return r;
              var d={};try{d=await r.clone().json()}catch(e){}
              if(r.status===401)return fake(401,"Sesi login habis. Silakan keluar lalu masuk lagi.",d.detail);
              if(r.status===413)return fake(413,"Lampiran terlalu besar. Coba file yang lebih kecil.",d.detail);
              if(d.error&&String(d.error).indexOf("Lampiran")>-1)return fake(r.status,d.error,d.detail);
              return fake(r.status,MSG_DOWN,d.detail)
              }catch(e){
              clearTimeout(to);
              if(e&&e.name==="AbortError")return fake(504,"Jawaban terlalu lama. Coba lagi, atau buat pertanyaannya lebih singkat.");
              return fake(503,"Koneksi terputus. Cek internetmu, lalu coba lagi.")}};
              var css=document.createElement("style");
              css.textContent=".rt{margin-top:10px;display:flex;width:max-content;align-items:center;gap:6px;padding:7px 14px;border-radius:99px;border:1px solid var(--line);background:var(--field);color:inherit;font:inherit;font-size:13px;cursor:pointer}.rt:disabled{opacity:.5}";
              document.head.appendChild(css);
              function addRetry(w){
              var b=w.querySelector(".m.err");
              if(!b||b.querySelector(".rt")||!last||!last.raw||last.raw.voice===true)return;
              if(lastSt!==500&&lastSt!==502&&lastSt!==503&&lastSt!==504)return;
              var st=lastSt,snap=last,btn=document.createElement("button");
              btn.type="button";btn.className="rt rip";btn.textContent="Coba lagi";
              btn.onclick=async function(){
              if(S.busy)return;
              btn.disabled=true;S.busy=true;showTyping();
              var d={},ok=false;
              try{
              var t=await token();
              if(!t){hideTyping();S.busy=false;go("auth");return}
              var init=Object.assign({},snap.o,{headers:{"Content-Type":"application/json",Authorization:"Bearer "+t}});
              var r=await window.fetch("/api/chat",init);
              try{d=await r.json()}catch(e){}
              ok=r.ok}catch(e){}
              hideTyping();S.busy=false;
              if(!ok){btn.disabled=false;toast(d.error||"Masih belum berhasil. Coba lagi sebentar lagi.");return}
              w.remove();
              var pe=parseEmo(d.reply);
              addMsg("a",pe.text,{reveal:true});
              S.msgs.push({role:"user",content:snap.raw.message},{role:"assistant",content:pe.text});
              try{store.add(S.conv,"assistant",pe.text)}catch(e){}
              setQuota(d.used,d.limit);renderHist()};
              b.appendChild(btn)}
              var inner=$("inner");
              if(inner)new MutationObserver(function(ms){
              ms.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,function(n){if(n.nodeType===1&&n.classList.contains("mw")&&n.classList.contains("a"))addRetry(n)})})}).observe(inner,{childList:true});
              window.addEventListener("offline",function(){toast("Kamu sedang offline")});
              window.addEventListener("online",function(){toast("Kembali online")});
              })();
              </script>`);
