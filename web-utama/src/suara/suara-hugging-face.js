// Suara cadangan Hugging Face
(function () {
  const P = [
    [
      "async function gFetch(txt){",
      'async function hf100(t,txt){return fetch("/api/tts",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({engine:"hf",text:txt,gender:S.eng==="m"?"male":"female"})})}async function gFetch(txt){',
    ],
    [
      'if(!r.ok)throw new Error("tts "+r.status);',
      'if(!r.ok){var r2=null;try{r2=await hf100(t,txt)}catch(e2){}if(!r2||!r2.ok)throw new Error("tts "+r.status+"/"+(r2?r2.status:0));r=r2}',
    ],
  ];
  let hit = false;
  for (let i = 0; i < ADDON.length; i++) {
    const s = ADDON[i];
    if (typeof s !== "string" || s.indexOf("window.__vc=1;") < 0 || s.indexOf("hf100(") >= 0) continue;
    if (!P.every((x) => s.split(x[0]).length === 2)) continue;
    let o = s;
    for (const x of P) o = o.split(x[0]).join(x[1]);
    ADDON[i] = o;
    hit = true;
  }
  if (!hit && !ADDON.some((s) => typeof s === "string" && s.indexOf("hf100(") >= 0))
    ADDON.push("<script>console.warn('langkah100b gagal: kode suara langkah 55 tidak ditemukan')</script>");
})();
