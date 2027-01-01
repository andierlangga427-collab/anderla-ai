// Tombol grup
// Link grup disimpan sebagai Secret: WA_IT, WA_SECURITY, WA_CS, WA_MEMBER, WA_GENERAL, WA_PENGUMUMAN
if (!globalThis.__h129) {
  globalThis.__h129 = 1;
  {
    const G129 = [
      ["TIM IT ANDERLA", "WA_IT"],
      ["TIM SECURITY ANDERLA", "WA_SECURITY"],
      ["CONTUMER SERVICE", "WA_CS"],
      ["ANDERLA MEMBER/TIM", "WA_MEMBER"],
      ["General", "WA_GENERAL"],
      ["Pengumuman", "WA_PENGUMUMAN"],
    ];

    const H_STAFF9 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const res = await H_STAFF9(request, env, url, boss);
      // Link hanya dikirim setelah kunci admin lolos (status 200)
      if (!boss || url.pathname !== "/api/boss/semua" || res.status !== 200) return res;
      const d = await res.json();
      /** @type {any} */
      const wa = {};
      for (const [nama, v] of G129) {
        const link = String(env[v] || "").trim();
        if (/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,80}\/?(\?[A-Za-z0-9=&_.-]*)?$/.test(link))
          wa[nama] = link;
      }
      d.wa = wa;
      return json(d);
    };

    const JS129 =
      "(function(){var L={},P='';var f=window.fetch.bind(window);" +
      "window.fetch=function(u,o){return f(u,o).then(function(r){if(String(u).indexOf('/api/boss/semua')<0||!r.ok)return r;return r.clone().json().then(function(d){L=d.wa||{};return r},function(){return r})})};" +
      "var op=window.open.bind(window);window.open=function(u,t,x){if(P&&L[P]&&String(u).indexOf('https://wa.me/?text=')===0)u=L[P];P='';return op(u,t,x)};" +
      "document.addEventListener('click',function(e){var row=e.target.closest?e.target.closest('#sh .row'):null;var b=row?row.querySelector('b'):null;P=b?b.textContent:''},true);" +
      "new MutationObserver(function(){var s=document.getElementById('sh');if(!s||s.getAttribute('data-l'))return;s.setAttribute('data-l','1');var ada=0;" +
      "s.querySelectorAll('.row').forEach(function(row){var b=row.querySelector('b');if(!b||!L[b.textContent]||row.disabled)return;ada++;var m=document.createElement('span');m.className='bd s';m.textContent='Langsung ke grup';b.parentNode.appendChild(m)});" +
      "var k=s.querySelector('.sm');if(ada&&k)k.textContent='Teks otomatis disalin. Setelah grup terbuka: tekan lama di kolom ketik, pilih Tempel, lalu kirim.'" +
      "}).observe(document.body,{childList:true,subtree:true})})();";

    const H_PAGE9 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      const res = H_PAGE9(html);
      if (typeof ADMINPG !== "string" || html !== ADMINPG) return res;
      // @ts-ignore
      return res.text().then(
        (/** @type {string} */ t) =>
          new Response(
            t.replace("<script>", () => "<script>" + JS129 + "</script><script>"),
            { status: res.status, headers: res.headers },
          ),
      );
    };
  }
}
