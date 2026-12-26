// خدمة النشر: تتأكد من صلاحية المستخدم، تنظّف المنشور، وتحفظه بمستودع الموقع. بعدها الموقع يبني نفسه.
import { parse, stringify } from "npm:yaml@2.8.1";
const env = (k) => Deno.env.get(k) || "";
// المفتاح السري الجديد يروح بـ apikey بس، والقديم بالاثنين
const KEY = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default || ""; } catch { return ""; } })() || env("SUPABASE_SERVICE_ROLE_KEY");
const SVC = KEY.startsWith("sb_") ? { apikey: KEY } : { apikey: KEY, Authorization: "Bearer " + KEY };
const REPO = env("GH_REPO") || "zanadeza/abu-iyad-platform-4-", BRANCH = "main", GH = env("GH_API") || "https://api.github.com";
const ORIGINS = (env("SITE_ORIGINS") || "https://abuiyad1.com,https://www.abuiyad1.com").split(",");
const SECTIONS = ["news", "aid", "nursing", "edu", "grants", "unis", "orgs", "wallets", "books", "sims", "topup", "ai"];
const FOR = ["family", "displaced", "pregnant", "child", "gas", "tawjihi", "university", "grad", "wallet"];
const TEXT = { title: 160, org: 120, short: 60, category: 40, aid: 120, beneficiaries: 160, link_label: 60, link2_label: 60, summary: 300, tag: 30, aliases: 300, price1: 20, price3: 20, old_price: 20, price_text: 60, price_label: 60 };
class Bad extends Error { constructor(c, s = 400) { super(c); this.status = s; } }
const clean = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();
const url = (v, k) => { v = clean(v); if (!v) return ""; let u; try { u = new URL(v); } catch { throw new Bad("bad_url:" + k); } if (!/^https?:$/.test(u.protocol) || v.length > 600 || /["'<>\s\\]/.test(v)) throw new Bad("bad_url:" + k); return v; };
const day = (v, k) => { v = clean(v); if (!v) return ""; if (!/^20\d\d-\d\d-\d\d$/.test(v) || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v) throw new Bad("bad_date:" + k); return v; };
const img = (v) => { v = clean(v).replace(/^\//, ""); if (!v) return ""; if (v.includes("..") || !/^assets\/img\/[\w\u0600-\u06FF ().\-/]+\.(webp|jpe?g|png)$/i.test(v)) throw new Bad("bad_image"); return v; };
// النص: ماركداون فقط. نسمح بـ <bdi> و <br>، وأي وسم ثاني يصير نص عادي، ولا روابط برمجية.
export function body(t) {
  t = String(t ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "");
  if (t.length > 40000) throw new Bad("too_long");
  // الأقواس المعقوفة تتحول لرمز لأن الماركداون يقبل خصائص داخلها
  return unbrace(t).replace(/\{/g, "\u0001").replace(/<(?!(?:bdi|bdi dir="ltr"|\/bdi|br)>)/g, "&lt;").replace(/&(?=#|colon;|tab;|newline;)/gi, "&amp;")
    .replace(/(java|vb|live)\s*script\s*:/gi, "$1script-").replace(/\bdata\s*:(?=[^\s])/gi, "data-").replace(/\u0001/g, "&#123;").trim();
}
const unbrace = (t) => t.replace(/&#123;/g, "{");
const day0 = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Gaza" }).format(new Date());

async function gh(path, opt = {}) {
  const r = await fetch(`${GH}/repos/${REPO}/${path}`, { ...opt, headers: { Authorization: "Bearer " + env("GH_TOKEN"), Accept: "application/vnd.github+json", "User-Agent": "abuiyad-panel", "Content-Type": "application/json" } });
  if (r.status === 404 && opt.miss) return null;
  if (!r.ok) { const e = new Bad(r.status === 401 || r.status === 403 ? "github_token" : "github", 502); e.gh = r.status; throw e; }
  return r.status === 204 ? {} : r.json();
}
const un64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const read = async (p) => { const f = await gh(`contents/${p.split("/").map(encodeURIComponent).join("/")}?ref=${BRANCH}`, { miss: true }); return f ? { text: un64(f.content), sha: f.sha } : null; };
// كل التغييرات بحفظة وحدة، ونعيد المحاولة إذا الموقع كان يبني بنفس اللحظة
async function commit(msg, files) {
  for (const f of files) if (f.b64) f.sha = (await gh("git/blobs", { method: "POST", body: JSON.stringify({ content: f.b64, encoding: "base64" }) })).sha;
  const tree = files.map((f) => ({ path: f.path, mode: "100644", type: "blob", ...(f.del ? { sha: null } : f.sha ? { sha: f.sha } : { content: f.text }) }));
  for (let i = 0; ; i++) {
    const head = (await gh(`git/ref/heads/${BRANCH}`)).object.sha, base = (await gh("git/commits/" + head)).tree.sha;
    const t = await gh("git/trees", { method: "POST", body: JSON.stringify({ base_tree: base, tree }) });
    const c = await gh("git/commits", { method: "POST", body: JSON.stringify({ message: msg, tree: t.sha, parents: [head] }) });
    try { await gh(`git/refs/heads/${BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha, force: false }) }); return c.sha; }
    catch (e) { if (i >= 4 || ![409, 422].includes(e.gh)) throw e; await new Promise((r) => setTimeout(r, 400 * (i + 1))); }
  }
}
const split = (t) => { const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/.exec(t.replace(/\r\n?/g, "\n")); if (!m) throw new Bad("bad_file", 500); return [parse(m[1]) || {}, m[2]]; };
const join = (y, b) => "---\n" + stringify(y, { lineWidth: 0, defaultStringType: "QUOTE_DOUBLE", defaultKeyType: "PLAIN" }) + "---\n" + b + "\n";

async function rpc(fn, args) {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...SVC, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Bad("db", 502); const t = await r.text(); return t ? JSON.parse(t) : null;
}
async function who(req, slug) {
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) throw new Bad("login", 401);
  const r = await fetch(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey: KEY, Authorization: "Bearer " + jwt } });
  if (!r.ok) throw new Bad("login", 401); const u = await r.json(); if (!u?.id) throw new Bad("login", 401);
  const p = await rpc("svc_who", { p_uid: u.id, p_slug: slug || null }); if (!p) throw new Bad("login", 401);
  if (p.blocked) throw new Bad("blocked", 403); return { id: u.id, ...p };
}
const SLUG = /^[\w\u0600-\u06FF\u064B-\u065F().\-]{1,160}$/;
const slugOk = (s) => { if (typeof s !== "string" || !SLUG.test(s) || s.includes("..")) throw new Bad("bad_slug"); return s; };

function fields(f, old, owner) {
  const y = { ...old };
  for (const [k, n] of Object.entries(TEXT)) if (k in f) { const v = clean(f[k]); if (v.length > n) throw new Bad("too_long:" + k); v ? y[k] = v : delete y[k]; }
  for (const k of ["link", "link2"]) if (k in f) { const v = url(f[k], k); v ? y[k] = v : delete y[k]; }
  for (const k of ["close_date", "verified"]) if (k in f) { const v = day(f[k], k); v ? y[k] = v : delete y[k]; }
  for (const k of ["cover", "logo"]) if (k in f) { const v = img(f[k]); v ? y[k] = v : delete y[k]; }
  if ("section" in f) { if (!SECTIONS.includes(f.section)) throw new Bad("bad_section"); y.section = f.section; }
  if ("status" in f) { if (!["", "open", "soon", "closed"].includes(f.status || "")) throw new Bad("bad_status"); f.status ? y.status = f.status : delete y.status; }
  if ("specs" in f) { const v = [].concat(f.specs || []).map(clean).filter(Boolean); if (v.length > 20 || v.some((x) => x.length > 160)) throw new Bad("too_long:specs"); v.length ? y.specs = v : delete y.specs; }
  if ("for" in f) { const v = [].concat(f.for || []).filter((x) => FOR.includes(x)); v.length ? y.for = v : delete y.for; }
  if ("pay" in f) f.pay ? y.pay = true : delete y.pay;
  if ("buttons" in f) { const v = [].concat(f.buttons || []).map((b) => ({ label: clean(b?.label).slice(0, 80), url: url(b?.url, "buttons") })).filter((b) => b.label && b.url); if (v.length > 10) throw new Bad("too_long:buttons"); v.length ? y.buttons = v : delete y.buttons; }
  if (owner && "order" in f) { const n = parseInt(f.order); n > 0 && n < 10000 ? y.order = n : delete y.order; }
  if (!y.title || String(y.title).length < 4) throw new Bad("need_title");
  if (!SECTIONS.includes(y.section)) throw new Bad("bad_section");
  return y;
}
function image(b64) {
  if (typeof b64 !== "string" || b64.length > 2_000_000 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) throw new Bad("bad_image");
  const h = atob(b64.slice(0, 24)); return h.startsWith("RIFF") && h.slice(8, 12) === "WEBP" ? ".webp" : h.startsWith("\xff\xd8\xff") ? ".jpg" : (() => { throw new Bad("bad_image"); })();
}
const act = {
  async get(d, req) {
    const slug = slugOk(d.slug), u = await who(req, slug); if (u.role !== "owner" && !(u.role === "admin" && u.mine)) throw new Bad("forbidden", 403);
    const f = await read(`content/posts/${slug}.md`); if (!f) throw new Bad("missing", 404); const [y, b] = split(f.text); return { fields: y, body: unbrace(b.trim()), sha: f.sha };
  },
  async save(d, req) {
    const isNew = !d.slug, slug = isNew ? "" : slugOk(d.slug), u = await who(req, slug), owner = u.role === "owner";
    if (!owner && !(u.role === "admin" && (isNew || u.mine))) throw new Bad("forbidden", 403);
    if (!owner && u.recent >= 30) throw new Bad("slow_down", 429);
    let old = {}, s = slug, id = null;
    if (isNew) {
      const r = crypto.getRandomValues(new Uint32Array(2)); s = `${day0()}-${r[0].toString(36)}`; id = 10000 + r[1] % 90000;
      old = { id, date: owner && d.fields?.date ? day(d.fields.date, "date") : day0(), at: new Date().toISOString().slice(0, 19) };
    } else {
      const f = await read(`content/posts/${s}.md`); if (!f) throw new Bad("missing", 404);
      if (d.sha && d.sha !== f.sha) throw new Bad("changed", 409); old = split(f.text)[0]; id = old.id ?? null;
      if (owner && d.fields?.date) old.date = day(d.fields.date, "date");
    }
    const f = { ...(d.fields || {}) }, files = []; let b = String(d.body ?? "");
    const ims = [].concat(d.images || []); if (ims.length > 8) throw new Bad("too_many_images");
    ims.forEach((x, i) => {
      const p = `assets/img/u/${s.replace(/[^\w-]/g, "") || "p"}-${Date.now().toString(36)}${i}`; const ext = image(x.b64); files.push({ path: p + ext, b64: x.b64 }); if (x.small && image(x.small) === ext) files.push({ path: p + "-s" + ext, b64: x.small });
      if (x.key === "cover") f.cover = p + ext; else if (/^img\d+$/.test(x.key)) b = b.split(`{{${x.key}}}`).join("/" + p + ext); else throw new Bad("bad_image");
    });
    const y = fields(f, old, owner), t = body(b.replace(/!\[[^\]]*\]\(\{\{img\d+\}\}\)/g, "")); if (t.length < 10) throw new Bad("need_body");
    files.push({ path: `content/posts/${s}.md`, text: join(y, t) });
    const text = files.at(-1).text, c = await commit(`${isNew ? "نشر" : "تعديل"}: ${y.title} (${u.name})`, files);
    await rpc("svc_done", { p_uid: u.id, p_action: isNew ? "نشر" : "عدّل", p_slug: s, p_id: id, p_title: String(y.title), p_section: y.section });
    return { slug: s, id, commit: c, h: await hash(text) };
  },
  async remove(d, req) {
    const slug = slugOk(d.slug), u = await who(req, slug); if (u.role !== "owner") throw new Bad("forbidden", 403);
    const f = await read(`content/posts/${slug}.md`); if (!f) throw new Bad("missing", 404); const t = String(split(f.text)[0].title || slug);
    await commit(`حذف: ${t}`, [{ path: `content/posts/${slug}.md`, del: true }]);
    await rpc("svc_done", { p_uid: u.id, p_action: "حذف", p_slug: slug, p_id: null, p_title: t, p_section: "" }); return { ok: true };
  },
  async settings(d, req) {
    const u = await who(req); if (u.role !== "owner") throw new Bad("forbidden", 403);
    const f = await read("site.yml"); let t = f.text; const cur = parse(t) || {}, S = {
      description: (v) => { v = clean(v); if (v.length < 30 || v.length > 300) throw new Bad("too_long:description"); return v; }, whatsapp_number: (v) => { v = clean(v).replace(/^\+/, ""); if (!/^\d{9,15}$/.test(v)) throw new Bad("bad_phone"); return v; },
      email: (v) => { v = clean(v); if (!/^[^\s@"<>]+@[^\s@"<>]+\.[a-z]{2,}$/i.test(v)) throw new Bad("bad_email"); return v; },
      telegram: (v) => url(v, "telegram"), telegram_channel: (v) => url(v, "telegram_channel"), whatsapp_group: (v) => url(v, "whatsapp_group"), facebook: (v) => url(v, "facebook"), instagram: (v) => url(v, "instagram") };
    if (!d.values) return { values: Object.fromEntries(Object.keys(S).map((k) => [k, cur[k] || ""])) };
    for (const [k, v0] of Object.entries(d.values)) {
      if (!Object.hasOwn(S, k)) throw new Bad("forbidden", 403); const v = JSON.stringify(S[k](v0)), re = new RegExp(`^${k}:.*$`, "m"), line = `${k}: ${v}`; t = re.test(t) ? t.replace(re, () => line) : t.trimEnd() + "\n" + line + "\n";
      if (k === "whatsapp_number") t = t.replace(/^whatsapp:.*$/m, `whatsapp: https://wa.me/${JSON.parse(v)}`);
    }
    parse(t); await commit(`تعديل الإعدادات (${u.name})`, [{ path: "site.yml", text: t }]);
    await rpc("svc_done", { p_uid: u.id, p_action: "عدّل الإعدادات", p_slug: "", p_id: null, p_title: "", p_section: "" }); return { ok: true };
  },
  // حذف الحساب بطلب صاحبه
  async bye(d, req) {
    const u = await who(req); if (u.role === "owner") throw new Bad("forbidden", 403);
    const r = await fetch(`${env("SUPABASE_URL")}/auth/v1/admin/users/${u.id}`, { method: "DELETE", headers: SVC }); if (!r.ok) throw new Bad("db", 502); return { ok: true };
  },
};
export const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].slice(0, 5).map((x) => x.toString(16).padStart(2, "0")).join("");
Deno.serve(async (req) => {
  const o = req.headers.get("Origin") || "", H = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST", Vary: "Origin", "Content-Type": "application/json; charset=utf-8" };
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  try {
    if (req.method !== "POST") throw new Bad("method", 405);
    let d; try { d = await req.json(); } catch { throw new Bad("bad_json"); }
    if (!d || !Object.hasOwn(act, d.action)) throw new Bad("bad_action"); return new Response(JSON.stringify(await act[d.action](d, req)), { headers: H });
  } catch (e) { if (!(e instanceof Bad)) console.error(e); return new Response(JSON.stringify({ error: e instanceof Bad ? e.message : "server" }), { status: e.status || 500, headers: H }); }
});
