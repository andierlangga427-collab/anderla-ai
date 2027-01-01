// pembantu
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
function todayWITA() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
async function getUserId(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const base = env.SUPABASE_URL || "https://PROJECT-ID.supabase.co";
  const anon = env.SUPABASE_ANON_KEY || "sb_publishable_ISI_PUNYAMU";
  const res = await fetch(base + "/auth/v1/user", {
    headers: { Authorization: "Bearer " + token, apikey: anon },
  });
  if (!res.ok) return null;
  const user = await res.json();
  return user.id || null;
}
