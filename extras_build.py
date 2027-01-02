# أدوات الموقع: مواعيد المنح، الحاسبات، التنبيهات، التثبيت وبدون نت، اختبارات التمريض. يشتغل من جوا build.py (exec)
XV = zlib.crc32(b''.join(open(f'{R}/assets/x/{f}', 'rb').read() for f in ('x.js', 'x.css'))) % 100000
_xc = lambda pre: f'<link rel="stylesheet" href="{pre}assets/x/x.css?v={XV}">'
_xj = lambda pre: f'<script src="{pre}assets/x/x.js?v={XV}" defer></script>'
_byp = {p['path']: p for p in posts}
def xpage(path, title, desc, h1, sub, body, icn, cur, pre='../', ld=None):
    NOWAIT.add(path)
    head = f'{_xc(pre)}<section class="xh"><span>{ic(icn, 38)}</span><div><h1>{h1}</h1><p>{sub}</p></div></section>'
    write(path + 'index.html', layout(title, desc, head + body + _xj(pre), pre, path, cur, [crumbs([('الرئيسية', BASE + '/'), (h1, f'{BASE}/{path}')])] + (ld or [])))
# ===== مواعيد المنح =====
GXTRA = {'4854': ('2027-01-29', '2027-03-31', 0), '9162': ('2027-01-10', '2027-02-20', 1), '27286': ('2027-01-12', '2027-04-08', 0)}  # يفتح، يغلق، متوقع
def gpapers(b):
    m = re.search(r'^## [^\n]*(?:الوثائق|المستندات|الأوراق|جهّز)[^\n]*\n(.*?)(?=^## |\Z)', b, re.M | re.S)
    li_ = re.findall(r'^\s*(?:-|\d+\.)\s+(.+)$', m[1], re.M) if m else []
    return [re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', x).replace('**', '').strip() for x in li_][:8]
_gd = []
for p in posts:
    if p['section'] != 'grants': continue
    op, cl, ex = GXTRA.get(p['path'], ('', ds(p.get('close_date')), 0))
    if cl and cl >= TODAY: _gd.append((cl, op, ex, p))
_gd.sort(key=lambda x: x[0])
def _dm(d): return f'{int(d[8:10])} {MON[int(d[5:7]) - 1]} {d[:4]}'
gh = ''
for cl, op, ex, p in _gd:
    pp = gpapers(p['body'])
    gh += f'<li class="gd" data-i="{p["path"]}" data-o="{op}" data-c="{cl}"{" data-x=1" if ex else ""} data-t="{e(p["title"])}"><div class="gdn"><b></b><small></small></div><div class="gdt"><h2><a href="@@/{p["path"]}/">{e(str(p["title"]).split(":")[0])}</a></h2><p>{("متوقع: " if ex else "") + (("من " + _dm(op) + " ") if op and op > TODAY else "") + "حتى " + _dm(cl)}</p>' + (f'<details><summary>الأوراق المطلوبة</summary><ul>{"".join(f"<li>{e(x)}</li>" for x in pp)}</ul></details>' if pp else f'<p><a class="gdl" href="@@/{p["path"]}/">شوف الشروط والأوراق</a></p>') + f'<div class="gdb"><button type="button" class="btn alt" data-rem>{ic("bell", 22)}<span>ذكّرني قبل ما تسكر</span></button></div></div></li>'
gbody = (f'<ol class="gds">{gh}</ol>' if gh else '<p>ما في منح إلها موعد معروف هلأ.</p>') + f'<p class="note">{ic("info", 22)}<span>المواعيد من صفحات المنح الرسمية وقت كتابتها، وممكن تتغير. افتح الصفحة الرسمية وتأكد قبل ما تقدّم.</span></p><p><a class="btn alt" href="@@/grants/">كل المنح</a></p>'
xpage('grants/dates/', 'مواعيد المنح الدراسية للفلسطينيين 2027: كم يوم ضل', 'مواعيد إغلاق المنح الدراسية للفلسطينيين مرتبة حسب الأقرب، مع عدّاد الأيام والأوراق المطلوبة وتذكير على جوالك.', 'مواعيد المنح', 'الأقرب أول. اضغط «ذكّرني» وبيوصلك تنبيه قبل الإغلاق بأسبوع وقبلها بيومين.', gbody, 'cal', 'dates', '../../')
# ===== الحاسبات =====
_un = []
for p in posts:
    if p['section'] != 'unis': continue
    for r_ in re.findall(r'^\|(.+)\|\s*$', p['body'], re.M):
        c = [x.strip() for x in r_.split('|')]
        if len(c) >= 4 and re.search(r'\d', c[2]) and '---' not in c[0]: _un.append([p['path'], str(p['title']), c[0], c[1], c[2], c[3]])
cbody = f'''<nav class="xtabs" role="tablist" aria-label="الحاسبات"><button role="tab" data-tab="taw" aria-selected="true">معدل التوجيهي</button><button role="tab" data-tab="uni" aria-selected="false">وين بيقبلوني؟</button><button role="tab" data-tab="gpa" aria-selected="false">المعدل الجامعي</button></nav>
<section class="xt" id="taw"><h2>احسب معدل التوجيهي</h2><p>اكتب علامتك بكل مبحث، والعلامة العظمى إذا كانت مش 100. زيد أو شيل مباحث حسب فرعك.</p><div class="rws" id="tawr"></div><button type="button" class="btn alt" id="tawa">زيد مبحث</button><output class="xo" id="tawo"></output><p class="xs">المعدل = مجموع علاماتك ÷ مجموع العلامات العظمى × 100. هاد حساب تقريبي، والمعدل الرسمي هو اللي بتعلنه الوزارة حسب تعليمات سنتك.</p></section>
<section class="xt" id="uni" hidden><h2>شو بقدر أدرس بمعدلي؟</h2><div class="xf"><label>الفرع<select id="unb"><option>علمي</option><option>أدبي</option><option>صناعي</option><option>زراعي</option><option>شرعي</option><option>تكنولوجي</option></select></label><label>معدلك<input id="una" type="number" inputmode="decimal" min="0" max="100" step="0.1" placeholder="75"></label></div><div id="uno" aria-live="polite"></div><p class="xs">الأرقام من جداول صفحات الجامعات عنا، وهي تقريبية وبتتغير كل سنة، وممكن يكون في منافسة أو تنسيق. اتأكد من إعلان الجامعة. جامعة القدس المفتوحة والكلية الجامعية إلهم شروطهم بصفحاتهم.</p></section>
<section class="xt" id="gpa" hidden><h2>احسب معدلك الجامعي</h2><p>اكتب علامة كل مادة وعدد ساعاتها.</p><div class="rws" id="gpar"></div><button type="button" class="btn alt" id="gpaa">زيد مادة</button><div class="xf"><label>معدلك التراكمي السابق<input id="gpo" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="اختياري"></label><label>الساعات السابقة<input id="gph" type="number" inputmode="numeric" min="0" max="300" placeholder="اختياري"></label></div><output class="xo" id="gpao"></output><p class="xs">المعدل = مجموع (العلامة × الساعات) ÷ مجموع الساعات. المواد اللي ما بتدخل بالمعدل أو المعادة إلها قواعد خاصة بكل جامعة.</p></section>
<script type="application/json" id="undata">{json.dumps(_un, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'''
xpage('calc/', 'حاسبة معدل التوجيهي والمعدل الجامعي ومفاتيح القبول', 'احسب معدل التوجيهي ومعدلك الجامعي التراكمي، وشوف التخصصات اللي بتقبل معدلك وفرعك بجامعات غزة.', 'حاسبات الطالب', 'معدل التوجيهي، والمعدل الجامعي، والتخصصات اللي بتناسب معدلك.', cbody, 'calc', 'calc'); built.append('calc')
# حاسبة الجرعات: ما بتنتشر إلا بعد مراجعة الحكيمة ملك (dose_calc: true بملف site.yml)
dbody = f'''<p class="note">{ic("alert", 22)}<span>للتدريب الدراسي بس. ممنوع تعتمد عليها لإعطاء دواء لأي مريض، والجرعة بيحددها الطبيب وبيراجعها الممرض والصيدلي.</span></p><nav class="xtabs" role="tablist" aria-label="نوع الحساب"><button role="tab" data-tab="d1" aria-selected="true">حبوب وشراب</button><button role="tab" data-tab="d2" aria-selected="false">حسب الوزن</button><button role="tab" data-tab="d3" aria-selected="false">تنقيط المحلول</button></nav>
<section class="xt" id="d1" data-f="d1"><h2>الكمية اللي بتعطيها</h2><div class="xf"><label>المطلوب mg<input type="number" inputmode="decimal" min="0" step="any"></label><label>الموجود mg<input type="number" inputmode="decimal" min="0" step="any"></label><label>بكل حبة أو mL<input type="number" inputmode="decimal" min="0" step="any" value="1"></label></div><output class="xo"></output><p class="xs">القانون: (المطلوب ÷ الموجود) × الكمية</p></section>
<section class="xt" id="d2" data-f="d2" hidden><h2>جرعة حسب الوزن</h2><div class="xf"><label>mg/kg/day<input type="number" inputmode="decimal" min="0" step="any"></label><label>الوزن kg<input type="number" inputmode="decimal" min="0" step="any"></label><label>عدد الجرعات باليوم<input type="number" inputmode="numeric" min="1" step="1" value="3"></label></div><output class="xo"></output><p class="xs">القانون: (الجرعة لكل كيلو × الوزن) ÷ عدد الجرعات</p></section>
<section class="xt" id="d3" data-f="d3" hidden><h2>سرعة المحلول</h2><div class="xf"><label>الكمية mL<input type="number" inputmode="decimal" min="0" step="any"></label><label>المدة بالساعات<input type="number" inputmode="decimal" min="0" step="any"></label><label>التنقيط gtt/mL<select><option>20</option><option>15</option><option>10</option><option>60</option></select></label></div><output class="xo"></output><p class="xs">mL/hr = الكمية ÷ الساعات. gtt/min = (الكمية × معامل التنقيط) ÷ (الساعات × 60)</p></section>'''
if S.get('dose_calc') or os.environ.get('DRAFT'): xpage('calc/doses/', 'حاسبة الجرعات لطلاب التمريض', 'تدرّب على حساب الجرعات وسرعة المحاليل مع القانون وخطوات الحل. للدراسة فقط.', 'حساب الجرعات للتدريب', 'القانون وخطوات الحل قدامك، مثل ما بتكتبها بالامتحان.', dbody, 'drops' if 'drops' in PH else 'calc', 'calc', '../../')
# ===== التنبيهات =====
ATOP = [('aid', 'المساعدات وروابط التسجيل'), ('grants', 'المنح الدراسية'), ('nursing', 'التمريض'), ('edu', 'الرزم التعليمية'), ('news', 'الأخبار'), ('unis', 'الجامعات')]
abody = f'''<form id="alf" data-fn="{e(str(S.get("supabase_url") or "").rstrip("/"))}/functions/v1/push"><fieldset class="alt_"><legend>شو بدك يوصلك؟</legend>{"".join(f"<label><input type='checkbox' name='t' value='{k}'{' checked' if k in ('aid', 'grants') else ''}><span>{n}</span></label>" for k, n in ATOP)}</fieldset><button class="btn" type="submit">{ic("bell", 24)}<span>فعّل التنبيهات</span></button><button class="btn alt" type="button" id="aloff" hidden>وقّف التنبيهات</button><p id="alm" role="status"></p></form>
<ul class="xl"><li>إشعار لما ينزل منشور جديد بالمواضيع اللي اخترتها، من 8 الصبح لـ 10 المسا.</li><li>ما بنطلب اسمك ولا رقمك.</li><li>على الآيفون: ثبّت الموقع على الشاشة الرئيسية أول، وبعدها فعّل التنبيهات من التطبيق.</li></ul>'''
xpage('alerts/', 'تنبيهات الجوال: أول ما ينزل رابط أو منحة', 'فعّل تنبيهات منصة أبو إياد على جوالك واختار المواضيع: مساعدات، منح، تمريض، ورزم تعليمية. مجاناً وبدون تسجيل.', 'تنبيهات الجوال', 'أول ما ينزل رابط تسجيل أو منحة، بيوصلك إشعار حتى لو الموقع مسكّر.', abody, 'bell', 'alerts'); built.append('alerts')
json.dump({'p': [{'i': int(p['path']), 't': str(p['title']), 'k': p['section'], 'd': p['date']} for p in sorted(posts, key=lambda p: (p['date'], str(p.get('at') or '')), reverse=True) if p['section'] in dict(ATOP) and status(p) != 'closed' and not p.get('no_tg')][:40]}, open(f'{R}/assets/push.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ===== اختبارات التمريض =====
NQS = [('anat2', 'التشريح ووظائف الأعضاء 2', 'an'), ('ph1', 'علم الأدوية 1', 'ph'), ('ph2', 'علم الأدوية 2', 'ph')]
NQ = {}
for f in sorted(glob.glob(f'{R}/content/nq/*.txt')):
    qs = [[x.strip() for x in l.split('|')] for l in open(f, encoding='utf8').read().split('\n') if l.strip() and not l.startswith('#')]
    for q in qs: assert len(q) == 6 and len(set(q[1:5])) == 4 and all(q), (f, q)
    if qs: NQ[os.path.basename(f)[:-4]] = qs
_mk = None
for l in open(f'{R}/content/nq_more.txt', encoding='utf8').read().split('\n'):  # الشرح الموسّع، سطر لكل سؤال بنفس الترتيب
    if l.startswith('## '): _mk, _mi = l[3:].strip(), 0
    elif l.strip() and l[0] != '#': NQ[_mk][_mi].append(l.strip()); _mi += 1
assert all(len(q) == 7 for v in NQ.values() for q in v), 'nq_more'
for v in NQ.values():  # المعادلات اللاتينية بتضل من الشمال لليمين
    for q in v: q[5:] = [re.sub(r'[A-Za-z0-9]+(?: ?[=×÷+] ?[A-Za-z0-9]+)+', lambda m: '\u2066' + m[0] + '\u2069', z) for z in q[5:]]
if NQ:
    nqt = sum(map(len, NQ.values())); hb = ''
    for sk, sn, _ in NQS:
        ps = [p for p in posts if p['path'] in NQ and p.get('shelf') == sk]
        if ps: hb += f'<h2 class="h">{sn}</h2><ul class="nql">' + ''.join(f'<li data-q="{p["path"]}"><a href="@@/nursing/quiz/{p["path"]}/"><b>{e(str(p.get("shelf_name") or p["title"]))}</b><small>{len(NQ[p["path"]])} سؤال</small></a></li>' for p in sorted(ps, key=lambda p: p.get('shelf_order') or 0)) + '</ul>'
    xpage('nursing/quiz/', 'اختبارات تمريض مع الإجابات والشرح', f'{nqt} سؤال اختيار من متعدد لطلاب التمريض بالتشريح وعلم الأدوية، بالعربي والمصطلح الإنجليزي، مع التصحيح والشرح.', 'اختبارات التمريض', f'{nqt} سؤال على {len(NQ)} فصل، والتصحيح والشرح بنفس اللحظة.', hb + sec_guide('quiz') + f'<p class="note">{ic("info", 22)}<span>الأسئلة للمراجعة الدراسية، ومبنية على ملخصات الفصول. إذا لقيت سؤال فيه خطأ، <a href="@@/contact/">خبرنا</a>.</span></p>', 'exam', 'quiz', '../../')
    for pth, qs in NQ.items():
        p = _byp[pth]; nm = str(p.get('shelf_name') or p['title']); sn = next(n for k, n, _ in NQS if k == p.get('shelf'))
        sib = sorted([x for x in posts if x['path'] in NQ and x.get('shelf') == p.get('shelf')], key=lambda x: x.get('shelf_order') or 0); ix = [x['path'] for x in sib].index(pth); nx = sib[ix + 1] if ix + 1 < len(sib) else None
        fb_ = f'<details class="nqd"><summary>الأجوبة مع الشرح الكامل (بعد ما تخلص)</summary><ol>' + ''.join(f'<li><b>{e(q[0])}</b><p>الجواب: {e(q[1])}. {e(q[5])}</p><p>{e(q[6])}</p></li>' for q in qs) + '</ol></details>'
        xpage(f'nursing/quiz/{pth}/', f'اختبار {nm}: {len(qs)} سؤال مع الشرح', f'اختبار اختيار من متعدد عن {nm} من {sn} لطلاب التمريض: {len(qs)} سؤال مع الجواب الصح والشرح.', f'اختبار: {nm}', f'{sn}، {len(qs)} سؤال', f'<div id="nq" data-q="{pth}" data-d="{base64.b64encode(json.dumps(qs, ensure_ascii=False).encode()).decode()}"></div>{fb_}<nav class="nqn"><a class="btn alt" href="@@/{pth}/">{ic("books", 22)}راجع الفصل</a>' + (f'<a class="btn alt" href="@@/nursing/quiz/{nx["path"]}/">الاختبار الجاي: {e(str(nx.get("shelf_name") or nx["title"]))}</a>' if nx else f'<a class="btn alt" href="@@/nursing/quiz/">كل الاختبارات</a>') + '</nav>', 'exam', 'quiz', '../../../')
# ===== التثبيت وبدون نت =====
json.dump({'name': S['full_title'], 'short_name': 'أبو إياد', 'description': 'مساعدات غزة، منح، تمريض، ورزم تعليمية', 'id': '/', 'start_url': '/?app=1', 'scope': '/', 'display': 'standalone', 'lang': 'ar', 'dir': 'rtl', 'background_color': '#ffffff', 'theme_color': '#0b57d0', 'icons': [{'src': '/assets/icon-180.png', 'sizes': '180x180', 'type': 'image/png'}, {'src': '/assets/favicon.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/assets/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}],
  'shortcuts': [{'name': n, 'url': u} for n, u in (('المساعدات', '/aid/'), ('مواعيد المنح', '/grants/dates/'), ('اختبارات التمريض', '/nursing/quiz/'), ('بحث', '/search/'))]}, open(f'{R}/app.webmanifest', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
NOIDX.add('offline/')
xpage('offline/', 'أنت بدون إنترنت', 'الصفحات المحفوظة على جوالك.', 'ما في إنترنت', 'هاي الصفحة لسا مش محفوظة عندك. بتقدر تفتح الصفحات اللي زرتها قبل:', '<div id="offl"><p>لحظة...</p></div><p><button type="button" class="btn" id="offr">جرّب من جديد</button></p>', 'wifi', 'offline'); built.append('offline')
xpage('install/', 'ثبّت منصة أبو إياد على جوالك', 'ثبّت الموقع كتطبيق على شاشة جوالك بدون متجر، والصفحات اللي فتحتها بتضل معك بدون إنترنت.', 'ثبّت الموقع على جوالك', 'بيصير مثل أي تطبيق على الشاشة، حجمه صغير، والصفحات اللي فتحتها بتضل معك بدون نت.', f'<p><button type="button" class="btn" id="inst" hidden>{ic("install", 24)}ثبّت الآن</button></p><p id="instm"></p><h2 class="h">أندرويد</h2><ol class="xl"><li>افتح الموقع من متصفح Chrome.</li><li>اضغط على النقاط الثلاث فوق.</li><li>اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</li></ol><h2 class="h">آيفون</h2><ol class="xl"><li>افتح الموقع من Safari.</li><li>اضغط زر المشاركة (المربع والسهم).</li><li>اختار «إضافة إلى الشاشة الرئيسية».</li></ol>', 'install', 'install'); built.append('install')
open(f'{R}/sw.js', 'w', encoding='utf8').write(open(f'{R}/assets/x/sw.src.js', encoding='utf8').read().replace('__V__', f'{VER}-{XV}').replace('__A__', json.dumps([f'/assets/style.css?v={VER}', f'/assets/app.js?v={VER}', f'/assets/x/x.css?v={XV}', f'/assets/x/x.js?v={XV}', '/assets/mark.webp', '/assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', '/assets/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2'])))
# تاريخ آخر بناء: بتقرأه مراقبة الموقع (server/sites7.sql)
open('assets/built.txt', 'w').write(TODAY + '\n')
