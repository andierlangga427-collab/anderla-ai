// Suara otomatis selalu menyala
ADDON.push(`<style id="lk77css">
                                          .lk77{position:absolute;left:0;right:0;top:0;bottom:0;z-index:5;background:transparent;cursor:default}
                                          .prr.lk77w{position:relative}
                                          .lk77t{display:block;font-size:11.5px;color:var(--muted);margin-top:2px}
                                          </style><script>
                                          (function(){
                                          if(window.__lk77)return;window.__lk77=1;
                                          var KEY="anderla:autoread";
                                          function g(i){return document.getElementById(i)}
                                          var lama="1";
                                          try{lama=localStorage.getItem(KEY);localStorage.setItem(KEY,"1")}catch(e){}
                                          if(lama==="0"){
                                          var sudah=false;
                                          try{sudah=sessionStorage.getItem("lk77r")==="1";sessionStorage.setItem("lk77r","1")}catch(e){}
                                          if(!sudah){setTimeout(function(){location.reload()},50)}}
                                          var tm=0;
                                          function toast(t){
                                          var o=g("tt75");
                                          if(!o){o=document.createElement("div");o.id="tt75";o.className="tt75";document.body.appendChild(o)}
                                          o.textContent=t;o.classList.add("on");
                                          clearTimeout(tm);tm=setTimeout(function(){o.classList.remove("on")},2600)}
                                          function kunci(){
                                          var p=g("prSw");if(!p)return false;
                                          var row=p.closest(".prr");if(!row)return false;
                                          if(row.querySelector(".lk77"))return true;
                                          row.classList.add("lk77w");
                                          var sp=row.querySelector("span");
                                          if(sp){var k=document.createElement("small");k.className="lk77t";k.textContent="Selalu aktif";sp.appendChild(k)}
                                          var o=document.createElement("div");o.className="lk77";
                                          o.onclick=function(e){e.preventDefault();e.stopPropagation();toast("Suara otomatis selalu aktif")};
                                          row.appendChild(o);
                                          p.setAttribute("aria-checked","true");
                                          return true}
                                          function jaga(){
                                          try{if(localStorage.getItem(KEY)!=="1")localStorage.setItem(KEY,"1")}catch(e){}
                                          var p=g("prSw");if(p)p.setAttribute("aria-checked","true")}
                                          document.addEventListener("prf:open",function(){setTimeout(function(){kunci();jaga()},0)});
                                          var c=0,iv=setInterval(function(){c++;kunci();jaga();if(c>40)clearInterval(iv)},500);
                                          })();
                                          </script>`);
