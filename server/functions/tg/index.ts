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
let polled = 0;
// أي صاحب حساب: بس عشان نقرأ رمز الربط بسرعة، بدون ما نرجّعله أي معلومة
async function member(req) {
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) throw new Bad("login", 401);
  const r = await fetch(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey: KEY, Authorization: "Bearer " + jwt } }); if (!r.ok) throw new Bad("login", 401);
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
    if (!r.ok && r.error_code === 403) await rpc("svc_tg_unsub", { p_chat: m.chat });
    if (mv) await rpc("svc_tg_unsub", { p_chat: m.chat, p_new: String(mv) });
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
      const sc = /^\/start(?:@\w+)?\s+s([0-9a-f]{24})$/.exec(m?.text || "")?.[1];
      if (sc && /^(private|group|supergroup)$/.test(c.type)) { const r = await rpc("svc_tg_sub", { p_code: sc, p_chat: String(c.id), p_title: c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") }); await send({ chat: String(c.id), text: !r ? "⌛ انتهى وقت الرابط. ارجع للوحة موقعك واضغط «اربط» من جديد." : r.full ? "وصلت أكثر عدد جهات لهالموقع: 5. احذف وحدة من اللوحة وجرّب." : `✅ انربط <b>${esc(r.name)}</b>\n\nكل طلب أو رسالة جديدة بتوصلك هون فوراً.\nلتوقيف التنبيهات ابعت /stop` }); got.push("sub"); continue; }
      if (/^\/stop(@\w+)?$/.test((m?.text || "").trim())) { const n = await rpc("svc_tg_unsub", { p_chat: String(c.id) }); if (n) await send({ chat: String(c.id), text: "🔕 وقفت التنبيهات. بترجّعها من لوحة موقعك وقت ما بدك." }); continue; }
      if (c.type === "private" && /^\/start$/.test((m?.text || "").trim())) { await send({ chat: String(c.id), text: "أهلاً 👋 هاد بوت تنبيهات <b>منصة أبو إياد</b>.\n\nلتوصلك طلبات متجرك أو ردود دعوتك هون: افتح لوحة موقعك، وبعدها «الوارد»، واضغط «تنبيهات تيليجرام».", url: SITE + "/builder/", label: "افتح لوحتي" }); continue; }
      if (hit && c.type === "private") { me = String(c.id); await add("me", [c.first_name, c.last_name].filter(Boolean).join(" ")); continue; }
      if (hit && /group$/.test(c.type)) { await add("group", c.title); continue; }
      const cm = u.my_chat_member; if (!cm) { if (m?.migrate_to_chat_id) await rpc("svc_tg_move", { p_old: String(c.id), p_new: String(m.migrate_to_chat_id) }); continue; }
      const s = cm.new_chat_member?.status; if (/^(left|kicked)$/.test(s)) { await rpc("svc_tg_unsub", { p_chat: String(c.id) }); await rpc("svc_tg_chat", { p_chat: String(c.id), p_kind: "drop", p_title: "" }); continue; }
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
  const s = await rpc("svc_tg_state"); return { step: "ok", bot: b.result.username, chats: s.chats, bad: s.bad || "", wx: s.conf.wx_off !== "1", sun: gz(sunset(gz(Date.now()).d)).m };
}
// ===== نشرة الطقس: الصبح الساعة 7 وعند المغرب بتوقيت غزة =====
const WXH = { lat: 31.5, lon: 34.47 }, WXR = [["الشمال", 31.53, 34.48], ["دير البلح", 31.42, 34.35], ["خان يونس", 31.35, 34.31], ["رفح", 31.29, 34.26]], MORN = 7 * 60;
const gz = (t) => { const o = {}; for (const p of new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Gaza", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t))) o[p.type] = p.value; return { d: `${o.year}-${o.month}-${o.day}`, h: +o.hour, m: +o.hour * 60 + +o.minute }; };
const plus = (d, n) => new Date(Date.parse(d + "T12:00Z") + n * 864e5).toISOString().slice(0, 10);
const dn = (d) => new Intl.DateTimeFormat("ar", { weekday: "long", timeZone: "UTC" }).format(new Date(d + "T12:00Z")) + " " + +d.slice(8) + "/" + +d.slice(5, 7);
// وقت الغروب في غزة (دقيق لدقيقة أو دقيقتين)
function sunset(d) {
  const R = Math.PI / 180, day = Date.parse(d + "T12:00Z") / 864e5 + 2440587.5, n = Math.round(day - 2451545), J = n - WXH.lon / 360, M = (357.5291 + 0.98560028 * J) % 360, C = 1.9148 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 0.0003 * Math.sin(3 * M * R), L = (M + C + 282.9372) % 360, tr = 2451545 + J + 0.0053 * Math.sin(M * R) - 0.0069 * Math.sin(2 * L * R), dl = Math.asin(Math.sin(L * R) * Math.sin(23.44 * R)), w = Math.acos((Math.sin(-0.833 * R) - Math.sin(WXH.lat * R) * Math.sin(dl)) / (Math.cos(WXH.lat * R) * Math.cos(dl))) / R;
  return (tr + w / 360 - 2440587.5) * 864e5;
}
// أي نشرة وقتها هلأ؟ في مهلة 3 ساعات لو تعطل المصدر
function slot(now) { const g = gz(now), s = sunset(g.d); return g.m >= MORN && g.m < MORN + 180 ? g.d + "-m" : now >= s && now < s + 108e5 ? g.d + "-e" : ""; }
function sky(c) {
  const n = /_night/.test(c), b = String(c || "").replace(/_.*/, "");
  if (b === "clearsky") return n ? ["🌙", "سماء صافية"] : ["☀️", "مشمس"]; if (b === "fair") return n ? ["🌙", "صافٍ غالباً"] : ["🌤️", "مشمس غالباً"];
  if (b === "partlycloudy") return ["⛅", "غائم جزئياً"]; if (b === "cloudy") return ["☁️", "غائم"]; if (b === "fog") return ["🌫️", "ضباب"]; if (/thunder/.test(b)) return ["⛈️", "عواصف رعدية"];
  const l = /^light/.test(b) ? 1 : /^heavy/.test(b) ? 2 : 0; if (/sleet/.test(b)) return ["🌨️", "مطر وثلج"]; if (/snow/.test(b)) return ["❄️", "ثلج"];
  return /showers/.test(b) ? ["🌦️", "زخات مطر" + ["", " خفيفة", " غزيرة"][l]] : /rain/.test(b) ? ["🌧️", "مطر" + ["", " خفيف", " غزير"][l]] : ["🌤️", "متقلب"];
}
// ملخص فترة: حرارة وريح ومطر، وأوضح حالة فيها
function span(ts, a, b) {
  const x = ts.map((t) => ({ t: Date.parse(t.time), i: t.data.instant.details, n: t.data.next_1_hours || t.data.next_6_hours, six: !t.data.next_1_hours })).filter((t) => t.t >= a && t.t < b); if (x.length < 3) return null;
  const T = x.map((q) => q.i.air_temperature), R = x.map((q) => q.n?.details?.precipitation_amount || 0), W = x.reduce((p, q) => q.i.wind_speed > p.i.wind_speed ? q : p), sum = R.reduce((p, q) => p + q, 0), wet = x.filter((q, k) => R[k] >= 0.2);
  const cnt = {}; for (const q of x) { const c = q.n?.summary?.symbol_code; if (c) { const w = sum >= 1 && !/rain|snow|sleet|thunder/.test(c) ? 0.1 : 1; cnt[c] = (cnt[c] || 0) + w; } }
  return { lo: Math.round(Math.min(...T)), hi: Math.round(Math.max(...T)), w: Math.round(W.i.wind_speed * 3.6), wt: W.t, r: sum, rs: wet[0] && !wet[0].six ? wet[0].t : 0, th: x.some((q) => /thunder/.test(q.n?.summary?.symbol_code || "")), k: sky(Object.entries(cnt).sort((p, q) => q[1] - p[1])[0]?.[0]) };
}
const hr = (t) => { const h = gz(t).h; return `${h % 12 || 12} ${h < 4 ? "بالليل" : h < 11 ? "الصبح" : h < 15 ? "الظهر" : h < 18 ? "العصر" : "المسا"}`; }, mm = (x) => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x)) + " ملم";
const body = (s, night) => [`🌡️ الحرارة: ${night ? `أقلها ${s.lo}°` : `من ${s.lo}° إلى ${s.hi}°`}`, `💨 الريح: حتى ${s.w} كم/س${s.w >= 30 ? `، وأقواها حوالي ${hr(s.wt)}` : ""}`, s.r >= 0.5 ? `☔ المطر: نحو ${mm(s.r)}${s.rs ? `، بيبدأ حوالي ${hr(s.rs)}` : ""}` : "☔ المطر: ما في مطر متوقع"].join("\n");
function brief(j, now, kind, more = []) {
  const ts = j.properties.timeseries, g = gz(now), at = (d, h) => { const a = Date.parse(`${d}T${String(h).padStart(2, "0")}:00Z`); return a - (gz(a).h - h + (gz(a).d > d ? 24 : 0)) * 36e5; }, tm = plus(g.d, 1);
  const A = kind === "m" ? [[`طقس اليوم، ${dn(g.d)}`, span(ts, at(g.d, g.h), at(tm, 0))]] : [["الليلة", span(ts, at(g.d, g.h), at(tm, 6)), 1], [`بكرا، ${dn(tm)}`, span(ts, at(tm, 6), at(plus(tm, 1), 0))]];
  const [ra, rb] = kind === "m" ? [at(g.d, g.h), at(tm, 0)] : [at(tm, 6), at(plus(tm, 1), 0)];
  const RS = [], reg = more.map(([n, q]) => { let s = null; try { s = q && span(q.properties.timeseries, ra, rb); } catch { /* منطقة ناقصة ما بتوقف النشرة */ } if (s) RS.push(s); return s && `• <b>${n}:</b> ${s.lo}° إلى ${s.hi}°، ريح ${s.w} كم/س، ${s.r >= 0.5 ? "مطر " + mm(s.r) : "بدون مطر"}`; }).filter(Boolean);
  if (A.some((x) => !x[1])) return ""; const all = [...A.map((x) => x[1]), ...RS], mx = (f) => Math.max(...all.map(f)), tips = [];
  if (mx((s) => s.w) >= 40) tips.push("شدّوا حبال الخيام وثبّتوا الشوادر، وابعدوا عن الجدران المتصدّعة"); if (mx((s) => s.r) >= 5) tips.push("ارفعوا الفراش والأكل والأوراق عن الأرض، وافتحوا مجرى للمي حول الخيمة");
  if (all.some((s) => s.th)) tips.push("وقت الرعد ادخلوا مكان مسقوف، وابعدوا عن الأعمدة والأسلاك"); if (Math.min(...all.map((s) => s.lo)) <= 8) tips.push("دفّوا الأطفال وكبار السن، ولا تشعلوا فحم أو نار داخل خيمة أو غرفة مسكّرة"); if (mx((s) => s.hi) >= 35) tips.push("اشربوا مي كثير، وابعدوا عن الشمس وقت الظهر");
  return [kind === "m" ? "☀️ <b>صباح الخير</b>" : "🌆 <b>مساء الخير</b>", "📍 مدينة غزة", ...A.map(([h, s, n]) => `<b>${h}: ${s.k[1]} ${s.k[0]}</b>\n${body(s, n)}`), ...(reg.length ? [`🗺️ <b>باقي القطاع ${kind === "m" ? "اليوم" : "بكرا"}:</b>\n` + reg.join("\n")] : []), ...(tips.length ? ["⛺ <b>انتبهوا:</b>\n" + tips.map((t) => "• " + t).join("\n")] : []), "<i>التوقعات ممكن تتغير، والهبّات أقوى من سرعة الريح المكتوبة. المصدر: MET Norway، رخصة CC BY 4.0</i>"].join("\n\n").replace("\n\n📍", "\n📍");
}
async function met(la = WXH.lat, lo = WXH.lon) {
  const r = await fetch(`${env("MET_API") || "https://api.met.no"}/weatherapi/locationforecast/2.0/compact?lat=${la}&lon=${lo}`, { headers: { "User-Agent": "abuiyad1.com/1.0 https://abuiyad1.com/contact/" }, signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error("met " + r.status); return r.json();
}
async function bulletin(now, kind) {
  const [m, ...o] = await Promise.allSettled([met(), ...WXR.map((x) => met(x[1], x[2]))]); if (m.status !== "fulfilled") throw m.reason;
  return brief(m.value, now, kind, WXR.map((x, i) => [x[0], o[i].value]));
}
const WXU = `${SITE}/weather/`, WXL = "الطقس ساعة بساعة";
async function weather(conf, now = Date.now()) {
  const s = conf.wx_off === "1" ? "" : slot(now); if (!s || conf.wx_last === s || new Date(now).getMinutes() % 10 > 1 && conf.wx_try === s) return 0;
  await rpc("svc_tg_conf", { p_k: "wx_try", p_v: s }); const t = await bulletin(now, s.slice(-1)); if (!t) throw new Error("short forecast");
  return rpc("svc_tg_wx", { p_slot: s, p_text: t, p_url: WXU, p_label: WXL });
}
const act = {
  status,
  async wx(d) { await rpc("svc_tg_conf", { p_k: "wx_off", p_v: d.on ? "0" : "1" }); return status(); },
  async wxtest() { const s = await rpc("svc_tg_state"), me = s.chats.find((c) => c.kind === "me"); if (!me) throw new Bad("tg_rights"); let t; try { t = await bulletin(Date.now(), gz(Date.now()).h < 14 ? "m" : "e"); } catch { t = ""; } if (!t) throw new Bad("tg_net", 502); const r = await send({ chat: me.chat, text: t, url: WXU, label: WXL }); if (!r.ok) throw new Bad("tg_net", 502); return { ok: true }; },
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
      let n = 0; try { n = await posts(s.conf); } catch (e) { console.error("posts", e.message); } try { n += await weather(s.conf); } catch (e) { console.error("weather", e.message); } if (TOKEN()) try { if (!s.conf.tg_bot) { const b = await tg("getMe"); if (b.ok) await rpc("svc_tg_conf", { p_k: "tg_bot", p_v: b.result.username }); } if (await rpc("svc_tg_live")) await check(); } catch (e) { console.error("subs", e.message); } return out({ queued: n, sent: TOKEN() ? await drain() : 0 });
    }
    if (d?.action === "sub_poll") { await member(req); if (Date.now() - polled > 2500) { polled = Date.now(); await check(); } return out({ ok: true }); }
    if (!d || !Object.hasOwn(act, d.action)) throw new Bad("bad_action"); await owner(req); return out(await act[d.action](d));
  } catch (e) { if (!(e instanceof Bad)) console.error(e.message); return out({ error: e instanceof Bad ? e.message : "server" }, e.status || 500); }
});
