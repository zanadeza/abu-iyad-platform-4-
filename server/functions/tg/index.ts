// تيليجرام: تنبيهات للمسؤول، ونشر المنشورات الجديدة بالقناة والمجموعة بعد ما تنزل على الموقع.
const env = (k) => Deno.env.get(k) || "";
const KEY = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || ""; } catch { return ""; } })() || env("SUPABASE_SERVICE_ROLE_KEY");
const SVC = KEY.startsWith("sb_") ? { apikey: KEY } : { apikey: KEY, Authorization: "Bearer " + KEY };
const SITE = env("SITE_URL") || "https://abuiyad1.com", API = env("TG_API") || "https://api.telegram.org", TOKEN = () => env("TG_TOKEN").trim();
const ORIGINS = (env("SITE_ORIGINS") || "https://abuiyad1.com,https://www.abuiyad1.com").split(",");
class Bad extends Error { constructor(c, s = 400) { super(c); this.status = s; } }
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function rpc(fn, args = {}) {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...SVC, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Bad("db", 502); const t = await r.text(); return t ? JSON.parse(t) : null;
}
// الرد دايماً {ok, result | description}. المفتاح ما بيطلع بأي رسالة خطأ.
async function tg(m, b = {}) {
  try { const r = await fetch(`${API}/bot${TOKEN()}/${m}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b), signal: AbortSignal.timeout(15000) }); return await r.json(); }
  catch { return { ok: false, error_code: 0, description: "network" }; }
}
async function owner(req) {
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) throw new Bad("login", 401);
  const r = await fetch(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey: KEY, Authorization: "Bearer " + jwt } });
  if (!r.ok) throw new Bad("login", 401); const u = await r.json(); const p = u?.id && await rpc("svc_who", { p_uid: u.id }); if (!p) throw new Bad("login", 401);
  if (p.blocked || p.role !== "owner") throw new Bad("forbidden", 403);
}
async function send(m) {
  const kb = m.url ? { reply_markup: { inline_keyboard: [[{ text: m.label || "افتح", url: m.url }]] } } : {}, base = { chat_id: m.chat, parse_mode: "HTML", ...kb };
  if (m.img) { const r = await tg("sendPhoto", { ...base, photo: m.img, caption: m.text }); if (r.ok || r.error_code !== 400 || r.parameters?.migrate_to_chat_id) return r; }
  return tg("sendMessage", { ...base, text: m.text, link_preview_options: m.img ? { url: m.url, prefer_large_media: true, show_above_text: true } : { is_disabled: true } });
}
async function drain() {
  let n = 0;
  for (const m of await rpc("svc_tg_take")) {
    const r = await send(m), mv = r.parameters?.migrate_to_chat_id;
    if (mv) await rpc("svc_tg_move", { p_old: m.chat, p_new: String(mv) });
    await rpc("svc_tg_done", { p_id: m.id, p_err: r.ok ? "" : String(r.description || "error"), p_wait: mv ? 1 : r.parameters?.retry_after || 0 }); if (r.ok) n++;
  }
  return n;
}
async function posts(conf) {
  const r = await fetch(`${SITE}/assets/new.json?t=${Date.now()}`, { signal: AbortSignal.timeout(10000) }); if (!r.ok) return 0;
  const t = await r.text(), v = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].slice(0, 8).join("."); if (v === conf.new_v) return 0;
  const j = JSON.parse(t); if (!Array.isArray(j.ids) || j.ids.length < 20) return 0; // ملف ناقص = لا نلمس شي
  const n = await rpc("svc_tg_posts", { p_ids: j.ids, p_new: j.posts.map((p) => ({ i: p.i, q: p.q, g: p.g || "", u: `${SITE}/${p.i}/?f=tg`, text: `<b>${esc(p.t)}</b>${p.d ? "\n\n" + esc(p.d) : ""}` })) });
  await rpc("svc_tg_conf", { p_k: "new_v", p_v: v }); return n;
}
// بيقرأ مين ضاف البوت. ما بنقبل إلا الرمز المؤقت أو حساب المسؤول المربوط نفسه.
async function check() {
  const st = await rpc("svc_tg_state"), [code, exp] = (st.conf.tg_code || "").split("|"), live = code && Date.now() < +exp; let me = st.chats.find((c) => c.kind === "me")?.chat, off = +(st.conf.tg_off || 0); const got = [];
  for (let i = 0; i < 5; i++) {
    const r = await tg("getUpdates", { offset: off, limit: 100, timeout: 0, allowed_updates: ["message", "my_chat_member"] }); if (!r.ok) throw new Bad(r.error_code === 409 ? "tg_busy" : r.error_code === 401 || r.error_code === 404 ? "tg_token" : "tg_net", 502);
    for (const u of r.result) {
      off = u.update_id + 1; const m = u.message, c = m?.chat || u.my_chat_member?.chat; if (!c) continue;
      const hit = live && /^\/start(?:@\w+)?\s+(\S+)$/.exec(m?.text || "")?.[1] === code, add = async (kind, title) => { await rpc("svc_tg_chat", { p_chat: String(c.id), p_kind: kind, p_title: title }); got.push(kind); };
      if (hit && c.type === "private") { me = String(c.id); await add("me", [c.first_name, c.last_name].filter(Boolean).join(" ")); continue; }
      if (hit && /group$/.test(c.type)) { await add("group", c.title); continue; }
      const cm = u.my_chat_member; if (!cm) { if (m?.migrate_to_chat_id) await rpc("svc_tg_move", { p_old: String(c.id), p_new: String(m.migrate_to_chat_id) }); continue; }
      const s = cm.new_chat_member?.status; if (/^(left|kicked)$/.test(s)) { await rpc("svc_tg_chat", { p_chat: String(c.id), p_kind: "drop", p_title: "" }); continue; }
      if (me && String(cm.from?.id) === me) { if (c.type === "channel" && s === "administrator") await add("channel", c.title); else if (/group$/.test(c.type)) await add("group", c.title); }
    }
    await rpc("svc_tg_conf", { p_k: "tg_off", p_v: String(off) }); if (r.result.length < 100) break;
  }
  // المجموعة المربوطة بالقناة بيوصلها المنشور لحاله، فما بنبعته مرتين
  const now = (await rpc("svc_tg_state")).chats; let twin = "";
  for (const c of now.filter((c) => c.kind === "channel")) { const l = (await tg("getChat", { chat_id: c.chat })).result?.linked_chat_id, g = l && now.find((x) => x.chat === String(l)); if (g) { await rpc("svc_tg_chat", { p_chat: g.chat, p_kind: "toggle", p_title: "", p_on: false }); twin = g.title; } }
  return { got, twin };
}
async function status() {
  if (!TOKEN()) return { step: "token" }; const b = await tg("getMe"); if (!b.ok) return { step: "token", bad: b.error_code ? 1 : 2 };
  const s = await rpc("svc_tg_state"); return { step: "ok", bot: b.result.username, chats: s.chats, bad: s.bad || "" };
}
const act = {
  status,
  async link() {
    const b = await tg("getMe"); if (!b.ok) throw new Bad("tg_token", 502); const c = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
    await rpc("svc_tg_conf", { p_k: "tg_code", p_v: `${c}|${Date.now() + 20 * 6e4}` }); const u = "https://t.me/" + b.result.username;
    return { me: `${u}?start=${c}`, group: `${u}?startgroup=${c}`, channel: `${u}?startchannel&admin=post_messages` };
  },
  async check() { const r = await check(); return { ...r, ...(await status()) }; },
  async toggle(d) { await rpc("svc_tg_chat", { p_chat: num(d.chat), p_kind: "toggle", p_title: "", p_on: !!d.on }); return status(); },
  async drop(d) { const c = num(d.chat); if (+c < 0) await tg("leaveChat", { chat_id: c }); await rpc("svc_tg_chat", { p_chat: c, p_kind: "drop", p_title: "" }); return status(); },
  async mute(d) { if (!(d.id > 0 && d.id < 1e5)) throw new Bad("forbidden"); await rpc("svc_tg_mute", { p_id: d.id | 0 }); return { ok: true }; },
  async test(d) { const r = await send({ chat: num(d.chat), text: "✅ البوت مربوط وشغّال مع <b>منصة أبو إياد</b>", url: SITE, label: "افتح الموقع" }); if (!r.ok) throw new Bad(r.error_code === 403 || r.error_code === 400 ? "tg_rights" : "tg_net", 502); return { ok: true }; },
};
const num = (c) => { if (!/^-?\d{3,20}$/.test(String(c))) throw new Bad("forbidden"); return String(c); };
Deno.serve(async (req) => {
  const o = req.headers.get("Origin") || "", H = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST", Vary: "Origin", "Content-Type": "application/json; charset=utf-8" };
  if (req.method === "OPTIONS") return new Response(null, { headers: H }); const out = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: H });
  try {
    if (req.method !== "POST") throw new Bad("method", 405); let d; try { d = await req.json(); } catch { throw new Bad("bad_json"); }
    if (d?.action === "tick") {
      const k = req.headers.get("x-tg-key") || ""; if (k.length < 40) throw new Bad("forbidden", 403); const s = await rpc("svc_tg_state"); if (k !== s.conf.tg_key) throw new Bad("forbidden", 403);
      let n = 0; try { n = await posts(s.conf); } catch (e) { console.error("posts", e.message); } return out({ queued: n, sent: TOKEN() ? await drain() : 0 });
    }
    if (!d || !Object.hasOwn(act, d.action)) throw new Bad("bad_action"); await owner(req); return out(await act[d.action](d));
  } catch (e) { if (!(e instanceof Bad)) console.error(e.message); return out({ error: e instanceof Bad ? e.message : "server" }, e.status || 500); }
});
