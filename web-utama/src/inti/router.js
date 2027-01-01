// router
const HOOKS = [];

async function route(request, env, url) {
  env = withD1(env);
  {
    const lk = await launchGate(request, env, url);
    if (lk) return lk;
  }
  env = await withPlan(request, env, url);
  if (url.pathname === "/" && request.method === "GET") return seoPage(request, env);
  if (url.pathname === "/api/web" && request.method === "POST") return handleWeb3(request, env);
  if (url.pathname === "/api/tts" && request.method !== "OPTIONS") return handleTTS(request, env);
  if (url.pathname === "/api/chat" && request.method === "POST") return autoChat3(request, env);
  return BASE.fetch(request, env);
}

export default {
  async fetch(request, env, ctx) {
    env = Object.assign(Object.create(env), { CTX: ctx });
    const url = new URL(request.url);
    for (const h of HOOKS) {
      const r = await h(request, env, url);
      if (r) return r;
    }
    return route(request, env, url);
  },
};
