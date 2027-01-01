// نسخة احتياطية أسبوعية: ملف JSON على محادثة المسؤول الخاصة مع البوت. بدون كلمات سر ولا مفاتيح.
const env = (k) => Deno.env.get(k) || "";
const KEY = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || ""; } catch { return ""; } })() || env("SUPABASE_SERVICE_ROLE_KEY");
const SVC = KEY.startsWith("sb_") ? { apikey: KEY } : { apikey: KEY, Authorization: "Bearer " + KEY };
async function rpc(fn, args = {}) {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...SVC, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error("db"); const t = await r.text(); return t ? JSON.parse(t) : null;
}
const out = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  try {
    const k = req.headers.get("x-tg-key") || ""; if (req.method !== "POST" || k.length < 40) return out({ error: "forbidden" }, 403);
    const s = await rpc("svc_tg_state"); if (k !== s.conf.tg_key) return out({ error: "forbidden" }, 403);
    const me = s.chats.find((c) => c.kind === "me")?.chat; if (!me) return out({ error: "no_chat" }, 409);
    const d = await rpc("svc_backup"), day = new Date().toISOString().slice(0, 10), n = (x) => (x || []).length;
    let b = new Blob([JSON.stringify(d, null, 1)], { type: "application/json" }), name = `abuiyad1-backup-${day}.json`;
    if (b.size > 4e7) { b = await new Response(b.stream().pipeThrough(new CompressionStream("gzip"))).blob(); name += ".gz"; }
    const f = new FormData(); f.set("chat_id", String(me)); f.set("document", b, name);
    f.set("caption", `🗄 النسخة الاحتياطية الأسبوعية\n${n(d.users)} حساب، ${n(d.sites)} موقع، ${n(d.site_msgs)} طلب ورسالة.\nفيها إيميلات المستخدمين، فلا تبعتها لحدا.`);
    const r = await fetch(`https://api.telegram.org/bot${env("TG_TOKEN").trim()}/sendDocument`, { method: "POST", body: f, signal: AbortSignal.timeout(60000) }).then((x) => x.json()).catch(() => ({ ok: false }));
    if (!r.ok) return out({ error: "tg", code: r.error_code || 0 }, 502);
    await rpc("svc_tg_conf", { p_k: "bk_last", p_v: day }); return out({ ok: true, size: b.size });
  } catch { return out({ error: "server" }, 500); }
});
