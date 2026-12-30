// إشعارات الجوال (Web Push). الإشعار بينبعت فاضي، والجهاز نفسه بيقرأ آخر المنشورات من الموقع ويختار حسب مواضيع صاحبه.
const env = (k) => Deno.env.get(k) || "";
const KEY = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || ""; } catch { return ""; } })() || env("SUPABASE_SERVICE_ROLE_KEY");
const SVC = KEY.startsWith("sb_") ? { apikey: KEY } : { apikey: KEY, Authorization: "Bearer " + KEY };
const SITE = env("SITE_URL") || "https://abuiyad1.com";
const ORIGINS = (env("SITE_ORIGINS") || "https://abuiyad1.com,https://www.abuiyad1.com").split(",");
const TOPICS = new Set(["aid", "grants", "nursing", "edu", "news", "unis"]);
const HOSTS = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];
class Bad extends Error { constructor(c, s = 400) { super(c); this.status = s; } }
async function rpc(fn, args = {}) {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...SVC, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) { console.error("db", fn, r.status); throw new Bad("db", 502); } const t = await r.text(); return t ? JSON.parse(t) : null;
}
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const str = (o) => b64(new TextEncoder().encode(JSON.stringify(o)));
const ALG = { name: "ECDSA", namedCurve: "P-256" };
let vk = null;
async function vapid() {
  if (vk) return vk;
  let k = await rpc("svc_push_key");
  if (!k) { const p = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]); k = await rpc("svc_push_key", { p_new: { pub: b64(await crypto.subtle.exportKey("raw", p.publicKey)), jwk: await crypto.subtle.exportKey("jwk", p.privateKey) } }); }
  return vk = { pub: k.pub, key: await crypto.subtle.importKey("jwk", k.jwk, ALG, false, ["sign"]) };
}
const jw = new Map();
async function auth(aud) {
  const c = jw.get(aud); if (c && c.t > Date.now()) return c.v; const { pub, key } = await vapid();
  const h = str({ typ: "JWT", alg: "ES256" }) + "." + str({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE + "/contact/" });
  const v = `vapid t=${h}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(h)))}, k=${pub}`;
  jw.set(aud, { v, t: Date.now() + 36e5 }); return v;
}
function endpoint(e) { let u; try { u = new URL(String(e || "")); } catch { throw new Bad("ep"); } if (u.protocol !== "https:" || u.port || u.username || u.href.length > 700 || !HOSTS.some((h) => h.test(u.hostname))) throw new Bad("ep"); return u.href; }
async function send(eps) {
  const ok = [], dead = [], err = []; let i = 0;
  await Promise.all(Array.from({ length: 20 }, async () => {
    while (i < eps.length) {
      const e = eps[i++];
      try {
        const r = await fetch(e, { method: "POST", redirect: "manual", headers: { TTL: "43200", Urgency: "normal", Topic: "news", Authorization: await auth(new URL(e).origin), "Content-Length": "0" }, signal: AbortSignal.timeout(9000) });
        await r.body?.cancel(); if (r.ok) ok.push(e); else if (r.status === 404 || r.status === 410) dead.push(e); else { console.error("push", new URL(e).hostname, r.status); err.push(e); }
      } catch { err.push(e); }
    }
  }));
  if (eps.length) await rpc("svc_push_mark", { p_ok: ok, p_dead: dead, p_err: err }); return { ok: ok.length, dead: dead.length, err: err.length };
}
async function run(d, req) {
  if (d.action === "tick") {
    const st = await rpc("svc_tg_state"); if (!st?.conf?.tg_key || req.headers.get("x-tg-key") !== st.conf.tg_key) throw new Bad("no", 403);
    const r = await fetch(SITE + "/assets/push.json", { signal: AbortSignal.timeout(9000) }); let n = 0;
    if (r.ok) { const j = await r.json(); n = await rpc("svc_push_tick", { p_items: (j.p || []).slice(0, 60).map((p) => ({ i: p.i, k: p.k })) }); }
    return { waiting: n, ...(n ? await send(await rpc("svc_push_take", { p_n: 400 })) : {}) };
  }
  if (d.action === "key") return { key: (await vapid()).pub };
  const ep = endpoint(d.ep);
  if (d.action === "sub") { const t = Array.isArray(d.topics) ? [...new Set(d.topics)].filter((x) => TOPICS.has(x)) : []; if (!await rpc("svc_push_sub", { p_ep: ep, p_topics: t })) throw new Bad("full", 503); return { ok: 1 }; }
  if (d.action === "off") { await rpc("svc_push_off", { p_ep: ep }); return { ok: 1 }; }
  if (d.action === "remind") { const days = (Array.isArray(d.days) ? d.days : []).slice(0, 4).filter((x) => /^20\d\d-\d\d-\d\d$/.test(x)); if (!Number.isInteger(d.page)) throw new Bad("page"); return { ok: await rpc("svc_push_remind", { p_ep: ep, p_page: d.page, p_days: days }) ? 1 : 0 }; }
  throw new Bad("action");
}
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", h = { "Content-Type": "application/json", "Vary": "Origin", ...(ORIGINS.includes(o) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400" } : {}) };
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  try {
    if (req.method !== "POST") throw new Bad("method", 405); const t = await req.text(); if (t.length > 4000) throw new Bad("size"); const d = JSON.parse(t);
    if (d.action !== "tick" && !ORIGINS.includes(o)) throw new Bad("origin", 403);
    return new Response(JSON.stringify(await run(d, req)), { headers: h });
  } catch (e) { return new Response(JSON.stringify({ error: e instanceof Bad ? e.message : "bad" }), { status: e.status || 400, headers: h }); }
});
