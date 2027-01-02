import os, re, json, base64, hashlib, shutil, datetime, html, zlib, glob, yaml, markdown
from urllib.parse import quote
R = os.path.dirname(os.path.abspath(__file__))
S = yaml.safe_load(open(f'{R}/site.yml', encoding='utf8'))
NOW = datetime.date.today(); TODAY = NOW.isoformat()
BASE = S['url'].rstrip('/')
SEC = [
 ('news', 'آخر الأخبار', 'أحدث أخبار المساعدات والتسجيل والتنبيهات المهمة.', 'news', False),
 ('aid', 'المساعدات', 'روابط تسجيل المساعدات الغذائية والمالية والطبية وغيرها.', 'aid', True),
 ('books', 'الكتب والروايات', 'تعريف بروايات عربية: فكرتها وترتيب أجزائها وكيف تقرأها.', 'books', False),
 ('grants', 'المنح الدراسية', 'منح لطلاب التوجيهي والجامعات في قطاع غزة، بروابط التقديم الرسمية.', 'grants', True),
 ('edu', 'الرزم التعليمية', 'حمّل الرزم التعليمية PDF لكل الصفوف، من الأول للتوجيهي، لطلاب غزة. اختار صفك وحمّل مباشرة ومجاناً.', 'edu', False),
 ('nursing', 'التمريض', 'شروحات وكتب ودورات لطلاب التمريض والتخصصات الطبية.', 'nursing', False),
 ('unis', 'الجامعات', 'جامعات قطاع غزة: الروابط الرسمية وطرق الالتحاق والتسجيل.', 'unis', False),
 ('orgs', 'المؤسسات', 'تعريف بالمؤسسات العاملة وكيف تتواصل معها.', 'orgs', False),
 ('wallets', 'المحافظ والبنوك', 'شرح فتح واستخدام المحافظ الإلكترونية والبنوك الفلسطينية، مع روابط التحميل والتحديث.', 'wallets', False),
]
SHOP = [
 ('sims', 'شرائح الإنترنت', 'شرائح إسرائيلية: إلكترونية (eSIM) أو بلاستيك، بأسعار واضحة وشراء مباشر عبر واتساب.', 'sims', False),
 ('topup', 'شحن الرصيد وحزم جوال وأوريدو', 'شحن رصيد جوال وتفعيل الحزم الشهرية والأسبوعية، وتسديد الفواتير.', 'topup', False),
 ('ai', 'اشتراكات الذكاء الاصطناعي', 'اشتراكات ChatGPT وGemini وClaude وNetflix وCanva وغيرها.', 'ai', False),
]
SHOPK = {s[0] for s in SHOP}; SHOPK_ORDER = [s[0] for s in SHOP]
ALL = SEC + SHOP
GATE = {'sims': [('eSIM', 'شريحة إلكترونية (eSIM)', 'بدون شريحة فعلية'), ('بلاستيك', 'شريحة بلاستيك', 'شريحة فعلية')]}
SD = {s[0]: s for s in ALL}
TILESEC = {'aid', 'topup', 'sims', 'ai', 'books'}
NUM = re.sub(r'\D', '', str(S.get('whatsapp_number') or ''))
PAYLOGOS = [('bank-of-palestine', 'بنك فلسطين'), ('palpay', 'محفظتي PalPay'), ('jawwal-pay', 'جوال باي')]
LBL = {'open': 'مفتوح', 'soon': 'قريباً', 'closed': 'مغلق'}
e = lambda x: html.escape(str(x if x is not None else ''), quote=True)
ds = lambda v: str(v)[:10] if v else ''
PH = json.load(open(f'{R}/icons.json'))  # Phosphor Icons, MIT
def ic(n, s=22): return f'<svg class="ic" width="{s}" height="{s}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">{PH.get(n) or PH["info"]}</svg>'
VER = zlib.crc32(b''.join(open(f'{R}/assets/{f}', 'rb').read() for f in ('site/lang.js', 'style.css', 'app.js', 'go.js', 'feed.js', 'auth.js', 'talk.js', 'account.js', 'panel.js', 'panel.css', 'sims.js', 'weather.js', 'ask.js'))) % 100000  # يجبر المتصفح يجيب التصميم الجديد
def i3(k, s=28, lazy=True, vt=''): return ic(k, s)
def read(p):
    t = open(p, encoding='utf8').read()
    m = re.match(r'---\s*\n(.*?)\n---\s*\n?(.*)', t, re.S)
    if not m: return {}, t
    return (yaml.safe_load(m.group(1)) or {}), m.group(2)
def status(p):
    st = p.get('status')
    if st == 'open' and ds(p.get('close_date')) and ds(p['close_date']) < TODAY: st = 'closed'
    return st
def badge(p):
    st = status(p)
    return f'<span class="badge {st}" data-status="{st}" data-close="{ds(p.get("close_date"))}">{LBL[st]}</span>' if st else ''
def md(b):
    h = markdown.markdown(b, extensions=['extra', 'sane_lists'])
    h = re.sub(r'<p>((?:(?!</p>)[^\u0600-\u06FF])*[A-Za-z](?:(?!</p>)[^\u0600-\u06FF])*)</p>', r'<p dir="ltr">\1</p>', h)  # فقرة إنجليزية بالكامل
    # أمان: لا أكواد ولا روابط برمجية من نص المنشورات، حتى لو وصلت بأي طريقة
    h = re.sub(r'<(/?)(script|iframe|object|embed|form|input|button|style|link|meta|base|svg|math)\b', r'&lt;\1\2', h, flags=re.I)
    h = re.sub(r'<[a-zA-Z][^>]*>', lambda m: re.sub(r'(?i)[\s"\'/]on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)', ' ', m[0]), h)
    h = re.sub(r'(?i)\b(href|src)="([^"]*)"', lambda m: m[0] if re.match(r'(https?:|mailto:|tel:|[/#?@.]|assets/|[\w%.-]*(/|$))', re.sub(r'[\s\x00-\x20]', '', html.unescape(m[2])), re.I) else f'{m[1]}="#"', h)
    return re.sub(r'src="/?assets/', 'src="@@/assets/', h)
def autodesc(p):
    # وصف لنتائج البحث: الملخص إن وجد، وإلا أول النص بدون العناوين والصور
    sm = re.sub(r'\s+', ' ', str(p.get('summary') or '')).strip()
    if sm: return sm if p['title'].strip() in sm or (len(sm) >= 50 and sum(x.get('summary') == p['summary'] for x in posts) == 1) else p['title'].strip() + ': ' + sm
    h = re.sub(r'<h[1-6][^>]*>.*?</h[1-6]>', ' ', md(p['body']), flags=re.S)
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()
    if len(t) < 40: return p['title'].strip() + (' - ' + str(p['org']).strip() if p.get('org') else '') + (': ' + t if t else '')
    if p['title'].strip() not in t[:80]: t = p['title'].strip() + ': ' + t
    return t if len(t) <= 160 else t[:157].rsplit(' ', 1)[0] + '...'
def fix(h, pre): return h.replace('@@/', pre)
# انتظار قبل الروابط الخارجية: كل رابط خارجي ياخد data-w (رقمه بالصفحة)، وapp.js يعد الثواني ثم يفتح /go/ اللي فيها الرابط.
# مستثنى: صفحات الطوارئ (no_wait)، المشاركة، الشراء بواتساب، رخص الصور، سياسات قوقل
WAIT = int(S.get('link_wait') or 0); NOWAIT = set()
def waitl(h, path):
    if not WAIT or path in NOWAIT or path == 'go/': return h
    n = [-1]
    def f(m):
        a = m[0]; u = re.search(r'href="(https?://[^"]+)"', a)
        if not u or 'target="_blank"' not in a or 'data-share' in a or re.match(r'https?://(wa\.me|creativecommons\.org|commons\.wikimedia\.org|adssettings\.google|policies\.google|t\.me/share)', u[1]): return a
        n[0] += 1; return f'<a data-w="{n[0]}"' + a[2:]
    return re.sub(r'<a\s[^>]*>', f, h)
# الإعلانات موقوفة لحد ما يختار الزائر. الرفض = إعلانات غير مخصصة، وبأوروبا بدون إعلانات
CKJS = '<script>(function(){var c,a=window.adsbygoogle=window.adsbygoogle||[];try{c=localStorage.getItem("ck")}catch(e){}if(c!=="1")a.requestNonPersonalizedAds=1;if(c!=="1"&&(c!=="0"||/^Europe/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||"")))a.pauseAdRequests=1})()</script>'
AD = lambda: (f'<div class="ad"><ins class="adsbygoogle" style="display:block" data-ad-client="{S["adsense_client"]}" data-ad-slot="{S["adsense_slot"]}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script></div>' if S.get('adsense_client') and S.get('adsense_slot') else '')
SBC = {'u': str(S.get('supabase_url') or '').rstrip('/'), 'k': S.get('supabase_key') or '', 'g': 1 if S.get('google_login') else 0, 'gc': str(S.get('google_client_id') or ''), 'b': os.environ.get('SITE_BASE') or S['url'].rstrip('/')}
ON = bool(SBC['u'] and SBC['k'])
HC = f' data-u="{SBC["u"]}" data-k="{SBC["k"]}"' if ON else ''  # عدّاد الزيارات
NEW = {}
OPEN = ON and bool(S.get('accounts_public'))  # false: اللوحة وصفحة الحساب شغّالات بس مخفيات عن الزوار
#  # الحسابات ولوحة التحكم تشتغل فقط لما ينحط الرابط والمفتاح العام بـ site.yml
SBJS = 'window.SB=' + json.dumps(SBC).replace('</', '<\\/') + ';window.SECS=' + json.dumps({k: SD[k][1] for k in ['aid', 'news', 'nursing', 'edu', 'grants', 'unis', 'orgs', 'wallets', 'books', 'sims', 'topup', 'ai']}, ensure_ascii=False)
SBJ = f'<script>{SBJS}</script>'
URLS = []; MOD = {}; HEADNEW = []
NOIDX = {'ai/', '2026-12-01-اللهم-صلي-وسلم-وبارك-على-سيدنا-محمد/', 'settings/', 'search/', 'feed/', 'photos/', 'panel/', 'account/', '404.html', 'go/', 'builder/', 'events/edit/'}  # صفحات خدمية لا تفيد في نتائج قوقل
WV = 'M0 14c40 0 40-10 80-10s40 10 80 10 40-10 80-10 40 10 80 10 40-10 80-10 40 10 80 10 40-10 80-10 40 10 80 10 40-10 80-10 40 10 80 10V60H0z'
BOAT = '<svg class="boat" viewBox="0 0 64 46" aria-hidden="true"><path d="M33 3v27" stroke="#fff" stroke-width="2"/><path d="M35 5c11 6 17 14 19 23H35z" fill="#fff"/><path d="M31 10c-7 5-12 11-14 18h14z" fill="#dbe8ff"/><path d="M4 31h56c-2 8-7 13-13 13H18C11 44 6 39 4 31z" fill="#fff"/><path d="M8 37h49" stroke="#0b57d0" stroke-width="2.4"/></svg>'
def mast(pre, home):
    """الشريط الرئيسي: بحر غزة. الشمس والقمر والألوان حسب الساعة بغزة (app.js)"""
    sea = f'<div class="sea" aria-hidden="true"><svg class="w1" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="{WV}"/></svg>{BOAT}<svg class="w2" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="{WV}"/></svg><svg class="w3" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="{WV}"/></svg></div>'
    if not home: return f'<div class="mast slim">{sea}</div>'
    new = ''.join(f'<a href="{pre}{p["path"]}/"{"" if n == 0 else " hidden"}>{e(p.get("short") if p.get("short") and p["section"] != "nursing" else p["title"])}</a>' for n, p in enumerate(HEADNEW))
    return f'<div class="mast"><i class="orb" aria-hidden="true"></i><i class="stars" aria-hidden="true"></i><div class="mt"><p class="hi" id="hi">أهلاً وسهلاً</p><p class="mn">منصة أبو إياد<span>الرقمية</span></p><p class="tg">مساعدات ومنح وتعليم لأهل غزة، بروابط رسمية وشرح سهل</p><div class="tick" id="tick"><b>جديد</b>{new}</div></div>{sea}</div>'
def askui(pre): return f'<button type="button" class="askb" id="askb" hidden>{ic("ask",26)}<span>اسألني</span></button><script defer src="{pre}assets/ask.js?v={VER}" data-d="assets/ask-data.js?v={VER}"{HC.replace("data-u", "data-f")} data-w="{S["whatsapp"].split("/")[-1]}" data-x="{e(ic("x",22))}" data-s="{e(ic("send",24))}"></script>'
TSK = re.compile('[\u064B-\u0652\u0670]')
def typo(h):
    """ضبط طباعي بدون تغيير أي حرف: الاسم الإنجليزي بين قوسين ما بينقسم وما بينقلب، ومدى الأرقام بالجدول سطر واحد، والعنوان المشكّل سطره أوسع"""
    out = []
    for part in re.split(r'(<(?:script|style|svg|textarea|select|bdi)\b.*?</(?:script|style|svg|textarea|select|bdi)>)', h, flags=re.S):
        if not re.match(r'<(script|style|svg|textarea|select|bdi)\b', part):
            part = re.sub(r'>[^<]+', lambda m: re.sub(r'\([A-Za-z][A-Za-z0-9 .&+/\'-]{0,17}\)', lambda k: f'<bdi class="nb">{k[0]}</bdi>', m[0]), part)
            part = re.sub(r'<td([^>]*)>([^<]*)</td>', lambda m: f'<td{m[1]}>' + re.sub(r'\d+%?\s?[-–]\s?\d+%?', lambda k: f'<span class="nb">{k[0]}</span>', m[2]) + '</td>', part)
        out.append(part)
    h = ''.join(out)
    def head(m):
        if not TSK.search(re.sub(r'<[^>]+>', '', m[3])): return m[0]
        t = m[2] or ''
        t = t.replace('class="', 'class="tsk ', 1) if 'class="' in t else t + ' class="tsk"'
        return f'<{m[1]}{t}>{m[3]}</{m[1]}>'
    return re.sub(r'<(h[1-3])( [^>]*)?>(.*?)</\1>', head, h, flags=re.S)
def nqbtn(p): return f'<p><a class="btn" href="@@/nursing/quiz/{p["path"]}/">{ic("exam", 24)}اختبر حالك بهاد الفصل</a></p>' if os.path.exists(f'{R}/content/nq/{p["path"]}.txt') else ''
NQON = bool(glob.glob(f'{R}/content/nq/*.txt'))
def layout(title, desc, body, pre, path, cur='', ld=None, js=False, img=None, bc='', xjs=''):
    body = typo(waitl(fix(body, pre), path))
    full = title if title == S['full_title'] else f'{title} | {S["title"]}'
    can = BASE + '/' + path; URLS.append(can)
    if path in NOIDX: body = re.sub(r'<div class="ad">.*?</div>', '', body, flags=re.S)
    def li(k, t, i, href): return f'<a href="{href}" class="{"on" if cur == k else ""} c-{k}"{f' data-n="{CNT[k]}"' if CNT.get(k) else ""}>{i3({"eligibility": "check", "quiz": "exam", "dates": "cal"}.get(k, k),22)}<span>{t}</span></a>'
    son = ' on' if cur == 'account' else ''
    side = (f'<a class="sme{son}" id="sme" href="{pre}account/">{ic("account",24)}<span>تسجيل الدخول أو إنشاء حساب</span></a>' if OPEN else '') + li('home', 'الرئيسية', 'home', pre) + li('feed', 'الفيد', 'feed', pre + 'feed/') + li('search', 'بحث في الموقع', 'search', pre + 'search/') + '<a href="#ask" data-ask>' + i3('ask',22) + '<span>اسأل المساعد</span></a>' + li('weather', 'الطقس', 'weather', pre + 'weather/') + (li('sites', 'أنشئ موقعك مجاناً', 'sites', pre + 'sites/') + li('events', 'المناسبات والأفراح', 'events', pre + 'events/') if OPEN else '') + li('code', 'تعليم البرمجة', 'code', pre + 'code/') + (li('quiz', 'اختبارات التمريض', 'exam', pre + 'nursing/quiz/') if NQON else '') + li('dates', 'مواعيد المنح', 'cal', pre + 'grants/dates/') + li('calc', 'حاسبات الطالب', 'calc', pre + 'calc/') + li('alerts', 'تنبيهات الجوال', 'bell', pre + 'alerts/') + li('install', 'ثبّت التطبيق', 'install', pre + 'install/') + li('eligibility', 'هل أستحق؟', 'check', pre + 'eligibility/') + ''.join(li(k, t, i, f'{pre}{k}/') for k, t, d, i, o in SEC[:1])
    side += '<p class="gl">الأقسام</p>' + ''.join(li(k, t, i, f'{pre}{k}/') for k, t, d, i, o in SEC[1:]) + li('archive', 'الأرشيف (المغلقة)', 'archive', pre + 'archive/')
    side += '<p class="gl">المتجر</p>' + ''.join(li(k, t, i, f'{pre}{k}/') for k, t, d, i, o in SHOP)
    side += '<p class="gl">المزيد</p>' + li('warning', 'احذر من الروابط المزيفة', 'alert', pre + 'warning/') + li('settings', 'الإعدادات', 'set', pre + 'settings/') + li('contact', 'طرق التواصل', 'chat', pre + 'contact/') + li('terms', 'سياسة الاستخدام', 'file', pre + 'terms/') + li('refund', 'الضمان والاسترجاع', 'shield', pre + 'refund/') + li('privacy', 'سياسة الخصوصية', 'shield', pre + 'privacy/') + li('about', 'من نحن', 'info', pre + 'about/')
    ads = f'<meta name="google-adsense-account" content="{S["adsense_client"]}">' if S.get('adsense_client') else ''
    if ads and path not in NOIDX: ads += CKJS + f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={S["adsense_client"]}" crossorigin="anonymous"></script>'  # بدون إعلانات على الصفحات الخدمية
    schema = ''
    if ld: schema = '<script type="application/ld+json">' + json.dumps([dict({'@context': 'https://schema.org'}, **x) for x in ld], ensure_ascii=False).replace('</', '<\\/') + '</script>'
    guard = f'<script src="{pre}assets/guard.js"></script>' if S.get('protect', True) else ''
    sjs = f'<script src="{pre}assets/search.js"></script>' if js else ''
    dock = ''.join(f'<a href="{pre}{h}"{" class=on aria-current=page" if cur == k else ""}>{i3(k,23,False)}<span>{n}</span></a>' for k, n, h in [('home', 'الرئيسية', ''), ('aid', 'المساعدات', 'aid/'), ('feed', 'الفيد', 'feed/'), ('sims', 'الشرائح', 'sims/')]) + f'<button type="button" id="menu2">{ic("grid",23)}<span>الأقسام</span></button>'
    strip = f'<a href="{pre}"{" class=on" if cur == "home" else ""}>الرئيسية</a>' + ''.join(f'<a href="{pre}{k}/"{" class=on" if cur == k else ""}>{SD[k][1] if k != "topup" else "شحن الرصيد"}</a>' for k in ['aid', 'news', 'nursing', 'edu', 'grants', 'unis', 'orgs', 'wallets', 'books'] + SHOPK_ORDER)
    if HUB: strip = strip.replace(f'<a href="{pre}edu/"', f'<a href="{pre}{HUB}/"{" class=on" if path == HUB + "/" else ""}>كتب التمريض</a><a href="{pre}edu/"', 1).replace(f'<a href="{pre}nursing/" class=on>', f'<a href="{pre}nursing/">' if path == HUB + '/' else f'<a href="{pre}nursing/" class=on>', 1)
    if OPEN: strip = strip.replace('</a>', '</a>' + f'<a href="{pre}sites/"{" class=on" if cur == "sites" else ""}>أنشئ موقعك</a><a href="{pre}events/"{" class=on" if cur == "events" else ""}>المناسبات والأفراح</a><a href="{pre}cafe/"{" class=on" if cur == "cafe" else ""}>كافيهات ومطاعم</a>', 1)
    strip = strip.replace('</a>', '</a>' + f'<a href="{pre}weather/"{" class=on" if cur == "weather" else ""}>الطقس</a>', 1)
    strip = strip.replace(f'<a href="{pre}nursing/"', f'<a href="{pre}code/"{" class=on" if cur == "code" else ""}>تعليم البرمجة</a><a href="{pre}nursing/"', 1)
    backbtn = '' if cur == 'home' else f'<a id="back" class="ib" href="{pre}" aria-label="رجوع">{ic("back",22)}<span>رجوع</span></a>'
    mebtn = f'<a class="me" id="me" href="{pre}account/">{ic("account",22)}<span>دخول</span></a>' if OPEN else ''
    ogimg = f'<meta property="og:image" content="{e(img)}">' if img else f'<meta property="og:image" content="{BASE}/assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
    return f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>try{{var d=document.documentElement,t=localStorage.getItem("theme"),f=localStorage.getItem("fs");if(t)d.dataset.theme=t;if(f)d.dataset.fs=f;if(localStorage.getItem("sb")==="off")d.dataset.sb="off"}}catch(e){{}}</script>
{guard}<title>{e(full)}</title><meta name="description" content="{e(desc)}">{'<meta name="robots" content="noindex,follow">' if path in NOIDX else ''}<link rel="canonical" href="{e(can)}">
<meta property="og:title" content="{e(full)}"><meta property="og:description" content="{e(desc)}"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="{e(S["title"])}"><meta property="og:url" content="{e(can)}"><meta name="theme-color" content="#0b57d0"><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self'"><meta property="og:type" content="{"article" if ld and ld[0].get("@type") == "Article" else "website"}">{ogimg}<meta name="twitter:card" content="summary_large_image"><link rel="manifest" href="/app.webmanifest"><link rel="icon" href="{pre}assets/favicon-32.png" type="image/png" sizes="32x32"><link rel="icon" href="{pre}assets/favicon.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="{pre}assets/icon-180.png">
<link rel="preload" href="/assets/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{pre}assets/style.css?v={VER}">{schema}{ads}</head><body data-root="{pre}"{f' data-wait="{WAIT}"' if WAIT else ""}{f' class="{bc or "home"}"' if bc or cur == "home" else ""}>
<aside id="side" class="side"><div class="sh"><a class="logo" href="{pre}"><img class="lm" src="{pre}assets/mark.webp" alt="" width="36" height="36">{e(S["title"])}</a><button class="ib x" id="close" aria-label="إغلاق القائمة">{ic("x",22)}</button></div><nav aria-label="القائمة الرئيسية">{side}</nav></aside>
<div id="ov" class="ov"></div>
<div class="shell"><header class="top"><button class="ib" id="menu" aria-label="فتح أو إغلاق القائمة" aria-expanded="false">{ic("menu",24)}</button>{backbtn}<a class="tt" href="{pre}"><img class="lm" src="{pre}assets/mark.webp" alt="" width="34" height="34"><span>{e(S["title"])}<small>الرقمية</small></span></a>{mebtn}<a class="ib" href="{pre}search/" aria-label="بحث">{ic("search",22)}</a></header>
{mast(pre, cur == "home")}
<nav class="strip" aria-label="الأقسام">{strip}</nav><main class="wrap">{body}</main>
<nav class="dock" aria-label="تنقل سريع">{dock}</nav><footer class="foot"><p>© {NOW.year} {e(S["full_title"])}. جميع الحقوق محفوظة. يمنع نسخ المحتوى أو إعادة نشره دون إذن.</p><p>موقع مستقل لا يمثل أي مؤسسة. الأسماء والشعارات لأصحابها وتُعرض للتعريف فقط. <a href="{pre}terms/">سياسة الاستخدام</a> · <a href="{pre}refund/">الضمان والاسترجاع</a> · <a href="{pre}privacy/">الخصوصية</a> · <a href="{pre}photos/">مصادر الصور</a> · <a href="{pre}warning/">احذر من الروابط المزيفة</a></p></footer></div>
<script src="{pre}assets/site/lang.js?v={VER}"{HC}></script><script src="{pre}assets/app.js?v={VER}"{HC}></script>{sjs}{xjs}{askui(pre) if path not in ('feed/', '404.html') else ''}</body></html>'''
MON = 'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split()
def when(p): return '' if p['date'] == '2000-01-01' else f"{int(p['date'][8:10])} {MON[int(p['date'][5:7]) - 1]}"
KNOWN = [('mosd', ('التنمية الاجتماعية', 'التنميه', 'donate.mosd')), ('wfp', ('الأغذية العالمي', 'WFP')), ('faris-shahm', ('الفارس الشهم',)), ('unrwa', ('الأونروا',)), ('unicef', ('اليونيسف',)), ('jawwal', ('جوال (Jawwal)',))]
def known(p):
    x = f"{p['title']} {p.get('org') or ''} {p.get('link') or ''}"
    return next((f'assets/img/{f}.webp' for f, ks in KNOWN if any(k in x for k in ks) and os.path.exists(f'{R}/assets/img/{f}.webp')), '')
PHOTOS = json.load(open(f'{R}/photos.json')) if os.path.exists(f'{R}/photos.json') else {}  # اسم الصورة: [المصوّر، الرخصة]
def pic(p):
    """صورة الموضوع: cover من المنشور، أو الصورة المرفوعة بخانة الشعار بالتمريض والكتب والأخبار"""
    lg = str(p.get('logo') or '').lstrip('/')
    return str(p.get('cover') or '').lstrip('/') or (lg if lg.lower().endswith(('.jpg', '.jpeg')) and p['section'] in ('nursing', 'books', 'news') else '')
def small(f): a, x = os.path.splitext(f); t = f'{a}-s{x}'; return t if ('/ph/' in f or '/u/' in f) and os.path.exists(f'{R}/{t}') else f
def cred(f): return PHOTOS.get(os.path.basename(f)[:-5]) if '/ph/' in f else None
def logo_of(p):
    lg = str(p.get('logo') or '').lstrip('/'); o = org_of(p) if p['section'] != 'orgs' else None
    lg = lg or str((o or {}).get('logo') or '').lstrip('/') or known(p); return '' if lg == pic(p) else lg
GR = {str(n): t for n, t in zip(range(1, 13), 'الأول الثاني الثالث الرابع الخامس السادس السابع الثامن التاسع العاشر,حادي عشر,ثاني عشر'.replace(' ', ',', 9).split(','))}
def gradeno(p):
    if p['section'] != 'edu': return ''
    t = p['title']; return next((n for n in ('12', '11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1') if GR[n] in t), '12' if 'توجيهي' in t else '')
def cover(p, cls='', ga=False, big=False):
    f = pic(p); lg = logo_of(p); g = gradeno(p)
    kind = 'photo' if f else 'logo' if lg else f'plain s{int(p["path"]) % 3}'
    im = f'<img src="@@/{e(quote(f if big else small(f)))}" alt="{e(p["title"]) if big else ""}"{"" if big else " loading=lazy"}>' if f else f'<img src="@@/{e(quote(lg))}" alt="" loading="lazy">' if lg else ic(p['section'], 40)
    return f'<span class="cv {cls} {kind}">' + im + (f'<i class="lb"><img src="@@/{e(quote(lg))}" alt="" loading="lazy"></i>' if f and lg else f'<b class="gn">{g}</b>' if f and g else '') + '</span>'
LIC = {'CC0': 'publicdomain/zero/1.0', 'CC BY 2.0': 'by/2.0', 'CC BY 2.5': 'by/2.5', 'CC BY 4.0': 'by/4.0', 'CC BY-SA 2.0': 'by-sa/2.0', 'CC BY-SA 2.5': 'by-sa/2.5', 'CC BY-SA 3.0': 'by-sa/3.0', 'CC BY-SA 3.0 IGO': 'by-sa/3.0/igo', 'CC BY-SA 4.0': 'by-sa/4.0'}
def lic(l): u = LIC.get(l); return f'<a href="https://creativecommons.org/{"" if l == "CC0" else "licenses/"}{u}/" target="_blank" rel="noopener nofollow"><bdi>{l}</bdi></a>' if u else e(l)
def credit(p):
    return ''  # مصدر كل صورة ورخصتها بصفحة «مصادر الصور» (رابطها بآخر كل صفحة)
def talk(p):
    if not OPEN: return ''
    return f'''<section class="talk" id="talk" data-p="{p["id"]}"><div class="tk-b"><button type="button" class="sb" data-save aria-pressed="false">{ic("save",20)}<span>احفظ بحسابي</span></button><button type="button" class="sb" data-rep>{ic("alert",20)}<span>بلّغ عن مشكلة</span></button></div><p class="tk-say" role="status"></p>
<form class="tk-rep" hidden><label>شو المشكلة؟<select name="reason"><option value="closed">الرابط مغلق</option><option value="broken">الرابط ما بيفتح</option><option value="fake">رابط مزيف</option><option value="wrong">في معلومة غلط</option><option value="other">إشي ثاني</option></select></label><label>تفاصيل (اختياري)<textarea name="note" rows="2" maxlength="500"></textarea></label><button class="btn">ابعت البلاغ</button></form>
<h2>التعليقات <span class="tk-n"></span></h2><ul class="tk-l"></ul><form class="tk-new"><label class="sr" for="tkb">تعليقك</label><textarea id="tkb" rows="3" minlength="2" maxlength="600" required placeholder="اكتب تعليقك أو سؤالك"></textarea><button class="btn">ابعت التعليق</button><small>التعليق بيظهر بعد الموافقة. لا تكتب رقم هويتك أو رقم جوالك.</small></form></section>'''
def hero_card(p):
    s = SD[p['section']]
    return f'''<a class="post slide" href="@@/{p["path"]}/">{cover(p, ga=True, big=True)}<span class="tx"><span class="flag">{s[1]}</span><h3>{e(p["title"])}</h3><time>{when(p)}</time></span></a>'''
def big(p): return hero_card(p).replace('class="post slide"', 'class="post big"')
def post(p, cls='', top=False):
    s = SD.get(p['section'], SEC[1]); shop = p['section'] in SHOPK; cur = p.get('currency') or S.get('currency') or 'شيكل'
    txt = f'{p["title"]} {p.get("org","")} {p.get("category","")} {p.get("aid","")} {s[1]} {p["id"]}'
    pr = f'<b class="pr">{e(p["price1"])} {e(cur)}</b>' if shop and p.get('price1') else ''
    tg = f'<span class="badge tag">{e(p["tag"])}</span>' if p.get('tag') and len(str(p['tag'])) < 16 else ''
    sm = e(p.get('summary') or p.get('aid') or '')
    return f'''<a class="card post {cls} c-{s[0]}" href="@@/{p["path"]}/" data-k="{s[0]}"{" data-top=1" if top else ""} data-cat="{e(p.get("category",""))}" data-text="{e(txt)}">{cover(p)}<span class="tx"><span class="meta"><span class="sec">{s[1]}</span>{f"<time>{when(p)}</time>" if when(p) else ""}{badge(p)}{tg}</span><h3>{e(p["title"])}</h3>{f"<p>{sm}</p>" if sm else ""}{pr}</span></a>'''
def card(p): return post(p)
def card_old(p):
    s = SD.get(p['section'], SEC[1]); cur = p.get('currency') or S.get('currency') or 'شيكل'
    txt = f'{p["title"]} {p.get("org","")} {p.get("category","")} {p.get("aid","")} {s[1]} {p["id"]}'
    if p['section'] in SHOPK:
        pr = ''.join(f'<span>{l}: <b>{e(p[k])} {e(cur)}</b>{(" <s>بدل " + e(p["old_price"]) + "</s>") if k == "price1" and p.get("old_price") else ""}</span>' for l, k in [(p.get('price_label') or ('شهر' if p['section'] == 'sims' else 'السعر'), 'price1'), ('3 شهور', 'price3')] if p.get(k))
        if not pr and p.get('price_text'): pr = f'<span><b>{e(p["price_text"])}</b></span>'
        return f'''<a class="card prod c-{s[0]}" href="@@/{p["path"]}/" data-cat="{e(p.get("category",""))}" data-text="{e(txt)}">
<div class="ph"><span class="av sm">{org_av(p)}</span><div><h3>{e(p["title"])}</h3><small>{e(p.get("org",""))}</small></div></div>{"<div class='prices'>"+pr+"</div>" if pr else "<div class='prices'><span>الأسعار والباقات قريباً</span></div>"}<div class="meta"><span>{e(p.get("category",""))}</span></div></a>'''
    return f'''<a class="card c-{s[0]}" href="@@/{p["path"]}/" data-cat="{e(p.get("category",""))}" data-text="{e(txt)}">
<h3><span class="mini">{i3(s[0],30)}</span>{e(p["title"])}</h3><p>{e(p.get("summary") or p.get("aid") or "")}</p>
<div class="meta">{badge(p)}{"<span class='badge tag'>"+e(p["tag"])+"</span>" if p.get("tag") else ""}<span>{e(p.get("org",""))}</span><span>{s[1]}</span></div></a>'''
def org_av(p):
    nm = p.get('org') or p['title']
    if p.get('logo'): return f'<img src="@@/{str(p["logo"]).lstrip("/")}" alt="{e(nm)}" loading="lazy">'
    if p.get('icon') and f't-{p["icon"]}' in PH: return ic(f't-{p["icon"]}', 44)
    return e(re.sub(r'^ال', '', nm.strip())[:1])
def org_cls(p): return 'c-' + list(SD)[zlib.crc32((p.get('org') or p['title']).encode()) % len(SD)]
def org_tile(p):
    nm = p.get('org') or p['title']
    return f'<a class="org {org_cls(p)}" href="@@/{p["path"]}/" data-text="{e(nm)} {p["id"]}"><span class="av">{org_av(p)}</span><b>{e(nm)}</b></a>'
def ptile(p):
    s = SD.get(p['section'], SEC[1]); cur = p.get('currency') or S.get('currency') or 'شيكل'
    o = org_of(p) if p['section'] != 'orgs' else None
    nm = p.get('short') or p['title']
    if p.get('logo'): av = org_av(p)
    elif o and o.get('logo'): av = org_av(o)
    elif p.get('icon'): av = org_av(p)
    else: av = i3(s[0], 44)
    price = ''
    if p.get('price1'): price = f'<span class="pr"><b>{e(p["price1"])} {e(cur)}</b>' + (f' <s>بدل {e(p["old_price"])}</s>' if p.get('old_price') else '') + '</span>'
    elif p.get('price_text'): price = f'<span class="pr">{e(p["price_text"])}</span>'
    tg = f'<span class="badge tag">{e(p["tag"])}</span>' if p.get('tag') else ''
    sub = ''
    if p['section'] in SHOPK and NUM:
        msg = 'مرحباً، أريد الاشتراك في: ' + p['title'] + chr(10) + BASE + '/' + p['path'] + '/'
        sub = f'<a class="sub" href="https://wa.me/{NUM}?text={quote(msg)}" target="_blank" rel="noopener">{ic("chat",16)}للاشتراك اضغط هنا</a>'
    txt = f'{p["title"]} {p.get("org","")} {p.get("category","")} {p.get("aid","")} {s[1]} {p["id"]}'
    return f'<div class="ptile c-{s[0]}" data-cat="{e(p.get("category",""))}" data-text="{e(txt)}"><a class="pt" href="@@/{p["path"]}/"><span class="av">{av}</span><b>{e(nm)}</b>{price}<span class="pm">{badge(p)}{tg}</span></a>{sub}</div>'
NURSE = '<p><small>محتوى تعليمي لطلاب التمريض، ولا يغني عن استشارة الطبيب.</small></p>'
def empty_shop(p): return p['section'] in SHOPK and not (p.get('price1') or p.get('price3') or p.get('price_text'))
def ptable(items):
    # جدول مقارنة أسعار يتولد من بيانات المنشورات نفسها
    rows = ''
    for p in items:
        sp = p.get('specs') or []
        if isinstance(sp, str): sp = sp.split('\n')
        sp = [str(x).strip() for x in sp]
        val = lambda k: next((x.split(':', 1)[1].strip() for x in sp if x.startswith(k + ':')), '')
        rows += f'<tr><td><a href="@@/{p["path"]}/">{e(p.get("short") or p["title"])}</a></td><td>{e(p["price1"])}</td><td>{e(val("الحزمة").split(" (")[0]) or "—"}</td><td>{e(val("المدة")) or "—"}</td><td>{e(re.sub(r"\D", "", val("التجديد كل شهر"))) or "—"}</td></tr>'
    ren = any('التجديد كل شهر:' in str(p.get('specs')) for p in items)
    heads = ['الشريحة', 'السعر بالشيكل', 'الحزمة', 'المدة', 'التجديد']; drop = {3} if ren else {3, 4}
    if items[0]['section'] != 'sims': heads[0] = 'الحزمة'; drop = {2, 4}
    def keep(m): return '<tr>' + ''.join(c for n, c in enumerate(re.findall(r'<td>.*?</td>', m.group(1))) if n not in drop) + '</tr>'
    return '<div class="cmpw"><table class="cmp"><thead><tr>' + ''.join(f'<th>{h}</th>' for n, h in enumerate(heads) if n not in drop) + '</tr></thead><tbody>' + re.sub(r'<tr>(.*?)</tr>', keep, rows) + '</tbody></table></div>'
def unitcost(p, same):
    # كم بتكلفك الحزمة فعلياً: حساب من السعر والمواصفات، ومقارنة بأرخص خيار من نفس النوع
    def q(x):
        s = ' '.join(x['specs'] if isinstance(x.get('specs'), list) else [str(x.get('specs') or '')]) if x.get('specs') else ''
        try: pr = float(x['price1'])
        except ValueError: return None
        mon = 3 if re.search(r'المدة: *3', s) else .5 if 'أسبوعان' in s else .25 if 'أسبوعي' in s else 1
        mn = re.search(r'(\d+) دقيقة', s); ms = re.search(r'(\d+) رسالة', s); gb = re.search(r'(\d+) جيجا', s)
        return dict(pr=pr, mon=mon, mn=int(mn[1]) if mn else 0, ms=int(ms[1]) if ms else 0, gb=int(gb[1]) * (mon if 'كل شهر' in s else 1) if gb else 0, two='رقمين' in s, net='غير محدود' in s)
    m = q(p)
    if not m: return ''
    n2 = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'); L = []
    if m['mon'] == 3: L.append(f'كل شهر يكلفك نحو {n2(m["pr"]/3)} شيكل.')
    elif m['mon'] == 1: L.append(f'في اليوم نحو {n2(m["pr"]/30)} شيكل.')
    else: L.append(f'إذا كررتها طوال الشهر تدفع نحو {n2(m["pr"]/m["mon"])} شيكل.')
    if m['mn']: L.append(f'الدقيقة بنحو {n2(m["pr"]/m["mn"]*100)} أغورة' + ('، لكن الاتصال على رقمين فقط.' if m['two'] else '.'))
    elif m['ms']: L.append(f'الرسالة بنحو {n2(m["pr"]/m["ms"]*100)} أغورة.')
    if m['gb']: L.append(f'كل 10 جيجا بنحو {n2(m["pr"]/m["gb"]*10)} شيكل.')
    o = [(x, q(x)) for x in same if x.get('org') == p.get('org') or p['section'] == 'sims']; k = 'gb' if m['gb'] else 'mn' if m['mn'] else 'ms' if m['ms'] else ''
    o = [(x, y) for x, y in o if y and k and y[k] and y['two'] == m['two'] and y['net'] == m['net'] and y['mon'] == m['mon']]
    if o:
        x, y = min(o, key=lambda z: z[1]['pr'] / z[1][k])
        if y['pr'] / y[k] < m['pr'] / m[k]: L.append(f'الأوفر من نفس النوع والمدة: <a href="@@/{x["path"]}/">{e(x.get("short") or x["title"])}</a>.')
        elif len(o) > 1: L.append('هذا أوفر خيار عندنا من نفس النوع والمدة حسب السعر المكتوب.')
    return '<h2 class="h">كم تكلفك فعلياً</h2><ul class="specs">' + ''.join(f'<li>{x}</li>' for x in L) + '</ul>'
def edu_guide():
    # دليل الرزم: جدول يتولد من المنشورات نفسها
    ed = [x for x in visible if x['section'] == 'edu']; h = ''
    for n in range(1, 15):
        p = next((x for x in ed if x['slug'] == f'edu-g{n}'), None)
        if not p: continue
        m = re.findall(r'^\| ([^|]+) \| \[', p['body'], re.M); nm = re.sub(r'^الرزم التعليمية (للصف )?|: تحميل.*$', '', p['title'])
        h += f'<tr><td><a href="@@/{p["path"]}/">{e(nm)}</a></td><td>{e("، ".join(m))}</td></tr>'
    an = ''.join(f'<li><a href="@@/{p["path"]}/">{e(re.sub(r" PDF.*$", "", p["title"]))}</a></li>' for p in ed if p.get('tag') == 'مجابة')
    tw = next((x for x in ed if 'توجيهي 2027' in x['title']), None); mo = next((x for x in ed if x['slug'] == 'edu-moe'), None)
    return ('<section class="rel edg"><h2>ما هي الرزم التعليمية</h2><p>الرزمة ملف مختصر يجمع الدروس الأساسية لكل مادة، أعدّته وزارة التربية والتعليم حتى يكمل الطالب دراسته من البيت أو مركز الإيواء. كل الملفات هنا PDF، وتفتح بدون تسجيل.</p>'
            f'<h2>المواد الموجودة لكل صف</h2><div class="cmpw"><table class="cmp"><thead><tr><th>الصف</th><th>المواد</th></tr></thead><tbody>{h}</tbody></table></div>'
            f'<h2>الرزم المجابة</h2><p>حل السؤال وحدك أولاً، ثم افتح الملف للتصحيح.</p><ul class="specs">{an}</ul><h2>أي نسخة أدرس</h2><ul class="specs">'
            + (f'<li>ملفات الصفوف مرفوعة في خريف 2024. قارنها قبل الطباعة مع <a href="@@/{mo["path"]}/">الرزم المعتمدة لهذا العام</a>.</li>' if mo else '')
            + (f'<li>طلاب التوجيهي: ابدأ من <a href="@@/{tw["path"]}/">الدروس المحذوفة في توجيهي 2027</a>، حتى لا تدرس درساً غير مطلوب.</li>' if tw else '')
            + '<li>إذا كان الإنترنت ضعيفاً، فحمّل مادة واحدة كل مرة بدل المجلد كاملاً.</li></ul><h2>التحميل والطباعة</h2><ul class="specs"><li>افتح المادة من جدول صفك، ثم اضغط علامة التنزيل ليبقى الملف عندك بدون إنترنت.</li><li>اطبع صفحتين على كل وجه، ووجهين لكل ورقة، فتوفر ثلاثة أرباع الورق.</li><li>لا طابعة عندك؟ يكتب الطالب رقم السؤال والجواب فقط على دفتره، ويقرأ السؤال من الجوال.</li><li>ملفات الصفوف من المكتبة الفلسطينية الشاملة، ونحن ننقل الرابط. الملفات المجابة من إعداد منصتنا.</li></ul></section>')
def sec_guide(k):
    # مقدمة مفيدة تحت قوائم الأقسام القصيرة (content/secguide.md: ## قسم)، وجدول الجامعات بيتولد من المنشورات
    f = f'{R}/content/secguide.md'
    if not os.path.exists(f): return ''
    m = re.search(rf'^=== {k}\n(.*?)(?=^=== |\Z)', open(f, encoding='utf8').read(), re.M | re.S)
    if not m: return ''
    t = m[1]
    if '[[جدول الجامعات]]' in t:
        rows = ''
        for p in [x for x in visible if x['section'] == 'unis']:
            r_ = [[c.strip() for c in l.strip().strip('|').split('|')] for l in p['body'].split('\n') if l.startswith('|')]
            r_ = [c for c in r_ if len(c) == 4 and re.search(r'\d', c[3]) and 'الدبلوم' not in c[0]]
            if not r_: continue
            g = lambda w: next((c[3] for c in r_ if c[0].startswith(w)), '-')
            rows += f'| [{p["title"].split(" (")[0]}](/{p["path"]}/) | {g("التمريض")} | {g("الهندسة")} | {min(int(re.search(r"[0-9]+", c[3])[0]) for c in r_)} |\n'
        t = t.replace('[[جدول الجامعات]]', '| الجامعة | التمريض | الهندسة | أقل سعر ساعة |\n|---|---|---|---|\n' + rows)
    return f'<section class="rel edg">{md(t).replace("<table>", '<div class="cmpw"><table class="cmp">').replace("</table>", "</table></div>")}</section>'
def packkey(p):
    # كل شريحة أو حزمة بسعر ثابت بتنعرض جوا صفحة وحدة قوية بدل صفحة لحالها
    if p['section'] not in ('sims', 'topup') or not re.fullmatch(r'\d+(\.\d+)?', str(p.get('price1') or '')): return ''
    if p['section'] == 'sims': k = 'esim' if 'sim' in str(p.get('category', '')).lower() else 'plastic'
    else: k = 'chat' if 'غير محدود' in str(p.get('specs')) else 'mins'
    return k if k in PACK else ''
def packto(p):
    # وين راحت الصفحة المدموجة: باقة متجر، أو فصل بدليل، أو صفحة بديلة كاملة
    if p.get('into') in GUIDE: return f'/{GUIDE[p["into"]]["path"]}/#b{p["id"]}'
    if p.get('moved') in GUIDE: return f'/{GUIDE[p["moved"]]["path"]}/'
    return f'/{PACK[packkey(p)]["path"]}/#b{p["id"]}' if packkey(p) else ''
def membhtml(g):
    out = ''; L = sorted(MEMB.get(g['slug'], []), key=lambda x: (x.get('rank') or 99, x['slug']))
    for x in L:
        b = re.sub(r'(?ms)^## (تنبيه|إلى أن تفتح الدورة القادمة)\s*\n.*?(?=^## |\Z)', '', x['body'])
        h = re.sub(r'<(/?)h3', r'<\1h4', md(b)); h = re.sub(r'<(/?)h2', r'<\1h3', h)
        lk = [(x['link'], x.get('link_label') or 'الموقع الرسمي')] if x.get('link') else []
        lk += [(y['url'], y.get('label') or 'رابط') for y in (x.get('buttons') or []) if isinstance(y, dict) and y.get('url') and y.get('url') != x.get('link')]
        pg = ''.join(f'<li><a href="@@/{y["path"]}/">{e(y["title"])}</a></li>' for y in progs.get(x['slug'], []))
        lg = f'<img src="@@/{e(str(x.get("logo")).lstrip("/"))}" alt="" width="46" height="46" loading="lazy">' if x.get('logo') else ''
        out += f'<section class="mb" id="b{x["id"]}"><header>{lg}<h2>{e(x["title"])}</h2></header>{h}' + (f'<h3>روابط التسجيل والبرامج</h3><ul>{pg}</ul>' if pg else '') + ('<p class="mbl">' + ' · '.join(f'<a href="{e(u)}" target="_blank" rel="noopener nofollow">{e(n)}</a>' for u, n in lk) + '</p>' if lk else '') + '</section>'
    return out
def packhtml(key):
    L = [x for x in cmp_items('sims' if key in ('esim', 'plastic') else 'topup') if packkey(x) == key]; out = ''
    tb = ''.join(f'<tr><td><a href="#b{x["id"]}">{e(x.get("short") or x["title"])}</a></td><td>{e(x["price1"])} شيكل</td></tr>' for x in L)
    for x in L:
        sp = x.get('specs') or []; sp = sp if isinstance(sp, list) else str(sp).split('\n')
        uc = re.sub(r'^.*?<ul class="specs">|</ul>$', '', unitcost(x, [y for y in L if y is not x]), flags=re.S)
        msg = quote(f'مرحباً، أريد شراء: {x["title"]}\nالسعر: {x["price1"]} شيكل\n{BASE}/{x["path"]}/')
        lg = f'<img src="@@/{e(str(x.get("logo")).lstrip("/"))}" alt="" width="46" height="46" loading="lazy">' if x.get('logo') else ''
        old = f' <s>بدل {e(x["old_price"])}</s>' if x.get('old_price') else ''
        out += f'<section class="pk" id="b{x["id"]}"><header>{lg}<h3>{e(x["title"])}</h3></header><p class="pkp"><b>{e(x["price1"])} شيكل</b>{old}</p><ul class="specs">' + ''.join(f'<li>{e(str(s))}</li>' for s in sp) + uc + f'</ul><a class="btn buy" href="https://wa.me/{NUM}?text={msg}" target="_blank" rel="noopener">{ic("chat",20)}اطلبها عبر واتساب</a></section>'
    return f'<div class="cmpw"><table class="cmp"><thead><tr><th>الباقة</th><th>السعر</th></tr></thead><tbody>{tb}</tbody></table></div><div class="pks">{out}</div>'
def cmp_items(k): return sorted([x for x in visible if x['section'] == k and x.get('price1')], key=lambda x: float(x['price1']) if re.fullmatch(r'\d+(\.\d+)?', str(x['price1'])) else 9999)
# صفحة متجر الشرائح
SIMC = {'cellcom': ('سلكوم', '#7a2fd0'), 'wecom': ('ويكوم', '#c92800'), 'hot-mobile': ('هوت موبايل', '#23232b'), 'pelephone': ('بيليفون', '#1526cf'), 'partner': ('بارتنر', '#0a756d'), 'aloha': ('ألوها', '#1f2e74'), '019-mobile': ('019 موبايل', '#b3142e'), 'rami-levy': ('رامي ليفي', '#a1186b')}
SIMREN = lambda sp, k: next((re.sub(r'\D', '', x.split(':', 1)[1]) for x in sp if x.startswith(k + ':')), '')
def sims_page():
    it = []
    for p in visible:
        if p['section'] != 'sims' or p.get('store') is False or not re.fullmatch(r'\d+(\.\d+)?', str(p.get('price1') or '')): continue
        sp = [str(x) for x in ([p['specs']] if isinstance(p.get('specs'), str) else p.get('specs') or [])]; tx = p['title'] + ' ' + str(p.get('org', '')) + ' ' + ' '.join(sp)
        c = re.sub(r'\.\w+$', '', str(p.get('logo') or '').split('/')[-1]); c = c if c in SIMC else next((k for k, v in SIMC.items() if v[0] in tx or k.split('-')[0] in tx.lower()), '')
        if not c: continue
        gb = re.search(r'(\d+)\s*(?:جيجا|GB)', ' '.join(sp) + ' ' + p['title'], re.I); pr = float(p['price1'])
        it.append(dict(p=p, c=c, n=SIMC[c][0], gb=int(gb.group(1)) if gb else 0, pr=int(pr) if pr == int(pr) else pr, pl=not re.search(r'eSIM|إلكترون', str(p.get('category', '')) + p['title'], re.I), m=3 if re.search(r'المدة:\s*3|–\s*3 شهور', ' '.join(sp) + ' ' + p['title']) else 1, r=SIMREN(sp, 'التجديد كل شهر'), r3=SIMREN(sp, 'تجديد 3 شهور')))
    it.sort(key=lambda x: (x['pr'], -x['gb']))
    if len(it) < 3: return ''
    wa = lambda t: f'https://wa.me/{NUM}?text={quote(t)}'
    ty = lambda x: 'شريحة بلاستيك' if x['pl'] else 'شريحة إلكترونية eSIM'
    order = lambda x: wa(f'مرحباً، بدي أطلب: {x["p"]["title"]}\nالسعر: {x["pr"]} شيكل\n{BASE}/{x["p"]["path"]}/')
    big = lambda x: f'<b class="gb"><i>{x["gb"]}</i> جيجا</b>' if x['gb'] else '<b class="gb"><i>3</i> شهور</b>'
    per = lambda x: ('لثلاثة شهور، يعني نحو ' + str(round(x['pr'] / 3)) + ' بالشهر') if x['m'] == 3 else 'شامل الشريحة وأول شهر'
    pick = []
    for f, w in ((lambda x: not x['pl'] and x['gb'] == 500, 'الأرخص مع 500 جيجا'), (lambda x: x['pl'] and x['c'] == 'wecom', 'أرخص تجديد'), (lambda x: x['m'] == 3, '3 شهور مرة وحدة'), (lambda x: x['pl'] and x['c'] == 'cellcom', 'شريحة جديدة')):
        x = next((x for x in it if f(x) and x not in [q for q, _ in pick]), None)
        if x: pick.append((x, w))
    offer = ''.join(f'<li class="of" style="--k:{SIMC[x["c"]][1]}"><div class="oh"><img src="@@/assets/img/{x["c"]}.webp" alt="" width="52" height="52"><div><b>{x["n"]}</b><small>{"شريحة بلاستيك" if x["pl"] else "شريحة eSIM"}</small></div><em>{w}</em></div>{big(x)}<div class="ob"><div><strong>{x["pr"]} شيكل</strong><small>{per(x)}</small></div><a href="{order(x)}" target="_blank" rel="noopener">اطلبها</a></div></li>' for x, w in pick)
    def chips_(x):
        l = ([f'التجديد {x["r"]} شيكل'] if x['r'] and x['m'] == 1 else []) + ([f'3 شهور بـ{x["r3"]} شيكل'] if x['r3'] else []) + (['اسأل عن حجم الحزمة'] if not x['gb'] else []) + (['الحزمة كل شهر، لمدة 3 شهور'] if x['gb'] and x['m'] == 3 else [])
        return '<ul class="sf">' + ''.join(f'<li>{y}</li>' for y in l) + '</ul>' if l else ''
    cos = [c for c in SIMC if any(x['c'] == c for x in it)]
    card = ''.join(f'<li class="scd" style="--k:{SIMC[x["c"]][1]}" data-t="{"p" if x["pl"] else "e"}" data-c="{x["c"]}" data-g="{x["gb"]}" data-p="{x["pr"]}"><a class="si" href="@@/{x["p"]["path"]}/"><img src="@@/assets/img/{x["c"]}.webp" alt="" loading="lazy" width="46" height="46"><span><b>{x["n"]}</b><small>{ty(x)}</small></span></a>{big(x)}{chips_(x)}<div class="sp"><strong>{x["pr"]} <small>شيكل، {"شهر" if x["m"] == 1 else "3 شهور"}</small></strong><a href="@@/{x["p"]["path"]}/">التفاصيل</a><a class="so" href="{order(x)}" target="_blank" rel="noopener">{ic("whatsapp",20)}اطلبها</a></div></li>' for x in it)
    ren = [x for x in it if x['r'] and x['m'] == 1]; ren.sort(key=lambda x: int(x['r']))
    rens = ''.join(f'<label class="rr" style="--k:{SIMC[x["c"]][1]}"><input type="radio" name="rn" value="{x["n"]}، شهر بـ{x["r"]} شيكل"><img src="@@/assets/img/{x["c"]}.webp" alt="" loading="lazy" width="38" height="38"><span>{x["n"]}</span><b>{x["r"]} شيكل<small>شهر</small></b></label>' + (f'<label class="rr" style="--k:{SIMC[x["c"]][1]}"><input type="radio" name="rn" value="{x["n"]}، 3 شهور بـ{x["r3"]} شيكل"><img src="@@/assets/img/{x["c"]}.webp" alt="" loading="lazy" width="38" height="38"><span>{x["n"]}</span><b>{x["r3"]} شيكل<small>3 شهور</small></b></label>' if x['r3'] else '') for x in ren)
    lo = min(x['pr'] for x in it if x['m'] == 1)
    return f'''<div class="store"><header class="sthd"><h1>شرائح الإنترنت</h1><p>إنترنت من {lo} شيكل بالشهر. شرائح جديدة ومفعّلة، والطلب عبر واتساب.</p></header>
<section aria-label="عروض مميزة"><ul class="ofs" id="ofs">{offer}</ul><div class="dots" id="dots" aria-hidden="true"></div></section>
<h2>ماذا تحتاج؟</h2><nav class="need"><a href="#list" data-go="e"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h4v4h-4zM25 24h3v4h-6v-3h3z"/></svg><b>شريحة إلكترونية</b><small>eSIM تصلك برمز QR</small></a><a href="#list" data-go="p"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 3h12l6 6v20H7zM11 15v9h10v-9z"/></svg><b>شريحة بلاستيك</b><small>جديدة ومفعّلة شهر</small></a><a href="#renew"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5a11 11 0 0 1 9 4.700V5h3v10H18v-3h5a8 8 0 1 0 1 6h3A11 11 0 1 1 16 5z"/></svg><b>تجديد شريحتي</b><small>من {min(int(x["r"]) for x in ren)} شيكل بالشهر</small></a><a href="#net"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 21h5v7H4zM13.500 14h5v14h-5zM23 5h5v23h-5z"/></svg><b>أي شبكة أختار؟</b><small>قبل ما تشتري</small></a></nav>
<h2 id="list">كل الباقات</h2><div class="seg" role="group" aria-label="نوع الشريحة"><button type="button" data-t="" aria-pressed="true">الكل</button><button type="button" data-t="e" aria-pressed="false">إلكترونية</button><button type="button" data-t="p" aria-pressed="false">بلاستيك</button></div>
<div class="cos" role="group" aria-label="الشركة"><button type="button" data-c="" aria-pressed="true">كل الشركات</button>{"".join(f'<button type="button" data-c="{c}" aria-pressed="false"><img src="@@/assets/img/{c}.webp" alt="" width="24" height="24">{SIMC[c][0]}</button>' for c in cos)}</div>
<div class="srt"><p id="cnt" role="status"></p><label>رتّب حسب <select id="srt"><option value="p">الأرخص</option><option value="g">الأكثر جيجا</option></select></label></div>
<ul class="scs" id="scs">{card}</ul><p class="none" id="nos" hidden>ما في باقة بهالاختيار. جرّب شركة ثانية أو اختار "الكل".</p>
<section class="ren" id="renew"><h2>جدّد شريحتك</h2><p>اختار شركتك واكتب رقم الشريحة، وبنكمّل معك على واتساب.</p><form id="rf"><div class="rrs">{rens}</div><label class="rn">رقم الشريحة<input id="rnum" type="tel" inputmode="tel" dir="ltr" maxlength="15" placeholder="05X XXX XXXX" autocomplete="off"></label><p class="say bad" id="rsay" role="status"></p><button class="so">{ic("whatsapp",20)}جدّد عبر واتساب</button></form></section>
<section class="net" id="net"><h2>أي شبكة أختار؟</h2><ol><li><b>اسأل جيرانك.</b> قوة الشبكة بتختلف من منطقة لمنطقة. اسأل أقرب ناس عليك أي شركة أقوى عندهم.</li><li><b>افحص جوالك للشريحة الإلكترونية.</b> اتصل على <bdi dir="ltr">*#06#</bdi>. إذا ظهر رقم EID، فجوالك بيدعمها غالباً. إذا ما ظهر، خد بلاستيك.</li><li><b>مش متأكد؟</b> <a href="{wa("مرحباً، بدي أعرف أي شبكة أنسب لمنطقتي. منطقتي: ")}" target="_blank" rel="noopener">اكتبلنا منطقتك ونوع جوالك</a> قبل ما تدفع.</li></ol></section>
{'<nav class="gds"><a href="@@/' + PACK["esim"]["path"] + '/">دليل شريحة eSIM: التركيب وحل المشاكل</a><a href="@@/' + PACK["plastic"]["path"] + '/">دليل الشريحة البلاستيك والتجديد</a></nav>' if "esim" in PACK and "plastic" in PACK else ''}<section class="how"><h2>كيف تطلب؟</h2><ol><li>اختار الباقة واضغط "اطلبها".</li><li>بنأكدلك التوفر على واتساب، وبتدفع بالمحفظة.</li><li>بتستلم الشريحة أو رمز QR وبتشغّلها.</li></ol></section>{payhtml()}
<div class="note shopnote">{ic("info",20)}<span>هذا متجر الموقع ولا علاقة له بالمساعدات أو بأي مؤسسة. نحن غير تابعين للشركات المذكورة، والأسماء والشعارات لأصحابها. اقرأ <a href="@@/refund/">الضمان والاسترجاع</a>.</span></div></div>
<script>window.SW="{NUM}"</script><script src="../assets/sims.js?v={VER}"></script>'''
def tgbtn():
    u = S.get('telegram_channel') or S.get('telegram'); g = S.get('whatsapp_group')
    out = f'<a class="btn alt tgsub" href="{e(u)}" target="_blank" rel="noopener">{ic("send",20)}تنبيهات تيليجرام</a>' if u else ''
    if g: out += f'<a class="btn alt tgsub" href="{e(g)}" target="_blank" rel="noopener">{ic("chat",20)}مجموعة واتساب</a>'
    return out
def payhtml():
    return '<div class="pay"><b>طرق الدفع المتوفرة</b><div class="paylogos">' + ''.join(f'<span class="pl"><img src="@@/assets/img/{f}.webp" alt="{n}" loading="lazy"><small>{n}</small></span>' for f, n in PAYLOGOS) + '</div><p>تُرسل لك تفاصيل الدفع عبر واتساب عند تأكيد الطلب.</p></div>'
def write(path, content):
    fp = os.path.join(R, path); os.makedirs(os.path.dirname(fp) or R, exist_ok=True)
    open(fp, 'w', encoding='utf8').write(content)
def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(items)]}

man = os.path.join(R, '.built.json')
if os.path.exists(man):
    for d in json.load(open(man)): shutil.rmtree(os.path.join(R, d), ignore_errors=True)
built = []; posts = []; used = set()
LEGACY_UNTIL = '2026-11-20'
raw = []
for f in sorted(os.listdir(f'{R}/content/posts')):
    if not f.endswith('.md'): continue
    d, b = read(f'{R}/content/posts/{f}')
    d['slug'] = f[:-3]; d['body'] = b; d['section'] = d.get('section') or 'aid'
    d['date'] = ds(d.get('date')) or '2000-01-01'
    raw.append(d)
for d in raw:
    if d.get('id'): used.add(int(d['id']))
for d in sorted(raw, key=lambda x: (0 if x['date'] <= LEGACY_UNTIL else 1, x['slug'])):
    if d.get('id'): n = int(d['id'])
    else:
        n = zlib.crc32(d['slug'].encode()) % 9000 + 1000
        while n in used: n += 1
        used.add(n)
    d['id'] = n; d['path'] = str(n)
    d['legacy'] = f'{d["slug"]}-{n}' if d['date'] <= LEGACY_UNTIL and not str(d['slug']).isdigit() else None
    if not S.get('show_old_price'): d.pop('old_price', None)
    posts.append(d)
posts.sort(key=lambda x: (x['date'], str(x.get('at') or '')), reverse=True)
HUB = next((p['path'] for p in posts if p.get('bookshelf')), '')  # صفحة مكتبة كتب التمريض
orgs = [p for p in posts if p['section'] == 'orgs']
OGR = [('med', 'منظمات طبية'), ('child', 'الأطفال والتعليم'), ('un', 'وكالات الأمم المتحدة'), ('gov', 'جهات حكومية'), ('rights', 'مساعدة قانونية وحقوق'), ('arab', 'مؤسسات عربية وهلال أحمر'), ('turkey', 'جمعيات تركية'), ('muslim', 'مؤسسات إسلامية دولية'), ('church', 'مؤسسات كنسية تخدم الجميع'), ('relief', 'إغاثة وتنمية')]
by_slug = {p['slug']: p for p in orgs}; by_name = {p.get('org'): p for p in orgs if p.get('org')}
def org_of(p):
    if p['section'] == 'orgs': return None
    return by_slug.get(p.get('of')) or by_name.get(p.get('org'))
progs = {}
for p in posts:
    o = org_of(p)
    if o: progs.setdefault(o['slug'], []).append(p)
visible = [p for p in posts if status(p) != 'closed']
PACK = {str(p['pack']): p for p in visible if p.get('pack')}
GUIDE = {p['slug']: p for p in visible}
MEMB = {}
for p in visible:
    if p.get('into') in GUIDE: MEMB.setdefault(p['into'], []).append(p)
closed = sorted([p for p in posts if status(p) == 'closed'], key=lambda x: ds(x.get('close_date')) or x['date'], reverse=True)
search = '<input id="q" type="search" placeholder="ابحث بالاسم أو النوع أو رقم المنشور" aria-label="بحث">'
gsearch = '<div class="sbox"><input id="gq" data-gs="drop" type="search" placeholder="ابحث عن مساعدة أو مؤسسة أو رابط" aria-label="بحث في الموقع" autocomplete="off"><div class="sdrop" id="gdrop" hidden></div></div>'
lsearch = search + f'<a class="gsl" id="gsl" href="@@/search/">{ic("search",16)}بحث في كل الموقع</a>'
note = f'<a class="note" href="@@/warning/">{ic("alert",20)}<span>احذر من الروابط المزيفة: ادخل فقط من الروابط الرسمية. تعرّف كيف تتحقق.</span></a>'
elig = f'<a class="note okn" href="@@/eligibility/">{ic("check",20)}<span>هل أستحق؟ اختر وضعك وشوف الروابط المناسبة لك.</span></a><div class="tgp">{tgbtn()}</div>'
nonshop = [p for p in visible if p['section'] not in SHOPK]
# رف كتب التمريض: أي منشور فيه shelf بيصير له أيقونة كتاب
SHELF = [('basics', 'أساسيات المهنة'), ('body', 'الجسم ووظائفه'), ('anat2', 'تشريح 2 فصلاً فصلاً، مع النطق'), ('drugs', 'الأدوية'), ('ph1', 'أدوية 1، فصول الكتاب مع النطق'), ('ph2', 'أدوية 2، فصول الكتاب مع النطق'), ('med', 'الباطني والطوارئ'), ('family', 'الأم والطفل'), ('mind', 'الصحة النفسية'), ('sci', 'العلوم المساندة')]
BOOKS = [p for k, _ in SHELF for p in sorted([x for x in visible if x.get('shelf') == k], key=lambda x: x.get('shelf_order') or 99)]
def bktile(p): nm = p.get('shelf_name') or p.get('short') or p['title']; return f'<a class="bk k-{p["shelf"]}" href="@@/{p["path"]}/" aria-label="{e(p["title"])}"><span class="bc">{ic("bk-" + str(p.get("icon") or ""), 44) if "bk-" + str(p.get("icon") or "") in PH else ic("books", 44)}</span><b>{e(nm)}</b></a>'
CHK = ('anat2', 'ph1', 'ph2'); CHAP = [p for p in BOOKS if p['shelf'] in CHK]; BOOKS = [p for p in BOOKS if p['shelf'] not in CHK]  # فصول منفصلة، ما بتنعد كتب
# مجلدات: أيقونة وحدة لكل كتاب بتفتح صفحته، وجوّاها أيقونات فصوله ([[فصول]] بالمنشور)
FOLD = [p for k in ('ph1', 'ph2') for p in visible if p.get('chapters') == k]
def chgrid(k): return '<div class="bks">' + ''.join(bktile(p) for p in CHAP if p['shelf'] == k) + '</div>'
def folders():
    if not FOLD: return ''
    return '<div class="flds">' + ''.join(f'<a class="fld k-{p["chapters"]}" href="@@/{p["path"]}/">{ic("bk-" + p["icon"], 56)}<span><b>{e(p["folder"])}</b><small>{n} {"فصول" if n < 11 else "فصلاً"} مع النطق</small></span></a>' for p in FOLD for n in [sum(x['shelf'] == p['chapters'] for x in CHAP)]) + '</div>'
def shelves(): return ''.join(f'<h2>{t} <small>({f"{n} " + ("فصول" if n < 11 else "فصلاً") if k in CHK else "كتابان" if n == 2 else str(n) + (" كتب" if 2 < n < 11 else " كتاب")})</small></h2><div class="bks">' + ''.join(bktile(p) for p in BOOKS + CHAP if p['shelf'] == k) + '</div>' for k, t in SHELF if k not in ('ph1', 'ph2') for n in [sum(p['shelf'] == k for p in BOOKS + CHAP)] if n)
CNT = {k: sum(p['section'] == k for p in visible) for k in SD}
def pick(k, n): return [p for p in visible if p['section'] == k and not empty_shop(p) and not p.get('shelf')][:n]
newest = lambda k, n=99: sorted(pick(k, 99), key=lambda p: (p['date'], str(p.get('at') or '')), reverse=True)[:n]
wp = lambda p: bool(p.get('logo') or org_of(p) or known(p)) and 'القدم' not in p['title']
slides = []
for k in ('aid', 'nursing', 'news', 'orgs', 'grants', 'books'):
    c = newest(k); c = [p for p in c if wp(p)] or c
    slides += c[:1]
BN = [0]
def block(k, kind='list', title=None):
    c = newest(k) if k not in SHOPK else pick(k, 99)
    used = {p['path'] for p in slides}; c = [p for p in c if p['path'] not in used] or c
    if not c: return ''
    BN[0] += 1; rv = ' rv' if BN[0] % 2 else ''  # صف يتحرك يمين وصف شمال
    head = f'<div class="bh"><h2>{title or SD[k][1]}</h2><a href="@@/{k}/">عرض الكل{ic("more",16)}</a></div>'
    if kind == 'list':
        lead = next((p for p in c if wp(p)), c[0]); rest = [p for p in c if p is not lead]; more = rest[4:]; rest = rest[:4]
        inner = f'<div class="split">{big(lead)}<div class="mini-list">{"".join(post(p) for p in rest)}</div></div>' + (f'<div class="rail lites{rv}">{"".join(post(p, "lite") for p in more)}</div>' if more else '')
    elif kind == 'rail': inner = f'<div class="rail{rv}">' + ''.join(post(p, 'tall') for p in c) + '</div>'
    elif kind == 'logos': c = [p for p in c if not p.get('group')]; inner = f'<div class="rail logos{rv}">' + ''.join(org_tile(p) for p in c) + '</div>'
    elif kind == 'shop': inner = f'<div class="rail{rv}">' + ''.join(ptile(p) for p in [x for x in c if not empty_shop(x)]) + '</div>'
    return f'<section class="blk">{head}{inner}</section>'
WH = [('nursing', 'التمريض'), ('aid', 'المساعدات'), ('news', 'آخر الأخبار'), ('eligibility', 'هل أستحق؟'), ('orgs', 'المؤسسات'), ('wallets', 'المحافظ والبنوك'), ('unis', 'الجامعات'), ('books', 'الكتب والروايات'), ('ai', 'اشتراكات الذكاء'), ('topup', 'شحن الرصيد'), ('sims', 'شرائح الإنترنت'), ('grants', 'المنح الدراسية'), ('edu', 'الرزم التعليمية')]
WH = WH[1:] + WH[:1]
if OPEN: WH[1:1] = [('cafe', 'كافيهات ومطاعم'), ('events', 'المناسبات والأفراح'), ('sites', 'أنشئ موقعك')]
WH[2:2] = [('code', 'تعليم البرمجة')]
SP = dict(code='code', aid='food-parcel', news='phone', nursing='vitals', edu='notebook', grants='istanbul', unis='gaza-uni', orgs='tents', wallets='phone-call', books='', ai='laptop', topup='phone', sites='sites', events='events', cafe='cafe', sims='nano-sim', eligibility='child-check')
def spic(k): f = 'assets/img/zikola-3-cover.webp' if k == 'books' else f'assets/img/ph/{SP.get(k)}-s.webp'; return f if os.path.exists(f'{R}/{f}') else ''
apps = ''.join(f'<a href="@@/{k}/" data-n="{CNT.get(k) or ""}"><img src="@@/{spic(k)}" alt="" width="56" height="56" loading="lazy"><span>{n}</span></a>' for k, n in WH)
# الفيد: كل منشور بملء الشاشة
def feed_img(p):
    if pic(p): return quote(pic(p))
    o = org_of(p) if p['section'] != 'orgs' else None
    return quote(str(p.get('logo') or (o or {}).get('logo') or known(p) or '').lstrip('/'))
def feed_item(p):
    shop = p['section'] in SHOPK
    d = {'i': p['path'], 't': p['title'], 's': p['section'], 'd': when(p), 'g': feed_img(p), 'c': 1 if pic(p) else 0, 'l': quote(logo_of(p)) if pic(p) else '', 'gn': gradeno(p), 'p': str(p.get('price1') or '') if shop else '',
         'm': '' if shop else re.sub(r'\s+', ' ', str(p.get('summary') or p.get('aid') or '')).strip()[:150]}
    return {k: v for k, v in d.items() if v}
FEED = sorted([p for p in visible if not empty_shop(p)], key=lambda p: (p['date'], str(p.get('at') or '')), reverse=True)
FT = [p for p in (next((x for x in FEED if x['section'] == k and x not in slides and (pic(x) or k != 'books')), None) for k in ('books', 'nursing', 'sims', 'aid', 'edu', 'grants', 'orgs', 'news')) if p]
def feed_tile(p, n):
    c = pic(p); g = quote(small(c)) if c else feed_img(p)
    return f'<a class="ft t{n % 4}{" full" if c else ""}" href="@@/feed/#{p["path"]}">' + (f'<img class="fi" src="@@/{g}" alt="" loading="lazy">' if c else f'<i class="ga">{ic(p["section"],40)}</i><span class="tl">' + (f'<img src="@@/{g}" alt="" loading="lazy">' if g else ic(p['section'], 34)) + '</span>') + f'<b>{e(p["title"])}</b></a>'
def modd(p): return max(ds(p.get('verified')), p['date'])
def capped(ps, n, each):
    out = []; seen = {}
    for p in ps:
        if seen.get(p['section'], 0) < each: out.append(p); seen[p['section']] = seen.get(p['section'], 0) + 1
    return out[:n]
inslide = {p['path'] for p in slides}
LAST = capped([p for p in FEED if p['date'] != '2000-01-01' and p['path'] not in inslide], 16, 3); lastp = {p['path'] for p in LAST}
UPD = capped(sorted([p for p in FEED if ds(p.get('verified')) > p['date'] and p['path'] not in lastp], key=modd, reverse=True), 16, 5)
HEADNEW[:] = [p for p in FEED if p['date'] != '2000-01-01'][:6]
def updcard(p):
    m = modd(p); return re.sub(r'<time>.*?</time>', '', post(p, 'lite')).replace('</span></span><h3>', f'</span><time>تحدّث {int(m[8:10])} {MON[int(m[5:7]) - 1]}</time></span><h3>', 1)
latest = f'<section class="blk now"><div class="bh"><h2>آخر المنشورات</h2><button type="button" class="mv" id="mv" aria-pressed="false">وقّف الحركة</button></div><div class="rail lites">{"".join(post(p, "lite") for p in LAST)}</div>' + (f'<h2 class="h2b">آخر التحديثات</h2><div class="rail lites rv">{"".join(updcard(p) for p in UPD)}</div>' if UPD else '') + '</section>'
feedrow = f'<section class="blk"><div class="bh"><h2>الفيد</h2><a href="@@/feed/">افتحه بملء الشاشة{ic("more",16)}</a></div><div class="rail">{"".join(feed_tile(p, n) for n, p in enumerate(FT))}</div></section>'
links = ''.join(f'<a class="reach" href="{e(S[k])}" target="_blank" rel="noopener">{ic(ico,24)}{l}</a>' for k, ico, l in [('whatsapp_group', 'group', 'مجموعة الواتساب'), ('telegram_channel', 'channel', 'قناة التنبيهات'), ('whatsapp', 'whatsapp', 'راسلنا واتساب'), ('telegram', 'telegram', 'تيليجرام')] if S.get(k))
bkrow = f'<section class="blk"><div class="bh"><h2>كتب التمريض المترجمة</h2><a href="@@/{HUB}/">كل الكتب ({len(BOOKS)}){ic("more",16)}</a></div><div class="rail bkr">' + ''.join(bktile(p) for p in BOOKS) + '</div></section>' if BOOKS and HUB else ''
KITL = re.findall(r'^([a-z]+):\{n:"([^"]+)",g:"([^"]+)",ic:"[^"]+",d:"([^"]+)"', open(f'{R}/assets/site/kits.js', encoding='utf8').read(), re.M)
SHL = [(k, n, 'متاجر كاملة', d) for k, n, d in re.findall(r'^([a-z]+):mk\("([^"]+)","[^"]+","([^"]+)"', open(f'{R}/assets/site/kits-shop.js', encoding='utf8').read(), re.M)]
PROL = re.findall(r'^([a-z]+):\{n:"([^"]+)",g:"([^"]+)",ic:"[^"]+",d:"([^"]+)"', open(f'{R}/assets/site/kits-pro.js', encoding='utf8').read(), re.M)
KITL = SHL + KITL + PROL
sitesrow = f'<section class="blk"><div class="bh"><h2>أنشئ موقعك مجاناً</h2><a href="@@/sites/">كل القوالب{ic("more",16)}</a></div><div class="rail ktr">' + ''.join(f'<a href="@@/sites/#{k}"><img src="@@/assets/site/t/{k}.webp" alt="" width="330" height="440" loading="lazy"><b>{n}</b></a>' for k, n, g, d in KITL if k in ('khizana', 'kabel', 'sweet', 'store', 'craft', 'market', 'coffee', 'watch', 'flower', 'tech', 'edu', 'studio')) + '</div></section>' if OPEN else ''
MNL = re.findall(r'^([a-z]+):mk\("([^"]+)","[^"]+","([^"]+)"', open(f'{R}/assets/site/kits-menu.js', encoding='utf8').read(), re.M)
MNR = ('jamr', 'tarweeqa', 'waraq', 'mastaba', 'muqarmash', 'sahn', 'malfoof', 'furn', 'sahra')
toolrow = f'<section class="blk"><h2 class="h">أدوات بتفيدك</h2><div class="xhm">' + ''.join(f'<a href="@@/{u}/">{ic(i_, 30)}<span>{n}</span></a>' for u, i_, n in ([('nursing/quiz', 'exam', 'اختبارات التمريض')] if NQON else []) + [('grants/dates', 'cal', 'مواعيد المنح'), ('calc', 'calc', 'حاسبات الطالب'), ('alerts', 'bell', 'تنبيهات الجوال')]) + '</div></section>'
caferow = f'<section class="blk"><div class="bh"><h2>منيو لكافيهك أو مطعمك</h2><a href="@@/cafe/">كل القوالب{ic("more",16)}</a></div><div class="rail ktr evr">' + ''.join(f'<a href="@@/cafe/#{k}"><img src="@@/assets/site/t/m-{k}.webp" alt="" width="330" height="560" loading="lazy"><b>{n}</b></a>' for k, n, d in MNL if k in ('lamba', 'kookies', 'muthallaj', 'jamr', 'rukham', 'waraq', 'mastaba', 'martaban', 'muqarmash', 'sahra')) + '</div></section>' if OPEN else ''
IVS = open(f'{R}/assets/site/inv-kits.js', encoding='utf8').read()
INVL = [(k, n, re.findall(r'"([a-z]+)"', o), dd) for k, n, o, dd in re.findall(r'^([a-z]+):\{n:"([^"]+)",oc:\[([^\]]+)\].*?,d:"([^"]+)"\}', IVS, re.M)]
INVL = INVL[4::2] + INVL[:4:2] + INVL[1::2]
INVO = re.findall(r'(?:var OC=\{|^)([a-z]+):\{n:"([^"]+)",ic:"[^"]+",ti:', IVS, re.M)
eventsrow = f'<section class="blk"><div class="bh"><h2>المناسبات والأفراح</h2><a href="@@/events/">كل الدعوات{ic("more",16)}</a></div><div class="rail ktr evr">' + ''.join(f'<a href="@@/events/#{o[0]}"><img src="@@/assets/site/t/i-{k}.webp" alt="" width="330" height="560" loading="lazy"><b>{n}</b></a>' for k, n, o, dd in INVL if k in ('shubbak', 'ghorza', 'sham', 'kaaka', 'khatem', 'qubaa', 'mahd', 'nujum', 'shabra', 'naqsh')) + '</div></section>' if OPEN else ''
home = f'''<h1 class="sr">{S["full_title"]}</h1><section class="slider" aria-label="أبرز المنشورات"><div class="track">{"".join(hero_card(p) for p in slides)}</div><div class="dots" aria-hidden="true">{"".join("<i></i>" for _ in slides)}</div></section>
<a class="wxh" id="wxh" href="@@/weather/">{ic("weather",40)}<span><b>الطقس الآن</b><small>غزة وكل دول العالم</small></span></a>{latest}<nav class="apps" id="apps" aria-label="عجلة الأقسام">{apps}</nav><div class="open">{gsearch}</div>{toolrow}{eventsrow}{caferow}{sitesrow}{feedrow}
{block("aid", "list")}{block("nursing", "list", "شروحات التمريض")}{bkrow}<a class="note" href="@@/warning/">{ic("warning",24)}<span>احذر من الروابط المزيفة. تعرّف كيف تتحقق قبل ما تدخل بياناتك.</span></a>{block("edu", "rail")}{block("news", "list")}{block("sims", "shop")}{block("grants", "rail")}{block("orgs", "logos")}{block("topup", "shop", "شحن الرصيد والحزم")}{block("wallets", "logos")}{block("unis", "logos")}{block("books", "rail")}{block("ai", "shop")}
<section class="blk"><div class="bh"><h2>خليك على تواصل</h2></div><div class="reaches">{links}</div></section>'''
home_ld = [{'@type': 'WebSite', 'name': S['title'], 'alternateName': S['full_title'], 'url': BASE + '/', 'inLanguage': 'ar'},
           {'@type': 'Organization', 'name': S['title'], 'url': BASE + '/', 'sameAs': [x for x in [S.get('telegram_channel'), S.get('telegram'), S.get('facebook'), S.get('instagram')] if x]}]
write('index.html', layout(S['full_title'], S['description'], home, '', '', 'home', home_ld, True, xjs=f'<script defer src="assets/weather.js?v={VER}"></script>'))
for k, t, d, i, o in ALL:
    items = sorted([p for p in visible if p['section'] == k], key=lambda p: p.get('order') or 9999)
    if k == 'nursing': items.sort(key=lambda p: bool(p.get('shelf')))
    chips = ''
    if k == 'aid': chips += '<button class="chip on" data-cat="">الكل</button>' + ''.join(f'<button class="chip" data-cat="{c}">{c}</button>' for c in ['غذائية', 'مالية', 'طبية', 'تعليمية', 'إيواء', 'غاز'])
    if k in ('grants', 'edu', 'topup', 'books'):
        cs = []
        for p in items:
            if p.get('category') and p['category'] not in cs: cs.append(p['category'])
        chips += '<button class="chip on" data-cat="">الكل</button>' + ''.join(f'<button class="chip" data-cat="{c}">{c}</button>' for c in cs)
    if o and any(status(p) == 'open' for p in items): chips += '<button class="chip open-only" aria-pressed="false">مفتوح الآن فقط</button>'
    cards = ''.join(card(p) + (AD() if n == 3 else '') for n, p in enumerate(items)) or '<p class="empty">لا يوجد منشورات بهذا القسم حالياً.</p>'
    if k in TILESEC: cards = ''.join(ptile(p) for p in items) or '<p class="empty">لا يوجد منشورات بهذا القسم حالياً.</p>'
    main_orgs = [p for p in orgs if not p.get('group')]
    strip = '<h2 class="h">المؤسسات</h2><section class="orgs">' + ''.join(org_tile(p) for p in main_orgs) + '</section>' if orgs and k in ('aid', 'orgs') else ''
    if k == 'aid' and orgs: strip += f'<a class="note" href="@@/orgs/">{ic("more",24)}<span>كل المؤسسات العاملة في غزة: {len(orgs)} صفحة مقسمة حسب نوع الخدمة.</span></a>'
    if k == 'orgs': strip += ''.join(f'<h2 class="h">{t}</h2><section class="orgs">' + ''.join(org_tile(p) for p in orgs if p.get('group') == g) + '</section>' for g, t in OGR if any(p.get('group') == g for p in orgs))
    if k == 'orgs' and orgs: cards = ''
    wl = [p for p in visible if p['section'] == 'wallets']
    if k == 'wallets' and wl:
        strip = '<section class="orgs">' + ''.join(org_tile(p) for p in wl) + '</section>'; cards = ''
    ul = [p for p in visible if p['section'] == 'unis']
    if k == 'unis' and ul:
        strip = '<section class="orgs">' + ''.join(org_tile(p) for p in ul) + '</section>'; cards = ''
    if k == 'nursing' and BOOKS and HUB:
        fst = [next(p for p in BOOKS if p['shelf'] == s_) for s_, _ in SHELF if any(p['shelf'] == s_ for p in BOOKS)]; fst = (fst + [p for p in BOOKS if p not in fst])[:12]
        strip = f'<div class="bh"><h2>كتب التمريض المترجمة</h2><a href="@@/{HUB}/">كل الكتب ({len(BOOKS)}){ic("more",16)}</a></div><div class="bks">' + ''.join(bktile(p) for p in fst) + f'</div><p class="bka"><a class="btn" href="@@/{HUB}/">{ic("books",20)}شوف كل الكتب ({len(BOOKS)})</a></p>' + (f'<div class="bh"><h2>الأدوية فصلاً فصلاً</h2></div>{folders()}' if FOLD else '') + ''.join(f'<div class="bh"><h2>{t}</h2></div><div class="bks">{"".join(bktile(p) for p in CHAP if p["shelf"] == k_)}</div>' for k_, t in SHELF if k_ == 'anat2' and any(p["shelf"] == k_ for p in CHAP)) + f'<h2 class="h">الشروحات والملخصات</h2>'
    gate = GATE.get(k)
    if gate: chips = '<div class="choices">' + ''.join(f'<button class="chip choice" data-cat="{c}"><b>{t_}</b><small>{s_}</small></button>' for c, t_, s_ in gate) + '</div>'
    gmsg = '<p class="gatemsg" id="gatemsg">اختر نوع الشريحة لعرض الباقات والأسعار.</p>' if gate else ''
    shopnote = f'<div class="note shopnote">{ic("info",20)}<span>قسم المتجر منفصل عن قسم المساعدات: الشراء بينك وبين الموقع مباشرة عبر واتساب، ولا علاقة له بأي مؤسسة إغاثية. نحن غير تابعين للشركات المذكورة، والأسماء والشعارات لأصحابها.</span></div>' if k in SHOPK else ''
    body = f'<section class="hero c-{k}"><div class="dome"><img class="dp" src="@@/{spic(k)}" alt="" width="84" height="84"><h1>{t}</h1><p>{d}</p><a class="fbtn" href="@@/feed/?s={k}">{ic("feed",20)}شوفها فيد</a></div>{lsearch}<div class="chips">{chips}</div>{shopnote}{tgbtn() if k in ('news', 'aid', 'grants', 'edu', 'nursing', 'unis') else ""}</section>{payhtml() if k in SHOPK else ""}<div class="none" id="none" hidden>ما في نتائج.</div>{strip}{gmsg}<section class="{"ptiles" if k in TILESEC else "grid"}" id="list"{" data-gate=1" if gate else ""}>{cards}</section>'
    if k == 'edu': body += edu_guide()
    body += sec_guide(k)
    if k in ('sims', 'topup') and cmp_items(k): body += '<section class="rel"><h2>مقارنة الأسعار</h2>' + ptable(cmp_items(k)) + '</section>'
    if k == 'sims' and S.get('sims_store'): body = sims_page() or body
    write(f'{k}/index.html', layout('الرزم التعليمية PDF لكل الصفوف: تحميل مباشر' if k == 'edu' else t, d, body, '../', f'{k}/', k, [crumbs([('الرئيسية', BASE + '/'), (t, f'{BASE}/{k}/')])])); built.append(k)
FN = {k: n for k, n in WH if k not in ('sites', 'events', 'cafe', 'code')}
fbody = f'''<h1 class="sr">الفيد: كل منشورات {S["title"]}</h1><div class="fd" id="fd"><div class="fsc" id="fsc" tabindex="0" aria-label="المنشورات"></div><nav class="ftb" id="ftb" aria-label="أقسام الفيد"></nav></div>
<noscript><p>الفيد بحاجة لتفعيل جافاسكربت. <a href="../">ارجع للرئيسية</a></p></noscript>
<script>window.FEED=''' + json.dumps({'b': BASE, 'w': NUM, 'n': {k: FN[k] for k in SD}, 'ic': {k: PH[k] for k in list(SD) + ['save', 'share', 'chat']}, 'p': [feed_item(p) for p in FEED]}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + f'</script><script src="../assets/feed.js?v={VER}"></script>'
write('feed/index.html', layout('الفيد', 'تصفح منشورات منصة أبو إياد بملء الشاشة.', fbody, '../', 'feed/', 'feed', bc='fp')); built.append('feed')
# الأرشيف
acards = ''.join(card(p) for p in closed) or '<p class="empty">لا يوجد منشورات مغلقة حالياً.</p>'
body = f'<section class="hero c-archive"><h1><span class="ico">{i3("archive",46,False)}</span>الأرشيف (المغلقة)</h1><p>روابط انتهى تسجيلها. نحتفظ بها للرجوع إليها، قد يُعاد فتحها لاحقاً.</p>{lsearch}</section><div class="none" id="none" hidden>ما في نتائج.</div><section class="grid" id="list">{acards}</section>'
write('archive/index.html', layout('الأرشيف (المغلقة)', 'روابط المساعدات والوظائف والفرص التي انتهى تسجيلها في قطاع غزة.', body, '../', 'archive/', 'archive')); built.append('archive')
for p in posts:
    if packto(p):
        tgt = packto(p); base_ = tgt.split('#')[0]
        write(f'{p["path"]}/index.html', f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{e(p["title"])}</title><link rel="canonical" href="{BASE}{base_}"><meta http-equiv="refresh" content="0; url={tgt}"><script>location.replace("{tgt}")</script></head><body><a href="{tgt}">انتقل إلى الصفحة</a></body></html>'); built.append(p['path'])
        NEW[p['path']] = (autodesc(p), BASE + '/' + quote(pic(p)) if pic(p) else None)
        continue
    s = SD.get(p['section'], SEC[1]); can = f'{BASE}/{p["path"]}/'; st = status(p)
    o = org_of(p); facts = ''
    if p['section'] != 'orgs' and p.get('org'):
        facts += '<div><dt>' + ('الشركة' if p['section'] in SHOPK else ('المؤلف' if p['section'] == 'books' else ('إعداد' if p['section'] == 'nursing' else 'المؤسسة'))) + '</dt><dd>' + (f'<a href="@@/{o["path"]}/">{e(p["org"])}</a>' if o else e(p['org'])) + '</dd></div>'
    facts += ''.join(f'<div><dt>{a}</dt><dd>{e(p[b])}</dd></div>' for a, b in [('نوع المساعدة', 'aid'), ('المستفيدون', 'beneficiaries')] if p.get(b))
    if p.get('close_date') and int(ds(p['close_date'])[:4]) <= NOW.year + 3: facts += f'<div><dt>آخر موعد</dt><dd>{ds(p["close_date"])}</dd></div>'
    # زر مكرر بنفس الرابط: نعرضه مرة وحدة بنصه الأوضح
    dup = [b for b in (p.get('buttons') or []) if isinstance(b, dict) and p.get('link') and (lambda u: u if '/uc?' in u else u.split('?')[0])(str(b.get('url'))) == (lambda u: u if '/uc?' in u else u.split('?')[0])(str(p['link']))]
    if dup: p['buttons'] = [b for b in p['buttons'] if b not in dup]; p['link_label'] = p.get('link_label') or dup[0].get('label')
    l2 = f'<a class="btn alt" href="{e(p["link2"])}" target="_blank" rel="noopener nofollow">{ic("ext",20)}{e(p.get("link2_label") or "تحديث البيانات")}</a>' if p.get('link2') else ''
    go = f'<div class="go"><a class="btn" href="{e(p["link"])}" target="_blank" rel="noopener nofollow">{ic("ext",20)}{e(p.get("link_label") or "اضغط هنا للانتقال للرابط الرسمي")}</a>{l2}<small>تأكد أن الرابط يطابق الموقع الرسمي للمؤسسة قبل إدخال بياناتك.</small></div>' if p.get('link') else ''
    bx = ''.join(f'<a class="btn alt" href="{e(b.get("url"))}" target="_blank" rel="noopener nofollow">{ic("ext",20)}{e(b.get("label") or "رابط")}</a>' for b in (p.get('buttons') or []) if isinstance(b, dict) and b.get('url'))
    if bx: go = go.replace('<small>', bx + '<small>', 1) if go else f'<div class="go">{bx}<small>تأكد أن الروابط تابعة للجهة الرسمية قبل إدخال بياناتك.</small></div>'
    shop = p['section'] in SHOPK and not p.get('pack'); cur = p.get('currency') or S.get('currency') or 'شيكل'
    pbox = ''
    if shop and (p.get('price1') or p.get('price3')):
        pbox = '<div class="pbox">' + (f'<div><span>{e(p.get("price_label")) if p.get("price_label") else ("شهر واحد" if p["section"] == "sims" else "السعر")}</span><b>{e(p["price1"])} {e(cur)}{" <s>بدل " + e(p["old_price"]) + "</s>" if p.get("old_price") else ""}</b></div>' if p.get('price1') else '') + (f'<div><span>3 شهور</span><b>{e(p["price3"])} {e(cur)}</b></div>' if p.get('price3') else '') + '</div>'
    if shop and p.get('price_text') and not pbox: pbox = f'<div class="pbox"><div><span>السعر</span><b>{e(p["price_text"])}</b></div></div>'
    sp = p.get('specs')
    if isinstance(sp, str): sp = [x.strip() for x in sp.split('\n') if x.strip()]
    spl = '<h2 class="h">المواصفات</h2><ul class="specs">' + ''.join(f'<li>{e(x)}</li>' for x in sp) + '</ul>' if shop and sp else ''
    num = re.sub(r'\D', '', str(S.get('whatsapp_number') or ''))
    if shop and not num: print('تنبيه: whatsapp_number فارغ في site.yml، زر الشراء غير ظاهر')
    msg = f'مرحباً، أريد شراء: {p["title"]}' + (f'\nالسعر: شهر {p["price1"]} {cur}' if p.get('price1') else '') + (f' / 3 شهور {p["price3"]} {cur}' if p.get('price3') else '') + f'\nالرابط: {can}'
    buy = f'<div class="go"><a class="btn buy" href="https://wa.me/{num}?text={quote(msg)}" target="_blank" rel="noopener">{ic("chat",20)}شراء / تواصل للشراء عبر واتساب</a><small>سيتم تحويلك لمحادثة واتساب مباشرة معنا.</small></div>' if shop and num else ''
    if shop or p.get('pay') or p.get('pack'): buy = payhtml() + buy
    closed_note = f'<div class="note closed-note">{ic("alert",20)}<span>هذا التسجيل مغلق حالياً. تابع الموقع أو قناتنا لمعرفة أي موعد جديد.</span></div>' if st == 'closed' else ''
    pr = progs.get(p['slug'], []) if p['section'] == 'orgs' else []
    prl = '<section class="rel prog"><h2>برامج وروابط المؤسسة</h2><div class="grid">' + ''.join(card(x) for x in pr) + '</div></section>' if pr else ''
    rel = [x for x in visible if x['section'] == p['section'] and x['path'] != p['path']][:3]
    rl = '<section class="rel"><h2>اقرأ أيضاً</h2>' + ''.join(f'<a href="@@/{x["path"]}/">{e(x["title"])}</a>' for x in rel) + '</section>' if rel else ''
    if p['section'] in ('sims', 'topup') and p.get('price1'):
        same = [x for x in cmp_items(p['section']) if x['path'] != p['path'] and x.get('category') == p.get('category')]
        if same: rl = '<section class="rel"><h2>قارن مع خيارات ثانية</h2>' + ptable(same) + '</section>'
        spl += unitcost(p, same)
    if empty_shop(p) and not p.get('pack'): NOIDX.add(p['path'] + '/')
    if p.get('noindex') or p['section'] == 'ai': NOIDX.add(p['path'] + '/')
    if p.get('no_wait'): NOWAIT.add(p['path'] + '/')
    sub = quote('بلاغ عن رابط: ' + p['title']); bd = quote(f'رابط الصفحة: {can}\nوصف المشكلة: ')
    wa = e('https://wa.me/?text=' + quote(p['title'] + ' ' + can)); tg = e('https://t.me/share/url?url=' + quote(can) + '&text=' + quote(p['title']))
    share = f'''<div class="share"><b>شارك المنشور مع من يحتاجه</b><div class="srow"><a class="sb" data-share="wa" href="{wa}" target="_blank" rel="noopener">{ic("chat",20)}واتساب</a><a class="sb" data-share="tg" href="{tg}" target="_blank" rel="noopener">{ic("send",20)}تيليجرام</a><button class="sb" data-copy type="button">{ic("copy",20)}<span>نسخ الرابط</span></button></div>
<p class="rep">الرابط مغلق أو مشبوه؟ <a href="mailto:{e(S["email"])}?subject={sub}&amp;body={bd}">أبلغ عنه</a> · <a href="@@/warning/">كيف تتحقق من الروابط</a></p></div>'''
    lg = f'<div class="olg {org_cls(p)}"><span class="av">{org_av(p)}</span></div>' if (p.get('logo') or p['section'] == 'orgs') else ''
    body = f'''<article class="article c-{s[0]}"><p class="crumb"><a href="@@/">الرئيسية</a> / <a href="@@/{s[0]}/">{s[1]}</a></p><h1>{e(p["title"])}</h1>
<div class="meta">{badge(p)}{"<span class='badge tag'>"+e(p["tag"])+"</span>" if p.get("tag") else ""}{"<span>تم التحقق: "+ds(p["verified"])+"</span>" if p.get("verified") else ""}{"<span>نُشر: "+p["date"]+"</span>" if p["date"] != "2000-01-01" else ""}<span>رقم المنشور: {p["id"]}</span></div>
{closed_note}{cover(p, "wide", big=True) if (pic(p) or logo_of(p)) else ""}{credit(p)}{pbox}{"<dl class='facts'>"+facts+"</dl>" if facts else ""}{spl}<div class="body">{md(p["body"]).replace("<p>[[الكتب]]</p>", shelves()).replace("<p>[[مجلدات]]</p>", folders()) if p.get("bookshelf") else md(p["body"]).replace("<p>[[فصول]]</p>", chgrid(p.get("chapters"))).replace("<p>[[أقسام]]</p>", membhtml(p)).replace("<p>[[باقات]]</p>", packhtml(str(p["pack"])) if p.get("pack") else "")}{NURSE if p["section"] == "nursing" and "## اقرأ كمان" in p["body"] else ""}</div>{buy}{nqbtn(p)}{AD()}{go}{share}{talk(p)}{prl}{rl}</article>'''
    desc = autodesc(p); mod = max(ds(p.get('verified')), p['date'])
    if mod != '2000-01-01': MOD[can] = mod
    art = {'@type': 'Article', 'headline': p['title'], 'description': desc, 'inLanguage': 'ar', 'datePublished': p['date'], 'dateModified': mod,
           'mainEntityOfPage': can, 'author': {'@type': 'Organization', 'name': S['title']}, 'publisher': {'@type': 'Organization', 'name': S['title'], 'url': BASE + '/'}}
    if p['date'] == '2000-01-01': art.pop('datePublished'); art.pop('dateModified')
    im_ = pic(p) or str(p.get('logo') or '').lstrip('/')
    if im_: art['image'] = BASE + '/' + quote(im_)
    ld = [art, crumbs([('الرئيسية', BASE + '/'), (s[1], f'{BASE}/{s[0]}/'), (p['title'], can)])]
    if shop and re.fullmatch(r'\d+(\.\d+)?', str(p.get('price1') or '')) and cur in ('شيكل', 'ILS'):
        ld.append({'@type': 'Product', 'name': p['title'], 'description': p.get('summary') or p['title'], 'brand': {'@type': 'Brand', 'name': p.get('org') or S['title']}, **({'image': art['image']} if art.get('image') else {}),
                   'offers': {'@type': 'Offer', 'price': str(p['price1']), 'priceCurrency': 'ILS', 'availability': 'https://schema.org/InStock', 'url': can}})
    if p['section'] == 'jobs' and p.get('org'):
        jp = {'@type': 'JobPosting', 'title': p['title'], 'description': p.get('summary') or p['title'], 'datePosted': p['date'], 'hiringOrganization': {'@type': 'Organization', 'name': p['org']},
              'jobLocation': {'@type': 'Place', 'address': {'@type': 'PostalAddress', 'addressRegion': 'Gaza Strip', 'addressCountry': 'PS'}}, 'url': can}
        if p.get('close_date'): jp['validThrough'] = ds(p['close_date'])
        ld.append(jp)
    NEW[p['path']] = (desc, art.get('image'))
    write(f'{p["path"]}/index.html', layout(p['title'], desc, body, '../', f'{p["path"]}/', p['section'], ld, img=art.get('image'), xjs=(SBJ + f'<script src="../assets/auth.js?v={VER}"></script><script src="../assets/talk.js?v={VER}"></script>') if OPEN else '')); built.append(p['path'])
for p in posts:
    if p.get('legacy') and p['legacy'] != p['path']:
        tgt = packto(p) or f'/{p["path"]}/'
        write(f'{p["legacy"]}/index.html', f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{e(p["title"])}</title><link rel="canonical" href="{BASE}{tgt.split('#')[0]}"><meta http-equiv="refresh" content="0; url={tgt}"><script>location.replace("{tgt}")</script></head><body><a href="{tgt}">انتقل إلى الصفحة</a></body></html>'); built.append(p['legacy'])
for f in sorted(os.listdir(f'{R}/content/pages')):
    d, b = read(f'{R}/content/pages/{f}'); sl = f[:-3]; extra = ''
    if sl == 'warning':
        extra = f'<h2 id="report">أبلغ عن رابط مشبوه</h2><p>أرسل لنا الرابط ومن أين وصلك، وسنراجعه ونحذّر منه عند الحاجة.</p><div class="go"><a class="btn" href="mailto:{e(S["email"])}?subject={quote("بلاغ عن رابط مشبوه")}&amp;body={quote("الرابط المشبوه: ")}%0A{quote("من أين وصلك؟ ")}">{ic("mail",20)}أبلغ بالبريد</a><a class="btn alt" href="{e(S["telegram"])}" target="_blank" rel="noopener">{ic("send",20)}أبلغ عبر تيليجرام</a></div>'
    write(f'{sl}/index.html', layout(d.get('title', sl), S['description'], f'<article class="article"><h1>{e(d.get("title",""))}</h1><div class="body">{md(b)}{extra}</div></article>', '../', f'{sl}/', sl)); built.append(sl)
rows = ''
for key, lab, i, href in [('email', 'راسلنا بالبريد', 'mail', 'mailto:' + str(S.get('email', ''))), ('telegram_channel', 'قناة التحديثات والتنبيهات (تيليجرام)', 'send', S.get('telegram_channel')), ('whatsapp_group', 'مجموعة واتساب لنشر الروابط', 'chat', S.get('whatsapp_group')), ('telegram', 'حسابي على تيليجرام', 'send', S.get('telegram')), ('whatsapp', 'واتساب', 'chat', S.get('whatsapp')), ('facebook', 'فيسبوك', 'chat', S.get('facebook')), ('instagram', 'إنستغرام', 'chat', S.get('instagram'))]:
    if S.get(key): rows += f'<a class="row" href="{e(href)}" target="_blank" rel="noopener"><span class="ico">{i3({"mail":"contact"}.get(i) or {"telegram_channel":"channel","whatsapp_group":"group"}.get(key) or ("telegram" if i == "send" else "whatsapp"),36)}</span><span><b>{lab}</b><small>اضغط هنا</small></span></a>'
prow = ''.join(f'<figure><img src="../assets/img/ph/{n}-s.webp" alt="" loading="lazy" width="400" height="250"><figcaption><bdi>{e(c[0] or "بدون اسم")}</bdi><br>{lic(c[1])}</figcaption></figure>' for n, c in sorted(PHOTOS.items()))
write('photos/index.html', layout('مصادر الصور', 'أسماء المصورين ورخص الصور المستخدمة في منصة أبو إياد.', f'<article class="article"><h1>مصادر الصور</h1><p>صور المواضيع من <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">ويكيميديا كومنز</a> برخص تسمح بإعادة الاستخدام مع ذكر المصوّر. قصصنا الصور وصغّرناها لتناسب الموقع، والنسخ المعدّلة متاحة بنفس رخصة الأصل. الصور توضيحية ولا تعني أن المصوّر أو الأشخاص فيها يدعمون الموقع.</p><div class="pgal">{prow}</div></article>', '../', 'photos/', 'photos')); built.append('photos')
if ON:
    write('account/index.html', layout('حسابي', 'ادخل على حسابك في منصة أبو إياد: محفوظاتك وتعليقاتك واقتراحاتك.', '<article class="article"><div class="acc" id="acc"><p>لحظة...</p></div><noscript><p>الحساب بحاجة لتفعيل جافاسكربت.</p></noscript></article>', '../', 'account/', 'account', xjs=SBJ + f'<script src="../assets/auth.js?v={VER}"></script><script src="../assets/account.js?v={VER}"></script>')); built.append('account')
    CATS = []
    for p in posts:
        if p.get('category') and p['category'] not in CATS: CATS.append(p['category'])
    # خدمة تيليجرام بتقرأ هالملف: آخر المنشورات وأرقام كل الصفحات
    lp = sorted(posts, key=lambda p: (p['date'], str(p.get('at') or '')), reverse=True); im = lambda v: (v[0] if isinstance(v, list) and v else v) if not isinstance(v, dict) else v.get('url')
    json.dump({'ids': sorted(int(p['path']) for p in posts), 'posts': [{k: v for k, v in {'i': int(p['path']), 't': str(p['title']), 'd': str(p.get('summary') or NEW.get(p['path'], ('',))[0] or '')[:300], 'g': im(NEW.get(p['path'], ('', ''))[1]) or '', 'q': 1 if p.get('no_tg') else 0}.items() if v} for p in lp[:15]]}, open(f'{R}/assets/new.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump({'posts': [{k: v for k, v in {'s': p['slug'], 'i': int(p['path']), 't': str(p['title']), 'k': p['section'], 'c': 1 if status(p) == 'closed' else 0, 'h': hashlib.sha256(open(f'{R}/content/posts/{p["slug"]}.md', 'rb').read()).hexdigest()[:10]}.items() if v} for p in sorted(posts, key=lambda p: (p['date'], str(p.get('at') or '')), reverse=True)], 'photos': sorted(PHOTOS), 'cats': CATS}, open(f'{R}/assets/panel.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(f'{R}/panel', exist_ok=True); open(f'{R}/panel/index.html', 'w').write(f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>لوحة التحكم | {e(S["title"])}</title><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-{base64.b64encode(hashlib.sha256(SBJS.encode()).digest()).decode()}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self' {SBC["u"]}; object-src 'none'; base-uri 'self'; form-action 'self'">
<script>{SBJS}</script><link rel="icon" href="../assets/favicon-32.png"><link rel="stylesheet" href="../assets/style.css?v={VER}"><link rel="stylesheet" href="../assets/panel.css?v={VER}"></head><body class="panel" data-root="../">
<header class="ph"><img src="../assets/mark.webp" alt="" width="36" height="36"><div><b>لوحة التحكم</b><small id="pr"></small></div><a href="../account/">حسابي</a><a href="../">الموقع</a></header><nav id="pn" class="pn" aria-label="أقسام اللوحة"></nav><main id="pm" class="pm"><p class="ld">لحظة...</p></main><div id="toast" role="status"></div>
<script src="../assets/auth.js?v={VER}"></script><script src="../assets/panel.js?v={VER}"></script></body></html>'''); built.append('panel')
write('contact/index.html', layout('طرق التواصل', 'تواصل مع منصة أبو إياد على واتساب أو تيليجرام أو الإيميل: للإبلاغ عن رابط، أو تصحيح معلومة، أو اقتراح، أو سؤال عن طلب.', f'<article class="article"><h1>طرق التواصل</h1><p>اختر الطريقة الأسهل لك.</p><div class="rows">{rows}</div><h2>بماذا نساعدك</h2><ul><li>رابط مغلق أو مزيف: ابعت لنا الرابط واسم الصفحة لنفحصه.</li><li>خطأ في معلومة أو في سؤال من <a href="../nursing/quiz/">اختبارات التمريض</a>: اكتب اسم الصفحة والتصحيح.</li><li>اقتراح مؤسسة أو منحة أو درس جديد: ابعت لنا الرابط الرسمي إن وُجد.</li><li>طلب شريحة أو اشتراك أو سؤال عن طلب سابق: تواصل عبر واتساب، واقرأ <a href="../refund/">شروط الضمان والاسترجاع</a>.</li><li>حقوق النشر: إذا كان لك محتوى أو صورة وتريد إزالتها، راسلنا على الإيميل مع رابط الصفحة.</li><li>الخصوصية: لطلب حذف بيانات حسابك، راسلنا من الإيميل المسجل به. التفاصيل في <a href="../privacy/">سياسة الخصوصية</a>.</li></ul><h2>قبل أن تراسلنا</h2><p>نحن موقع مستقل ولا نمثل أي مؤسسة. لا نستطيع تسجيلك في مساعدة أو معرفة نتيجة طلبك أو تسريعه، ولهذا تواصل مع الجهة نفسها من <a href="../orgs/">صفحة المؤسسات</a>.</p><p>لا ترسل لنا كلمة سر أو رمز تحقق أو رقم بطاقة بنكية. لن نطلبها منك أبداً.</p></article>', '../', 'contact/', 'contact')); built.append('contact')
def opts(attr, items): return ''.join(f'<button class="chip" data-{attr}="{v}" aria-pressed="false">{l}</button>' for v, l in items)
st_ = f'''<article class="article"><h1>الإعدادات</h1><p>تُحفظ إعداداتك على جهازك فقط.</p>
<h2 class="h">المظهر</h2><div class="chips">{opts("theme", [("", "تلقائي"), ("light", "فاتح"), ("dark", "داكن")])}</div>
<h2 class="h">حجم الخط</h2><div class="chips">{opts("fs", [("s", "صغير"), ("", "متوسط"), ("l", "كبير")])}</div></article>'''
write('settings/index.html', layout('الإعدادات', 'إعدادات المظهر وحجم الخط.', st_, '../', 'settings/', 'settings')); built.append('settings')
SYN = [['وظائف','وظيفه','شغل','عمل','توظيف','jobs','job','vacancy','vacancies','career'],['مساعدات','مساعده','اغاثه','اغاثة','aid','relief','assistance','support'],['منح','منحه','منحة','scholarship','scholarships','grant'],['الاونروا','اونروا','وكاله الغوث','unrwa'],['الاغذيه العالمي','الغذاء العالمي','برنامج الاغذيه','wfp','world food programme'],['نقديه','نقدية','كاش','cash','شيكل','shekel','nis'],['ايتام','يتيم','كفاله ايتام','orphan','orphans'],['ارامل','ارمله','widow','widows'],['حوامل','مرضعات','حامل','pregnant','nursing'],['غاز','جره الغاز','gas','cooking gas'],['محفظه','محافظ','wallet','wallets','جوال باي','jawwal pay','palpay'],['كسوه','ملابس','clothes','clothing'],['طرد','طرود','كرتونه','كراتين','parcel','parcels','food parcel'],['تسجيل','سجل','register','registration','apply','تقديم'],['تحديث','تعديل بيانات','update'],['مؤسسه','جمعيه','منظمه','هيئه','organization','organisation','ngo','association'],['تدريب','دوره','training','course'],['طلاب','جامعات','توجيهي','student','students','university'],['خيام','شوادر','ايواء','shelter','tents'],['ذوي الاعاقه','اعاقه','disability','disabled']]
SYN += [['حزمه','حزم','باقه','باقات','bundle','bundles','package','plan'],['شحن','رصيد','تعبئه','topup','recharge','credit'],['فواتير','فاتوره','تسديد','سداد','bill','bills','payment'],['جوال','jawwal','paltel'],['اوريدو','ooredoo','وطنيه','wataniya'],['دقائق','دقيقه','رسائل','رساله','minutes','sms','messages']]
SYN += [['كتب','كتاب','روايات','رواية','book','books','novel','pdf'],['جامعه','جامعات','كليه','university','college','moodle','مودل','قبول']]
SYN += [['نتفلكس','نتفليكس','netflix'],['كانفا','canva'],['شات','chatgpt','جي بي تي'],['جيمني','جيميني','gemini'],['افعل','تفعيل','فعل'],['اسجل','تسجيل','سجل'],['اقدم','تقديم'],['احمل','تحميل','تنزيل'],['اركب','تركيب'],['غرقت','غارقه','غرق'],['مصاري','اموال','فلوس'],['موبايل','جوال'],['باطني','باطنيه'],['علاج','treatment'],['اعراض','symptoms','signs'],['اقيس','قياس'],['بنات','نساء','فلسطينيات','للفلسطينيات','طالبات'],['ارجاع','استرجاع','ترجيع']]
SYN += [g for g in (S.get('synonyms') or []) if isinstance(g, list)]
POP = S.get('popular') or ['مساعدات نقدية', 'وظائف', 'أيتام', 'الأونروا', 'WFP', 'محفظة إلكترونية']
TASH = re.compile('[\u064B-\u065F\u0670\u0640]')
clean = lambda s: TASH.sub('', s) if isinstance(s, str) else s
def plain(b): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', md(b)))).strip()[:4000]
docs = []
for p in posts:
    a = p.get('aliases'); a = ' '.join(a) if isinstance(a, list) else (a or '')
    dd = {'t': p['title'], 'u': p['path'] + '/', 'k': p['section'] if p['section'] in SD else 'aid', 'o': p.get('org'), 'c': p.get('category'), 'st': status(p), 'cd': ds(p.get('close_date')),
          'sm': p.get('summary'), 'b': plain(p['body']), 'a': a, 'f': p.get('for'), 'l': ' '.join(str(x) for x in (p.get('link'), p.get('link2')) if x), 'id': p['id'], 'd': p['date']}
    docs.append({k: clean(v) for k, v in dd.items() if v})
for k, t_, d_, i_, o_ in ALL: docs.append({'t': t_, 'u': k + '/', 'k': 'page', 'sm': d_})
docs.append({'t': 'الأرشيف (المغلقة)', 'u': 'archive/', 'k': 'page', 'sm': 'روابط انتهى تسجيلها'})
for sl_, t_, d_ in [('contact', 'طرق التواصل', 'تواصل معنا للإبلاغ أو الاقتراح'), ('settings', 'الإعدادات', 'المظهر وحجم الخط')]: docs.append({'t': t_, 'u': sl_ + '/', 'k': 'page', 'sm': d_})
for f_ in sorted(os.listdir(f'{R}/content/pages')):
    d_, b_ = read(f'{R}/content/pages/{f_}'); docs.append({'t': clean(d_.get('title', f_[:-3])), 'u': f_[:-3] + '/', 'k': 'page', 'b': clean(plain(b_))})
META = {k: {'t': t_, 'i': i3(k, 30), 'c': 'c-' + k, 'u': k + '/'} for k, t_, d_, i_, o_ in ALL}
META['page'] = {'t': 'الصفحات', 'i': i3('about', 30), 'c': 'c-page', 'u': ''}
write('assets/search-data.js', 'window.SEARCH_META=%s;window.SEARCH_SYN=%s;window.SEARCH_POP=%s;window.SEARCH_DATA=%s;' % tuple(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in (META, SYN, POP, docs)))
# بيانات المساعد: كل منشور مقسّم حسب عناوينه، بيتحمّل أول ما ينفتح المساعد
def askline(l):
    l = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', l); l = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', l); l = html.unescape(re.sub(r'<[^>]+>', '', l)); l = re.sub(r'\*\*|__|`', '', l)
    l = re.sub(r'^\s*>\s?', '', l); l = re.sub(r'^\s*[*•-]\s+', '- ', l).strip()
    if l.startswith('|'):
        if re.fullmatch(r'[|:\s-]+', l): return ''
        c = [x.strip() for x in l.strip('|').split('|')]; l = '- ' + (c[0] + ': ' if c[0] else '') + '، '.join(x for x in c[1:] if x)
    return l if not l.startswith('[[') else ''
def asksecs(b):
    out, h, buf, subs = [], '', [], None
    for l in b.split('\n') + ['## ']:
        m = re.match(r'(#{2,4})\s*(.*)', l)
        if m:
            t = '\n'.join(x for x in buf if x); 
            if t or subs is not None and h: out.append([h, t[:3000]])
            h, buf = re.sub(r'^[^\w]+', '', askline(m[2])).strip(), []
            if len(m[1]) == 2: subs = len(out) if h else None
            elif subs is not None and subs < len(out) and len(out[subs][1]) < 160: out[subs][1] = (out[subs][1] + '\n- ' + h).strip()
        else: buf.append(askline(l))
    return [x for x in out if x[1]]
ask = []
for p in posts:
    a = p.get('aliases'); a = ' '.join(a) if isinstance(a, list) else (a or ''); shop = p['section'] in SHOPK
    if p['id'] == 27350: a = ''
    dd = {'id': str(p['id']), 't': p['title'], 'u': p['path'] + '/', 'k': p['section'], 'o': p.get('org'), 'a': a, 'sh': p.get('short') if shop or p.get('shelf') else '', 'st': status(p), 'cd': ds(p.get('close_date')) if str(p.get('close_date') or '')[:4] < '2029' else '', 'tg': p.get('tag'), 'sm': p.get('summary'),
          'p': float(p['price1']) if shop and re.fullmatch(r'\d+(\.\d+)?', str(p.get('price1') or '')) else None, 'pt': p.get('price_text'), 'sp': p.get('specs') if shop else None, 'l': p.get('link'), 'l2': p.get('link2'), 'll': re.sub(r'^اضغط هنا ل(?=\S)', 'ال', p.get('link_label') or '') and 'الرابط الرسمي', 'f': p.get('for'), 'd': p['date'], 'bk': 1 if p.get('shelf') else None, 'x': asksecs(p['body'])}
    if dd['p'] and dd['p'] == int(dd['p']): dd['p'] = int(dd['p'])
    ask.append({k: v for k, v in dd.items() if v})
for f_ in sorted(os.listdir(f'{R}/content/pages')):
    d_, b_ = read(f'{R}/content/pages/{f_}')
    if f_[:-3] in ('about', 'privacy', 'refund', 'terms', 'warning'): ask.append({'id': f_[:-3], 't': clean(d_.get('title', f_[:-3])), 'u': f_[:-3] + '/', 'k': 'page', 'x': asksecs(b_)})
TR = yaml.safe_load(open(f'{R}/content/ask.yml', encoding='utf8'))  # تدريب المساعد
def xp_(t):  # {أ|ب} = كل الاحتمالات
    m = re.search(r'\{([^{}]*)\}', t)
    return [y for o in m[1].split('|') for y in xp_(t[:m.start()] + o + t[m.end():])] if m else [re.sub(r'\s+', ' ', t).strip()]
_sq = {q for x in TR['say'] for q in x['q']}
for x in yaml.safe_load(open(f'{R}/content/say.yml', encoding='utf8')):  # جمل الزباين
    x['q'] = [q for q in dict.fromkeys(q for t in x['q'] for q in xp_(str(t))) if q not in _sq]; _sq |= set(x['q']); TR['say'].append(x)
HP = yaml.safe_load(open(f'{R}/content/help.yml', encoding='utf8'))  # خدمات المنصة نفسها
_mk = lambda f: '، '.join(re.findall(r'^([a-z]+):(?:mk\(|\{n:)"([^"]+)"', open(f'{R}/assets/site/{f}.js', encoding='utf8').read(), re.M)[i][1] for i in range(len(re.findall(r'^([a-z]+):(?:mk\(|\{n:)"([^"]+)"', open(f'{R}/assets/site/{f}.js', encoding='utf8').read(), re.M))))
for h_ in HP:
    ask.append({'id': h_['id'], 't': h_['t'], 'u': h_['u'], 'k': 'help', 'a': h_.get('a', ''), 'x': [[k, v.replace('@@KITS@@', 'متاجر كاملة: ' + _mk('kits-shop') + '.\nمواقع ومتاجر بسيطة: ' + _mk('kits') + '، ' + _mk('kits-pro') + '.').replace('@@MENUS@@', _mk('kits-menu') + '.')] for k, v in h_['x'].items()]}); TR['pages'][h_['id']] = [str(x) for x in h_.get('p', []) if 'موقع' not in str(x).split() or len(str(x).split()) > 2 or 'تبرع' in str(x)]
write('assets/ask-data.js', 'window.ASK=' + json.dumps({'s': SYN, 'd': ask, 'w': [[str(k), str(v)] for k, v in TR['words'].items()], 'y': [[x['q'] if isinstance(x['q'], list) else [x['q']], x['a'], x.get('l') or [], x.get('c') or 0] for x in TR['say']], 'g': {str(k): [str(i) for i in v] for k, v in TR['pages'].items()}}, ensure_ascii=False, separators=(',', ':')) + ';')
chips = '<button class="chip on" data-f="">الكل</button>' + ''.join(f'<button class="chip" data-f="{k}">{t_}</button>' for k, t_, d_, i_, o_ in ALL) + '<button class="chip" data-f="page">الصفحات</button><button class="chip" id="gopen" aria-pressed="false">مفتوح الآن فقط</button>'
sbody = f'''<section class="hero c-search"><h1><span class="ico">{i3("search",46,False)}</span>البحث في الموقع</h1><p>ابحث بالعربي أو الإنجليزي: اسم مؤسسة، وظيفة، نوع مساعدة، رقم منشور، أو الصق رابطاً للتحقق منه.</p>
<div class="sbox"><input id="gq" data-gs="page" type="search" placeholder="اكتب للبحث..." aria-label="بحث" autocomplete="off"></div><div class="chips" id="gchips">{chips}</div></section>
<div id="gnote"></div><p id="gcount" class="cnt" aria-live="polite"></p><div class="stack" id="gres"></div>'''
write('search/index.html', layout('البحث', 'ابحث في كل أقسام منصة أبو إياد الرقمية: المساعدات والمنح والجامعات والمؤسسات والمتجر.', sbody, '../', 'search/', 'search', None, True)); built.append('search')
SIT = [('family', 'أسرة تحتاج مساعدة غذائية أو نقدية'), ('displaced', 'أسرة نازحة أو في مركز إيواء'), ('pregnant', 'حامل أو مرضعة'), ('child', 'لدي أطفال دون الخامسة'), ('gas', 'أحتاج غاز طهي'), ('tawjihi', 'طالب توجيهي'), ('university', 'طالب جامعي'), ('grad', 'أبحث عن منحة للدراسة بالخارج'), ('wallet', 'أريد محفظة إلكترونية أو بنك')]
sit_chips = ''.join(f'<button class="chip" data-s="{k}" aria-pressed="false">{l}</button>' for k, l in SIT)
ebody = f'<section class="hero c-eligibility"><h1><span class="ico">{i3("check",46,False)}</span>هل أستحق؟</h1><p>اختر وضعك (يمكنك اختيار أكثر من واحد) لنعرض لك الروابط المناسبة. هذه إرشادات عامة، والقرار النهائي دائماً للجهة صاحبة المساعدة.</p><div class="chips" id="sit">{sit_chips}</div></section><p id="ecount" class="cnt" aria-live="polite"></p><div class="stack" id="eres"><p class="empty">اختر وضعك من الأزرار بالأعلى.</p></div><script src="../assets/eligible.js"></script>'
# الطقس لكل دول العالم
WX = json.load(open(f'{R}/weather.json')); WG = [('ar', 'الدول العربية'), ('as', 'آسيا'), ('eu', 'أوروبا'), ('af', 'أفريقيا'), ('am', 'الأمريكتان'), ('oc', 'أستراليا والمحيط الهادئ')]
wxl = lambda c: f'<a href="#{c[0]}">{e(c[1])}<small>{e(c[3][0][0])}</small></a>' + ('<span>' + ''.join(f'<a href="#{c[0]}-{n}">{e(x[0])}</a>' for n, x in enumerate(c[3][1:], 1)) + '</span>' if len(c[3]) > 1 and c[2] == 'ar' and c[0] != 'PS' else '')
wbody = f'''<article class="wxp"><h1>الطقس في العالم</h1><div class="wx-find"><input id="wxq" type="search" placeholder="اكتب اسم مدينة أو دولة" aria-label="ابحث عن مدينة أو دولة" autocomplete="off"><button type="button" class="btn alt" id="wxg">{ic("pin",20)}<span>موقعي</span></button><div id="wxs" class="wx-sug" hidden></div></div>
<nav class="wx-chips" aria-label="مدن فلسطين">{"".join(f'<a href="#PS{f"-{n}" if n else ""}">{e(x[0].split("،")[0])}</a>' for n, x in enumerate(WX["c"][0][3]))}</nav>
<section id="wx" aria-live="polite"><div class="wx-now wx-ld"><p>لحظة...</p></div></section><noscript><p>الطقس بحاجة لتفعيل جافاسكربت.</p></noscript>
<h2 class="h">كل دول العالم</h2><p>اختار الدولة لتشوف طقس عاصمتها أو أكبر مدنها. ولأي مدينة ثانية، اكتب اسمها فوق.</p>{"".join(f'<details class="wx-reg"{" open" if k == "ar" else ""}><summary>{t} <small>({sum(c[2] == k for c in WX["c"])})</small></summary><div>' + "".join("<div>" + wxl(c) + "</div>" for c in WX["c"] if c[2] == k) + "</div></details>" for k, t in WG)}
<div class="note">{ic("info",20)}<span>هذه توقعات عامة وقد تتغير. سرعة الريح هي المتوسط، والهبّات أقوى منها. في العواصف، تابع تعليمات الدفاع المدني والأرصاد الجوية في بلدك.</span></div></article>
<script>window.WX={json.dumps(WX, ensure_ascii=False, separators=(",", ":"))}</script><script src="../assets/weather.js?v={VER}"></script>'''
write('weather/index.html', layout('الطقس اليوم في غزة وكل دول العالم', 'حالة الطقس الآن في غزة وفلسطين وكل دول العالم: الحرارة والمطر والريح ساعة بساعة، وتوقعات 9 أيام مع تنبيهات لأهل الخيام.', wbody, '../', 'weather/', 'weather')); built.append('weather')
write('eligibility/index.html', layout('هل أستحق؟', 'اختر وضعك لنعرض لك روابط المساعدات والمنح المناسبة.', ebody, '../', 'eligibility/', 'eligibility')); built.append('eligibility')
write('go/index.html', layout('الرابط', 'صفحة الرابط الرسمي.', f'<div id="gopg"><article class="article"><p class="crumb"><a href="@@/">الرئيسية</a></p><h1 id="goh">لحظة...</h1></article></div><section class="blk" id="gomore" hidden><div class="bh"><h2>شوف كمان</h2></div><div class="rail lites">{"".join(post(p, "lite") for p in LAST)}</div></section><noscript><p>هذه الصفحة بحاجة لتفعيل جافاسكربت.</p></noscript>', '../', 'go/', xjs=f'<script src="../assets/go.js?v={VER}"></script>'))
# مواقع المستخدمين (server/sites.sql): كل موقع إله صفحة ثابتة للمشاركة، والمحتوى بييجي مباشرة من قاعدة البيانات
def lite():  # نسخة خفيفة للمواقع المنشورة: أيقونات المحرك بس، وأيقونة كل قالب
    rd = lambda f: open(f'{R}/assets/site/{f}.js', encoding='utf8').read(); src = rd('site') + rd('lang') + rd('boot')
    ki = {k: i for f in ('kits', 'kits-menu', 'kits-shop', 'kits-pro') for k, i in re.findall(r'(?m)^\s*([a-z]+):(?:mk\()?\{?(?:n:)?"[^"]*",(?:g:"[^"]*",)?(?:ic:)?"([a-z0-9-]+)"', rd(f))}
    al = dict(re.findall(r'"([a-z0-9-]+)":("(?:[^"\\]|\\.)*")', rd('icons'))); use = {k: v for k, v in al.items() if f'"{k}"' in src or k in ki.values() or k in ('bank', 'sparkle')}
    open(f'{R}/assets/site/icons-lite.js', 'w', encoding='utf8').write('/* بيتولّد من build.py */window.SLITE=1;window.SICO={' + ','.join(f'"{k}":{v}' for k, v in use.items()) + '};window.KITS=' + json.dumps({k: {'ic': i} for k, i in ki.items()}, separators=(',', ':')) + ';\n'); return len(use), len(ki)
print('lite', lite())
SV = zlib.crc32(b''.join(open(f'{R}/assets/site/{f}', 'rb').read() for f in ('site.js', 'site.css', 'kits.js', 'icons.js', 'boot.js', 'builder.js', 'builder.css', 'inv.js', 'inv.css', 'inv-kits.js', 'inv-ed.js', 'inv-gal.js', 'kits-menu.js', 'kits-shop.js', 'kits-pro.js', 'lang.js', 'tgl.js', 'cafe-gal.js'))) % 100000
def shell(t, desc, path, robots='noindex,follow', og='assets/og.png'):
    man = f'<link rel="manifest" href="/{path}app.webmanifest">' if path != 's/' and og == 'assets/og.png' else ''
    return f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{e(t)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="{robots}"><link rel="canonical" href="{BASE}/{path}"><meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}/{path}"><meta property="og:image" content="{BASE}/{og}"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: {SBC["u"]}; connect-src 'self' {SBC["u"]}; font-src 'self'; media-src 'self' https:; frame-src https://www.youtube-nocookie.com https://maps.google.com https://www.google.com; object-src 'none'; base-uri 'none'; form-action 'self'"><link rel="icon" href="/assets/mark.webp"><link rel="preconnect" href="{SBC["u"]}" crossorigin>{man}<link rel="stylesheet" href="/assets/site/site.css?v={SV}"></head><body><div id="site" data-u="{e(SBC["u"])}" data-k="{e(SBC["k"])}"></div><noscript><h1>{e(t)}</h1><p>{e(desc)}</p></noscript>{"".join(f'<script src="/assets/site/{f}.js?v={SV}"></script>' for f in (("icons-lite", "lang", "site", "boot") if path != "s/" else ("icons", "kits", "kits-menu", "kits-shop", "lang", "site", "boot")))}</body></html>'''
def sdesc(u):  # وصف الرابط بالواتساب: للدعوة التاريخ والمكان
    m = re.match(r'(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)', u.get('dt') or '')
    if not m: return u['d'] or u['n']
    y, mo, da, h, mi = map(int, m.groups()); mo = min(max(mo, 1), 12)
    return f'{da} {MON[mo - 1]} {y}، الساعة {(h + 11) % 12 + 1}:{mi:02d}' + (f'، {u["d"]}' if u['d'] else '')
def rates():  # أسعار الصرف اليومية (CC0)، للعرض التقريبي بس
    import urllib.request
    f = f'{R}/assets/site/rates.json'; o = json.load(open(f))
    try:
        j = json.load(urllib.request.urlopen('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json', timeout=20)); n = {k: float(f'{j["usd"][k.lower()]:.7g}') for k in o['r'] if j['usd'].get(k.lower())}
        if len(n) == len(o['r']) and j['date'] > o['d'] and all(.3 < n[k] / o['r'][k] < 3 for k in ('ILS', 'JOD', 'EUR')): json.dump({'d': j['date'], 'r': n}, open(f, 'w'), separators=(',', ':'))
    except Exception as x: print('rates:', type(x).__name__)
if ON:
    rates()
    write('s/index.html', shell('موقع على منصة أبو إياد', 'موقع أُنشئ على منصة أبو إياد الرقمية.', 's/')); USITES = None
    try:
        import urllib.request, glob
        q_ = urllib.request.Request(SBC['u'] + '/rest/v1/rpc/sites_list', b'{}', {'apikey': SBC['k'], 'Content-Type': 'application/json'})
        USITES = json.load(urllib.request.urlopen(q_, timeout=20))
    except Exception as x: print('sites_list:', type(x).__name__)
    if USITES is not None:
        keep = {u['s'] for u in USITES if re.fullmatch(r'[a-z0-9][a-z0-9-]{1,28}[a-z0-9]', u['s'])}
        for f in glob.glob(f'{R}/s/*/'):
            if os.path.basename(f[:-1]) not in keep: shutil.rmtree(f)
        for u in USITES:
            if u['s'] in keep:
                os.makedirs(f'{R}/s/{u["s"]}', exist_ok=True); open(f'{R}/s/{u["s"]}/index.html', 'w', encoding='utf8').write(shell(u['n'], sdesc(u), f's/{u["s"]}/', 'index,follow' if u['i'] else 'noindex,follow', f'assets/site/t/o-{u["t"]}.jpg' if u.get('t') and os.path.exists(f'{R}/assets/site/t/o-{u["t"]}.jpg') else f'assets/site/t/s-{u["s"]}.jpg' if os.path.exists(f'{R}/assets/site/t/s-{u["s"]}.jpg') else 'assets/og.png'))
                if not u.get('t'): open(f'{R}/s/{u["s"]}/app.webmanifest', 'w', encoding='utf8').write(json.dumps({'name': u['n'], 'short_name': u['n'][:20], 'start_url': f'/s/{u["s"]}/', 'scope': f'/s/{u["s"]}/', 'display': 'standalone', 'lang': 'ar', 'dir': 'rtl', 'background_color': '#ffffff', 'icons': [{'src': '/assets/icon-180.png', 'sizes': '180x180', 'type': 'image/png'}, {'src': '/assets/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]}, ensure_ascii=False))
                if u['i']: URLS.append(f'{BASE}/s/{u["s"]}/'); MOD[f'{BASE}/s/{u["s"]}/'] = u['u']
if ON:
    import collections
    gr = collections.OrderedDict()
    for k, n, g, d in KITL: gr.setdefault(g, []).append((k, n, d))
    kc = lambda k, n, d: f'<article class="kt" id="{k}"><a href="/s/?demo={k}"><img src="@@/assets/site/t/{k}.webp" alt="شكل قالب {n}" width="330" height="440" loading="lazy"></a><h3>{n}</h3><p>{d}</p><div><a class="btn" href="@@/builder/?kit={k}">استخدمه</a><a class="btn alt" href="/s/?demo={k}">جرّبه</a></div></article>'
    KG = {'متاجر': ('متاجر حسب المجال', 'store'), 'محلات': ('محلات وبسطات', 'local'), 'مطاعم': ('مطاعم وحلويات', 'food'), 'صحة': ('صحة ولياقة', 'health'), 'خدمات': ('خدمات وحجوزات', 'service'), 'أعمال': ('شركات وأعمال', 'work'), 'تقنية': ('تقنية وتسويق', 'digital'), 'تعليم': ('تعليم ومكتبات', 'learn'), 'إعلام ودين': ('إعلام ودين', 'media'), 'شخصي': ('صفحات شخصية', 'me')}
    assert set(gr) - {'متاجر كاملة'} <= set(KG)
    kgn = ''.join(f'<a href="#g-{i}">{t}</a>' for t, i in KG.values())
    kgs = ''.join(f'<h3 class="kgh" id="g-{KG[g_][1]}">{KG[g_][0]}</h3><div class="kts">{"".join(kc(*x) for x in gr[g_])}</div>' for g_ in KG)
    qa = [('الموقع مجاني فعلاً؟', 'نعم. كل حساب إله موقع واحد كامل مجاناً، ومعه لوحة التحكم والطلبات. الموقع الإضافي مدفوع، والاتفاق عليه بواتساب.'),
          ('بقدر أعمله من الجوال؟', 'نعم. كل شي بينعمل من الجوال: النصوص والصور والألوان والمنتجات والمنشورات.'),
          ('شو بيكون رابط موقعي؟', 'رابط باسمك على المنصة، مثل: ' + BASE.split('//')[1] + '/s/my-shop، ومعه باركود جاهز للطباعة.'),
          ('كيف بتوصلني الطلبات؟', 'كل طلب بينحفظ بلوحة موقعك، والزبون بيقدر يبعتلك نسخة منه بواتساب.'),
          ('كيف بيدفع الزبون؟', 'بينك وبينه مباشرة، مثل الدفع عند الاستلام أو المحفظة. المنصة ما بتستلم أي مبلغ وما بتاخد نسبة.'),
          ('موقعي بيظهر بقوقل؟', 'رابطك بيشتغل فوراً مع أي حدا بتبعتله إياه. الظهور بقوقل بيتفعّل بعد مراجعة إدارة المنصة، وقوقل بعدها هو اللي بيقرر.')]
    body = f'''<section class="kth"><div><h1>موقعك جاهز اليوم، ومن جوالك</h1><p>متجر، عيادة، نادي، مدرسة، تطبيق أو CV. اختار القالب، حط معلوماتك، وانشر.</p><p class="kta"><a class="btn" href="#kits">اختار قالبك</a><a class="btn alt" href="@@/builder/">مواقعي</a></p></div><div class="ktf" aria-hidden="true">{"".join(f'<img src="@@/assets/site/t/{k}.webp" alt="" width="330" height="440">' for k in ("sweet", "market", "craft"))}</div></section>
<section class="blk"><h2 class="h">كيف بتعمله</h2><ol class="kst"><li><b>سجّل بإيميلك</b>حساب مجاني على المنصة، وبتأكده من رسالة بتوصلك.</li><li><b>اختار قالب واسم</b>{len(KITL)} قالب جاهز، وكل واحد كامل بأقسامه.</li><li><b>عدّل وانشر</b>بتضغط على الجزء اللي بدك تغيّره، وبتشوف التعديل قدامك.</li></ol></section>
<section class="blk"><a class="note" href="@@/events/">{ic("events", 24)}<span>بدك دعوة عرس أو تخرّج أو عيد ميلاد؟ إلها قسم خاص: المناسبات والأفراح.</span></a><a class="note" href="@@/cafe/">{ic("cafe", 24)}<span>عندك كافيه أو مطعم؟ شوف قوالب المنيو الرقمي مع باركود للمحل.</span></a></section><section class="blk" id="kits"><h2 class="h">اختار قالبك</h2><nav class="kgn" aria-label="مجالات القوالب"><a href="#shops">متاجر كاملة</a>{kgn}</nav><h3 class="kgh" id="shops">متاجر كاملة</h3><p>قائمة أصناف وفروع، ألوان ومقاسات بصورها، مفضلة وفلترة، عروض بعد تنازلي، دولاب حظ، أسعار جملة برمز، وثلاث لغات.</p><div class="kts">{"".join(kc(k, n, d) for k, n, g, d in SHL)}</div>{kgs}</section>
<section class="blk"><h2 class="h">شو بيطلعلك باللوحة</h2><ul class="kfe">{"".join(f'<li>{ic("check", 22)}<span><b>{a}</b>{b}</span></li>' for a, b in [("متجر كامل", "سلة وكوبونات ومخزون وجملة ودولاب حظ وفاتورة للطباعة."), ("صفحات ومنشورات", "ضيف لحد 20 صفحة، وجدول منشوراتك."), ("تصميم على ذوقك", "30 شكل واجهة و17 خط وألوانك، وبتسحب الأقسام وبترتبها."), ("أدوات للزبون", "حاسبة سعر، حجز، جدول مواعيد، تتبّع شحنة، فلترة وبحث، واختبارات."), ("طلبات وزباين", "حالة كل طلب، وسجل زباينك، ومبيعاتك وزياراتك."), ("ما بيضيع إشي", "حفظ تلقائي وتراجع، وبترجع لنسخة سابقة متى ما بدك."), ("حقوقك محفوظة", "اسمك وحقوقك بأسفل موقعك، ومعها إنه أُنشئ على منصتنا.")])}</ul></section>
<section class="blk"><h2 class="h">أسئلة بتتكرر</h2>{"".join(f"<details class='kq'><summary>{a}</summary><p>{b}</p></details>" for a, b in qa)}</section>
<article class="article" id="terms"><h2>شروط المواقع</h2><ol><li>صاحب الموقع مسؤول لحاله عن المحتوى والمنتجات والأسعار والتعامل مع زباينه. المنصة بتوفر الأداة بس، ومش طرف بأي بيع أو دفع.</li><li>ممنوع انتحال اسم جهة رسمية أو مؤسسة أو شركة أو شخص، وممنوع تجميع تسجيلات مساعدات باسم مؤسسات.</li><li>مواقع التبرعات ما بتنتشر إلا بعد مراجعة إدارة المنصة وإثبات الحالة أو ترخيص المؤسسة. المنصة ما بتستلم تبرعات وما بتضمن أي حملة.</li><li>ممنوع طلب كلمات سر أو رموز تحقق أو أرقام بطاقات من الزوار.</li><li>ممنوع بيع إشي مخالف للقانون، أو نشر محتوى مسيء، أو صور ونصوص ما معك إذن فيها.</li><li>إدارة المنصة بتقدر توقف أي موقع بيخالف الشروط. كل موقع بأسفله زر «بلّغ عن الموقع».</li><li>بيانات الزباين (الاسم والرقم والعنوان) بتستخدمها لتنفيذ الطلب بس، وما بتشاركها مع حدا.</li><li>محتواك إلك. بتقدر تعدله أو توقف نشره أو تحذفه من لوحتك متى ما بدك.</li></ol></article>'''
    write('sites/index.html', layout('أنشئ موقعك أو متجرك مجاناً', f'اعمل موقع إلكتروني أو متجر أو صفحة شخصية مجاناً من جوالك: {len(KITL)} قالب عربي جاهز مع لوحة تحكم وطلبات بواتساب.', body, '../', 'sites/', 'sites', [crumbs([('الرئيسية', BASE + '/'), ('أنشئ موقعك', BASE + '/sites/')])])); built.append('sites')
    write('builder/index.html', f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"><meta name="robots" content="noindex,nofollow"><title>مواقعي | {e(S["title"])}</title><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-{base64.b64encode(hashlib.sha256(SBJS.encode()).digest()).decode()}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: {SBC["u"]}; connect-src 'self' {SBC["u"]}; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<script>{SBJS}</script><link rel="icon" href="../assets/favicon-32.png"><link rel="stylesheet" href="../assets/site/builder.css?v={SV}"></head><body class="bdy"><div id="bd"><p class="ld">لحظة...</p></div><noscript><p>اللوحة بحاجة لتفعيل جافاسكربت.</p></noscript><div id="toast" role="status"></div>
{"".join(f'<script src="../assets/{f}.js?v={SV}"></script>' for f in ("auth", "site/icons", "site/kits", "site/kits-menu", "site/kits-shop", "site/kits-pro", "site/lang", "site/site", "site/tgl", "site/builder"))}</body></html>'''); built.append('builder')
if ON:
    iv = lambda k, n, o, dd: f'<article class="ev" id="{k}" data-oc="{" ".join(o)}"><a data-t href="/s/?inv={k}"><img src="@@/assets/site/t/i-{k}.webp" alt="دعوة {n}" width="330" height="560" loading="lazy"></a><button type="button" class="evf" aria-pressed="false" aria-label="احفظ {n}">{ic("heart", 24)}</button><h3>{n}</h3><p>{dd}</p><div><a class="btn" href="@@/events/edit/?kit={k}&amp;oc={o[0]}">اعملها</a><a class="btn alt" data-t href="/s/?inv={k}">جرّبها</a></div></article>'
    qe = [('شو هي الدعوة الإلكترونية؟', 'صفحة خاصة بمناسبتك برابط لحالها. الضيف بيفتحها من الواتساب بدون تطبيق، وبيشوف الأسماء والموعد والمكان، وبيأكد حضوره منها.'),
          ('قديش بتكلف؟', 'كل حساب إله دعوة كاملة مجاناً بكل الميزات. الدعوة الإضافية مدفوعة، والاتفاق عليها بواتساب.'),
          ('بقدر أعدّل بعد ما أبعتها؟', 'نعم. غيّر الموعد أو المكان أو الصور، وبيتعدّل عند كل الضيوف على نفس الرابط.'),
          ('كيف بعرف مين جاي؟', 'من لوحة دعوتك: مين أكد، ومين اعتذر، وكم شخص جاي مع كل ضيف. وبتقدر تنزّل القائمة.'),
          ('بقدر أبعت لكل ضيف باسمه؟', 'نعم. بتكتب أسماء الضيوف، وبيطلع لكل واحد رابط مكتوب فيه «إلى فلان».'),
          ('في حفلة للشباب وحفلة للصبايا؟', 'بتضيف أكثر من مكان، وكل واحد بعنوانه وساعته وخريطته.'),
          ('بقدر أحط صورنا وموسيقى؟', 'لحد 12 صورة، وبتختار بين عود أو صندوق موسيقى أو دف، أو بدون موسيقى.'),
          ('مين بيشوف دعوتي؟', 'أي حدا معه الرابط. ما بتظهر بنتائج قوقل، فلا تحط معلومات ما بدك تنتشر.'),
          ('التهاني بتظهر لحالها؟', 'بتظهر مباشرة، أو بعد موافقتك إذا فعّلت المراجعة. وبتقدر تخفي أو تحذف أي تهنئة.'),
          ('بتظهر صورة بالواتساب؟', 'نعم، بصورة التصميم والأسماء والموعد. صفحة المشاركة بتتجهز خلال ساعات من أول نشر، والرابط بيشتغل من أول لحظة.')]
    ebody = f'''<section class="evh"><div><h1>فرحتكم بتبلش من الدعوة</h1><p>اختار التصميم، حط الأسماء والموعد، وابعت الرابط بالواتساب. والضيوف بيأكدوا حضورهم منها.</p><form id="evn"><label>جرّبها بأساميكم<input name="a" maxlength="40" placeholder="عمر" autocomplete="off"></label><label>والاسم الثاني<input name="b" maxlength="40" placeholder="ليان" autocomplete="off"></label><button class="btn">شوف التصاميم</button></form><p class="evm"><a href="@@/events/edit/">دعواتي وردود ضيوفي</a></p></div><div class="evi" aria-hidden="true">{"".join(f'<img src="@@/assets/site/t/i-{k}.webp" alt="" width="330" height="560">' for k in ("ghorza", "shubbak", "shabra"))}</div></section>
<section class="blk" id="all"><h2 class="h">اختار دعوتك</h2><div class="evt" id="evo"><button type="button" data-o="" aria-pressed="true">الكل</button>{"".join(f'<button type="button" data-o="{o}" aria-pressed="false">{n}</button>' for o, n in INVO)}<button type="button" data-f="1" aria-pressed="false">مفضلتي</button><button type="button" data-v="1" aria-pressed="false">صور كبيرة</button></div><label class="evs0">{ic("search", 22)}<input id="evq" type="search" placeholder="ابحث: تطريز، شمع، نجوم..." aria-label="ابحث بالتصاميم"></label><div class="evs gr" id="evs">{"".join(iv(*x) for x in INVL)}</div><p id="eve" class="note" hidden></p></section>
<section class="blk"><h2 class="h">شو بكل دعوة</h2><ul class="kfe">{"".join(f'<li>{ic("check", 22)}<span><b>{a}</b>{b}</span></li>' for a, b in [("افتتاحية باللمس", "ختم بينكسر، شباك بينفتح، شمع بينطفي، ونقش بيرسم حاله."), ("عد تنازلي وتقويم", "الضيف بيضيف الموعد لتقويم جواله، ومعه التاريخ الهجري."), ("المكان والبرنامج", "لحد 4 أماكن بخرائطها، وبرنامج السهرة ساعة بساعة."), ("تأكيد الحضور", "جاي أو يمكن أو بعتذر، وكم شخص معه."), ("حائط التهاني", "كلمات الضيوف بتنحفظ إلكم، وإنتو بتتحكموا فيها."), ("صور وموسيقى", "ألبوم صوركم، و3 مقطوعات من عمل المنصة."), ("دعوة باسم كل ضيف", "رابط مكتوب فيه «إلى فلان»، وباركود للطباعة."), ("لوحة إلكم", "كل الردود والأعداد بمكان واحد، وبتنزل Excel.")])}</ul></section>
<section class="blk"><h2 class="h">كيف بتعملها</h2><ol class="kst"><li><b>جرّب واختار</b>كل التصاميم بتنفتح قدامك قبل ما تسجل.</li><li><b>عبّي المعلومات</b>الأسماء والموعد والمكان، والباقي على ذوقك.</li><li><b>انشر وابعت</b>رابط واحد لكل الناس، أو رابط باسم كل ضيف.</li></ol></section>
<section class="blk"><h2 class="h">أسئلة بتتكرر</h2>{"".join(f"<details class='kq'><summary>{a}</summary><p>{b}</p></details>" for a, b in qe)}</section><script src="@@/assets/site/inv-gal.js?v={SV}" defer></script>'''
    write('events/index.html', layout('المناسبات والأفراح: دعوات إلكترونية', f'اعمل دعوة إلكترونية لعرسك أو خطوبتك أو تخرجك مجاناً: {len(INVL)} تصميم عربي تفاعلي مع عد تنازلي وخريطة وتأكيد حضور وحائط تهاني.', ebody, '../', 'events/', 'events', [crumbs([('الرئيسية', BASE + '/'), ('المناسبات والأفراح', BASE + '/events/')])])); built.append('events')
    write('events/edit/index.html', f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"><meta name="robots" content="noindex,nofollow"><title>دعواتي | {e(S["title"])}</title><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-{base64.b64encode(hashlib.sha256(SBJS.encode()).digest()).decode()}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: {SBC["u"]}; connect-src 'self' {SBC["u"]}; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<script>{SBJS}</script><link rel="icon" href="../../assets/favicon-32.png"><link rel="stylesheet" href="../../assets/site/builder.css?v={SV}"></head><body class="bdy"><div id="bd"><p class="ld">لحظة...</p></div><noscript><p>اللوحة بحاجة لتفعيل جافاسكربت.</p></noscript><div id="toast" role="status"></div>
{"".join(f'<script src="../../assets/{f}.js?v={SV}"></script>' for f in ("auth", "site/icons", "site/lang", "site/site", "site/tgl", "site/inv-kits", "site/inv-ed"))}</body></html>''')
if ON:
    mc = lambda k, n, dd: f'<article class="ev" id="{k}" data-oc="{"r" if k in MNR else "c"}"><a data-d href="/s/?demo={k}"><img src="@@/assets/site/t/m-{k}.webp" alt="شكل منيو {n}" width="330" height="560" loading="lazy"></a><h3>{n}</h3><p>{dd}</p><div><a class="btn" href="@@/builder/?kit={k}">استخدمه</a><a class="btn alt" data-d href="/s/?demo={k}">جرّبه</a></div></article>'
    qm = [('الزبون بيحتاج ينزّل تطبيق؟', 'لأ. بيفتح كاميرا جواله على الباركود، وبيطلعله المنيو مباشرة.'),
          ('كيف بيعرف المطبخ مين طلب؟', 'الزبون بيكتب رقم طاولته مع الطلب، وبيوصلك الرقم والأحجام والإضافات والملاحظات.'),
          ('بقدر أخليه منيو بس، بدون طلبات؟', 'نعم. فعّل «للعرض بس» من صفحة الدفع والتوصيل، وبتختفي السلة.'),
          ('غيّرت الأسعار، لازم أطبع باركود جديد؟', 'لأ. بتعدّل السعر وبتنشر، والباركود المطبوع بيضل نفسه.'),
          ('شو بيمنع حدا يطلب من برّا المحل؟', 'طلب الطاولة ما بيمشي إلا من الباركود، لأن فيه رمز سري. وإذا حدا أساء استخدامه، بتغيّر الباركود بكبسة وبتطبع جديد.'),
          ('كيف بيدفع الزبون؟', 'عندك مباشرة، كاش أو محفظة. المنصة ما بتستلم أي مبلغ وما بتاخد نسبة.'),
          ('قديش بيكلف؟', 'المنيو هو موقعك المجاني، وكل حساب إله موقع واحد مجاناً. الموقع الإضافي مدفوع، والاتفاق عليه بواتساب.')]
    cbody = f'''<section class="evh cfh"><div><h1>المنيو على جوال الزبون، والطلب عندك</h1><p>اختار قالب، ضيف أصنافك، واطبع باركود محلك. الزبون بيمسح وبيطلب من مكانه.</p><form id="evn"><label class="cfn">جرّب القوالب باسم محلك<input name="a" maxlength="40" placeholder="اسم الكافيه أو المطعم" autocomplete="off"></label><button class="btn">شوف القوالب</button></form><p class="evm"><a href="@@/builder/">لوحة محلي</a></p></div><div class="evi" aria-hidden="true">{"".join(f'<img src="@@/assets/site/t/m-{k}.webp" alt="" width="330" height="560">' for k in ("muthallaj", "lamba", "kookies"))}</div></section>
<section class="blk" id="all"><h2 class="h">اختار قالبك</h2><div class="evt" id="evo">{"".join(f'<button type="button" data-o="{o}" aria-pressed="{"false" if o else "true"}">{n}</button>' for o, n in (("", "الكل"), ("c", "كافيهات"), ("r", "مطاعم")))}</div><div class="evs gr" id="evs">{"".join(mc(*x) for x in MNL)}</div></section>
<section class="blk"><h2 class="h">شو فيه</h2><ul class="kfe">{"".join(f'<li>{ic("check", 22)}<span><b>{a}</b>{b}</span></li>' for a, b in [("باركود واحد لمحلك", "بطاقة مصممة بألوانك، بتطبع منها قد ما بدك."), ("شاشة المطبخ", "الطلبات بتطلع بصوت، وبتغيّر حالتها بكبسة."), ("أحجام وإضافات", "كل حجم وكل إضافة بسعرها، وملاحظة لكل صنف."), ("نداء النادل والحساب", "زر بيبعتلك رقم الطاولة وشو بدها."), ("عربي وإنجليزي", "الزبون بيبدّل اللغة بكبسة، إذا عبّيت الأسماء."), ("توصيل واستلام", "للي مش قاعد عندك، مع مناطق ورسوم."), ("خلص الصنف؟", "بتعلّم عليه، وما حدا بيقدر يطلبه."), ("نفس لوحة المواقع", "التصميم والصفحات والكوبونات والمبيعات بمكان واحد.")])}</ul></section>
<section class="blk"><h2 class="h">كيف بتبدأ</h2><ol class="kst"><li><b>اختار قالب</b>بيجيك منيو كامل كمثال، وبتبدّل أصنافه بأصنافك.</li><li><b>حط الأسعار والصور</b>صوّر أصنافك بجوالك، وبتنرفع مضغوطة.</li><li><b>انشر واطبع</b>باركود محلك بيطلع من صفحة المنتجات.</li></ol></section>
<section class="blk"><h2 class="h">أسئلة بتتكرر</h2>{"".join(f"<details class='kq'><summary>{a}</summary><p>{b}</p></details>" for a, b in qm)}</section><script src="@@/assets/site/cafe-gal.js?v={SV}" defer></script>'''
    write('cafe/index.html', layout('منيو رقمي للكافيهات والمطاعم', f'اعمل منيو إلكتروني لكافيهك أو مطعمك مجاناً: {len(MNL)} قالب عربي، باركود لمحلك، وطلبات بتوصل لشاشة المطبخ.', cbody, '../', 'cafe/', 'cafe', [crumbs([('الرئيسية', BASE + '/'), ('كافيهات ومطاعم', BASE + '/cafe/')])])); built.append('cafe')
exec(open(f'{R}/code_build.py', encoding='utf8').read())  # تعليم البرمجة
exec(open(f'{R}/extras_build.py', encoding='utf8').read())  # مواعيد المنح والحاسبات والتنبيهات واختبارات التمريض
write('404.html', layout('الصفحة غير موجودة', S['description'], '<script>var m=/^\\/s\\/([a-z0-9-]{3,30})\\/?$/.exec(location.pathname);if(m)location.replace("/s/?x="+m[1]+location.hash)</script><article class="article"><h1>الصفحة غير موجودة</h1><p><a href="/">العودة للرئيسية</a></p></article>', '/', '404.html'))
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{e(u)}</loc>' + (f'<lastmod>{MOD[u]}</lastmod>' if u in MOD else '') + '</url>' for u in URLS if u[len(BASE) + 1:] not in NOIDX) + '</urlset>')
write('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n')
json.dump(built, open(man, 'w')); print('built', len(posts), 'posts,', len(closed), 'closed')


