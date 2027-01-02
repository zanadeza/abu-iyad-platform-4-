# قسم تعليم البرمجة: يشتغل من جوا build.py (exec). الدروس بملفات content/code_*.py
_cb = {}; exec(open(f'{R}/content/code_basics_web.py', encoding='utf8').read(), _cb); exec(open(f'{R}/content/code_python_mobile.py', encoding='utf8').read(), _cb)
exec(open(f'{R}/content/code_quiz.py', encoding='utf8').read(), _cb)
_cx = {}; exec(open(f'{R}/content/code_extra.py', encoding='utf8').read(), _cx)
def cmore(k, i):
    L = _cx.get(k.upper(), [])
    mr = _cx.get('MORE', {}).get((k, i))
    xt = f'<h2>{mr[0]}</h2>' + ''.join(f'<p>{cp_(t)}</p>' for t in mr[1]) if mr else ''
    return f'{xt}<h2>غلط بيصير كثير</h2><p>{cp_(L[i-1][0])}</p><h2>جرّب لحالك</h2><p>{cp_(L[i-1][1])}</p>' if i <= len(L) else ''
CV = zlib.crc32(b''.join(open(f'{R}/assets/code/{f}', 'rb').read() for f in ('code.js', 'code.css'))) % 100000
_yt = 'https://www.youtube.com/'
CTR = [
 ('basics', 'أساسيات البرمجة', 'ابدأ من هون إذا عمرك ما كتبت سطر كود.', _cb['BASICS'], [('OctuCode', _yt + '@OctuCode', _yt + 'playlist?list=PLoP3S2S1qTfBCtTYJ2dyy3mpn7aWAAjdN')], 'py', 'cbasics'),
 ('web', 'تصميم المواقع', 'HTML ثم CSS ثم JavaScript، لحد ما تعمل صفحة تفاعلية.', _cb['WEB'], [('Elzero Web School', _yt + '@ElzeroWebSchool', _yt + 'playlist?list=PLDoPjvoNmBAw_t_XWUFbBX-c9MafPk9ji')], 'html', 'cweb'),
 ('python', 'بايثون', 'لغة سهلة للحساب والبيانات والذكاء الاصطناعي.', _cb['PYTHON'], [('Elzero Web School', _yt + '@ElzeroWebSchool', _yt + 'playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs')], 'py', 'cpython'),
 ('mobile', 'تطبيقات الموبايل', 'تطبيق واحد لأندرويد وآيفون بلغة Dart مع فلاتر.', _cb['MOBILE'], [('Ammar Alkhatib', _yt + '@AmmarAlkhatib', _yt + 'playlist?list=PLw6Y5u47CYq47oDw63bMqkq06fjuoK_GJ')], 'dart', 'cmobile'),
]
CN = {'py': 'بايثون', 'html': 'HTML', 'dart': 'Dart', 'txt': ''}
_KW = {'py': r'print|input|if|elif|else|while|for|in|def|return|and|or|not|True|False|None|int|float|str|len|range|type|sum', 'dart': r'import|void|main|class|extends|const|final|return|int|String|super|setState|override|if', 'html': r'const|let|var|if|else|function|document|console'}
def chl(c, l):  # تلوين الكود وقت البناء، بدون مكتبات
    if l == 'txt': return e(c)
    cm = r'#[^\n]*' if l == 'py' else r'//[^\n]*(?=\n|$)' if l == 'dart' else r'(?<!:)//[^\n]*'
    rx = re.compile(r'(?P<s>"[^"\n]*"|\'[^\'\n]*\'|`[^`]*`)|(?P<c>' + cm + r')|(?P<t></?[a-zA-Z][a-zA-Z0-9]*|<!DOCTYPE)|(?P<k>\b(?:' + _KW[l] + r')\b)|(?P<n>\b\d+(?:\.\d+)?\b)')
    out, i = [], 0
    for m in rx.finditer(c):
        out.append(e(c[i:m.start()])); out.append(f'<i class="{m.lastgroup}">{e(m[0])}</i>' if m.lastgroup != 't' or l == 'html' else e(m[0])); i = m.end()
    return ''.join(out) + e(c[i:])
def cbox(c, l, run=True):
    b = f'<button type="button" data-try>{ic("play", 20)}جرّبه</button>' if run and l in ('py', 'html') else ''
    return f'<figure class="cb" data-l="{l}"><figcaption>{CN[l]}<span>{b}<button type="button" data-cp>{ic("copy", 18)}انسخ</button></span></figcaption><pre dir="ltr" tabindex="0"><code>{chl(c, l)}</code></pre></figure>'
def ced(l, src, idn='ed'):
    ks = ['"', '(', ')', ':', '=', '_', '[', ']', '#', '⇥'] if l == 'py' else ['<', '>', '/', '"', '=', '{', '}', ';', '(', ')', '⇥']
    return f'<div class="ced" id="{idn}" data-l="{l}"><div class="ceh"><b>{CN[l]}</b><button type="button" data-rs>رجّع الأصلي</button></div><textarea dir="ltr" rows="{min(18, max(6, src.count(chr(10)) + 2))}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="محرر الكود">{e(src)}</textarea><div class="cek" dir="ltr" aria-label="رموز سريعة">{"".join(f"<button type=button data-k=\'{e(k)}\'>{e(k)}</button>" for k in ks)}</div><button type="button" class="btn cer" data-run>{ic("play", 24)}شغّل الكود</button><div class="ceo" aria-live="polite" hidden></div></div>'
def cp_(t): return re.sub(r'`[^`]*`|[A-Za-z_.]+\((?:[^()]|\([^()]*\))*\)|&lt;/?[a-z0-9]+(?:&gt;)?(?:[^&]*&lt;/[a-z0-9]+&gt;)?|\$\{[a-z]+\}|\[-?\d+\]', lambda m: f'<bdi dir="ltr">{m[0]}</bdi>', e(t))
def cmin(L): return sum(int(x['d'].split(':')[0]) * 60 + int(x['d'].split(':')[1]) for x in L) // 60
_css = lambda pre: f'<link rel="stylesheet" href="{pre}assets/code/code.css?v={CV}">'
_js = lambda pre: f'<script src="{pre}assets/code/code.js?v={CV}" defer></script>'
for _k, *_r in CTR: assert len(_cb['QUIZ'][_k]) == len(_r[2]), _k
def cquiz(k, i):  # الأجوبة مش ظاهرة كنص بالصفحة؛ الخلط والتصحيح بـ code.js
    q = _cb['QUIZ'][k][i - 1]; assert len(q) == 3 and all(len(set(x)) == 4 for x in q), (k, i)
    return base64.b64encode(json.dumps(q, ensure_ascii=False).encode()).decode()
_cr0 = [('الرئيسية', BASE + '/'), ('تعليم البرمجة', BASE + '/code/')]
ncl = sum(len(t[3]) for t in CTR)
_im = BASE + '/assets/code/og.jpg'
hb = _css('../') + f'''<section class="ch"><div><h1>اكتب أول سطر كود هلأ</h1><p>{ncl} درس عربي مجاني بالفيديو، ومع كل درس شرح وتمرين بتحله وبتشغّله من جوالك.</p></div>
<div class="chl" id="chl"><label for="chn">اكتب اسمك</label><input id="chn" maxlength="24" placeholder="اسمك هون" autocomplete="off"><pre dir="ltr"><code><i class="t">&lt;h1</i>&gt;أهلاً <b data-o>...</b><i class="t">&lt;/h1</i>&gt;</code></pre><output><strong>أهلاً <b data-o>...</b></strong></output></div></section>
<section class="blk"><h2 class="h">اختار مسارك</h2><div class="ctk">{"".join(f"""<a class="ct c-{k}" href="@@/code/{k}/" data-t="{k}" data-n="{len(L)}"><span class="cti">{ic(icn, 34)}</span><span class="ctt"><b>{n}</b><small>{d}</small><em>{len(L)} درس، حوالي {cmin(L)} دقيقة فيديو</em><i class="cpb" hidden><u></u></i></span></a>""" for k, n, d, L, ch, l, icn in CTR)}</div></section>
<section class="blk"><h2 class="h">من وين أبدأ؟</h2><ul class="cwh"><li><b>أول مرة بتسمع عن البرمجة</b><a href="@@/code/basics/">أساسيات البرمجة</a> أول، وبعدها بايثون.</li><li><b>بدك تعمل موقع لمشروعك</b><a href="@@/code/web/">تصميم المواقع</a> مباشرة.</li><li><b>طالب أو بتشتغل على بيانات</b><a href="@@/code/python/">بايثون</a>.</li><li><b>عندك فكرة تطبيق</b>الأساسيات، وبعدها <a href="@@/code/mobile/">تطبيقات الموبايل</a>.</li></ul></section>
<section class="blk"><h2 class="h">جرّب بايثون</h2><p>غيّر الأرقام وشغّل. أول مرة بينزل المشغّل (حوالي ربع ميجا)، وبعدها بيشتغل بسرعة.</p>{ced('py', _cb['PYTHON'][12]['c'])}</section>
<section class="blk"><h2 class="h">أسئلة بتتكرر</h2>{"".join(f"<details class='kq'><summary>{a}</summary><p>{b}</p></details>" for a, b in [('لازم كمبيوتر؟', 'لأ لأول ثلاث مسارات، المحرر بيشتغل من الجوال. مسار تطبيقات الموبايل بتبدأه على DartPad من المتصفح، ولبناء تطبيق كامل بتحتاج كمبيوتر.'), ('مجاني؟', 'نعم، الدروس والتمارين كلها مجانية وبدون تسجيل.'), ('الفيديوهات لمين؟', 'لأصحاب قنواتها، والمصدر مكتوب تحت كل فيديو. الشرح المكتوب والتمارين من إعداد المنصة.'), ('في شهادة؟', 'لما تخلص كل دروس المسار وتنجح باختباراته، بتطلعلك شهادة حضور باسمك تنزّلها أو تشاركها. هي من منصتنا، ومش معتمدة من جهة رسمية.'), ('كيف بينفتح الدرس الجاي؟', 'احضر الفيديو للآخر، وبعدها بيفتح اختبار من 3 أسئلة. جاوبهم كلهم صح وبينفتح الفيديو اللي بعده. إذا غلطت، بتعيد قد ما بدك.'), ('وين بينحفظ تقدمي؟', 'على جوالك بس. إذا مسحت بيانات المتصفح، بيروح.'), ('الفيديو بياخد كثير من النت؟', 'الفيديو ما بينزل إلا لما تضغط عليه، وبتقدر تقلل جودته من المشغّل. والشرح المكتوب بيكفيك إذا النت ضعيف.')])}</section>''' + _js('../')
NOWAIT.add('code/')
write('code/index.html', layout('تعليم البرمجة بالعربي مجاناً', f'تعلّم البرمجة من الصفر بالعربي: {ncl} درس فيديو مع شرح وتمارين ومحرر كود يعمل من الجوال. أساسيات، HTML وCSS وJavaScript، بايثون، وتطبيقات الموبايل.', hb, '../', 'code/', 'code', [crumbs(_cr0)], img=_im)); built.append('code')
for k, n, d, L, ch, l, icn in CTR:
    NOWAIT.add(f'code/{k}/'); pre = '../../'; li_ = ''
    for i, x in enumerate(L, 1):
        if x.get('g'): li_ += ('</ol>' if li_ else '') + f'<h2 class="h">{x["g"]}</h2><ol class="cls" start="{i}">'
        elif not li_: li_ = '<ol class="cls">'
        li_ += f'<li data-i="{i}"><a href="@@/code/{k}/{i}/"><span class="cln">{i}</span><span><b>{x["t"]}</b><small>{x["d"]} دقيقة</small></span></a></li>'
    li_ += '</ol>'
    crd = '، '.join(e(c) for c, u, p in ch)
    tb = _css(pre) + f'''<nav class="crumb"><a href="@@/code/">تعليم البرمجة</a> / {n}</nav><section class="cth c-{k}"><span class="cti">{ic(icn, 40)}</span><div><h1>{n}</h1><p>{d}</p></div></section>
<div class="cgo" data-t="{k}" data-n="{len(L)}" data-nm="{e(n)}"><a class="btn" href="@@/code/{k}/1/">{ic("play", 24)}<span>ابدأ الدرس الأول</span></a><p hidden><span></span><i class="cpb"><u></u></i></p></div>
<section class="blk ctl" data-t="{k}">{li_}</section><template id="clk">{ic("lock", 20)}</template>{sec_guide("code-" + k)}<p class="ccr">مصدر الفيديوهات: قناة {crd}. اخترنا منها الدروس الأساسية للمبتدئ ورتبناها.</p>''' + _js(pre)
    write(f'code/{k}/index.html', layout(f'تعلم {n} بالعربي من الصفر', f'{d} {len(L)} درس فيديو بالعربي مرتبة، ومع كل درس شرح مكتوب وتمرين وحله.', tb, pre, f'code/{k}/', 'code', [crumbs(_cr0 + [(n, f'{BASE}/code/{k}/')])], img=_im))
    for i, x in enumerate(L, 1):
        pth = f'code/{k}/{i}/'; NOWAIT.add(pth); pre = '../../../'; xl = x.get('l') or l
        al = xl if xl in ('html', 'dart') else ('py' if x.get('s') and xl == 'py' else 'txt')
        al = x.get('al', al)
        ex = ced(xl, x['s']) if 's' in x and xl in ('py', 'html') else ''
        if xl == 'dart': ex = f'<p class="cdp"><a class="btn alt" href="https://dartpad.dev/" target="_blank" rel="noopener">{ic("ext", 20)}افتح DartPad</a><small>انسخ كود المثال، الصقه هناك، وعدّل عليه.</small></p>'
        nx = L[i] if i < len(L) else None; pv = L[i - 2] if i > 1 else None
        lb = _css(pre) + f'''<nav class="crumb"><a href="@@/code/">تعليم البرمجة</a> / <a href="@@/code/{k}/">{n}</a> / درس {i} من {len(L)}</nav><article class="cl" data-t="{k}" data-i="{i}" data-q="{cquiz(k, i)}"><h1>{x["t"]}</h1>
<div class="cv1" data-d="{x["d"]}"><button type="button" data-v="{x["v"]}" aria-label="شغّل الفيديو: {e(x["t"])}"><img src="https://i.ytimg.com/vi/{x["v"]}/hqdefault.jpg" alt="" width="480" height="360" referrerpolicy="no-referrer" onerror="this.remove()">{ic("play", 76)}<span>{x["d"]}</span></button></div>
<div class="cwp" aria-live="polite"><i class="cpb"><u></u></i><p>احضر الفيديو للآخر ليفتح الاختبار.</p></div><p class="ccr">المصدر: قناة {e(ch[0][0])}</p>{f'<p class="note cwn">{ic("alert", 22)}<span>{x["w"]}</span></p>' if x.get('w') else ''}
<h2>الشرح</h2>{"".join(f"<p>{cp_(p)}</p>" for p in x["x"])}{cbox(x["c"], xl, bool(ex))}
<h2>التمرين</h2><p>{cp_(x["q"])}</p>{ex}<details class="csl"><summary>شوف الحل</summary>{cbox(x["a"], al, bool(ex))}</details>
{cmore(k, i)}
<section class="cq" id="quiz"><h2>اختبار الدرس</h2><p class="cql">{ic("lock", 24)}<span>بيفتح الاختبار لما تخلص الفيديو. 3 أسئلة، ولازم تجاوبهم كلهم صح لينفتح الدرس الجاي.</span></p><div class="cqb" hidden></div></section>
<template id="clk">{ic("lock", 54)}</template><nav class="cnx" aria-label="تنقل بين الدروس">{f'<a class="nx" href="@@/code/{k}/{i+1}/"><small>الدرس الجاي</small><b>{nx["t"]}</b></a>' if nx else f'<a class="nx" href="@@/code/"><small>خلصت المسار</small><b>اختار المسار الجاي</b></a>'}{f'<a class="pv" href="@@/code/{k}/{i-1}/"><small>الدرس السابق</small><b>{pv["t"]}</b></a>' if pv else ''}</nav></article>''' + _js(pre)
        write(pth + 'index.html', layout(f'{x["t"]}: {n}، الدرس {i}', (x['x'][0][:150].rsplit(' ', 1)[0] + '...') if len(x['x'][0]) > 150 else x['x'][0], lb, pre, pth, 'code', [crumbs(_cr0 + [(n, f'{BASE}/code/{k}/'), (x['t'], f'{BASE}/{pth}')])], img=_im))
