"""يبلّغ Bing وباقي محركات IndexNow بالصفحات الجديدة أو المعدلة فقط. الحالة السابقة بملف state.txt (كاش)."""
import re, os, sys, json, time, glob, urllib.request, urllib.error
B = 'https://abuiyad1.com'
K = next(m[1] for f in glob.glob('*.txt') if (m := re.fullmatch(r'([0-9a-f]{32})\.txt', f)))
S = sys.argv[1]
now = {l + '|' + (d or '') for l, d in re.findall(r'<loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?', open('sitemap.xml', encoding='utf-8').read())}
if len(now) < 20: sys.exit('sitemap ناقص')
old = set(open(S, encoding='utf-8').read().split('\n')) if os.path.exists(S) else set()
new = sorted(x.rsplit('|', 1)[0] for x in now - old)
def code(u, data=None):
    r = urllib.request.Request(u, data, {'User-Agent': 'abuiyad1-indexnow', 'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(r, timeout=30) as x: return x.status, x.read(300).decode('utf-8', 'replace')
    except urllib.error.HTTPError as x: return x.code, x.read(300).decode('utf-8', 'replace')
    except Exception as x: return 0, str(x)
if not new: print('ما في صفحات جديدة'); sys.exit()
for _ in range(20):  # نستنى النشر
    if code(f'{B}/{K}.txt')[1].strip() == K and code(new[-1])[0] == 200: break
    time.sleep(15)
else: sys.exit('الموقع لسا ما تحدّث')
body = json.dumps({'host': 'abuiyad1.com', 'key': K, 'keyLocation': f'{B}/{K}.txt', 'urlList': new[:10000]}).encode()
for n in range(6):  # أول مرة التحقق من الملكية بياخد دقايق
    c, t = code('https://api.indexnow.org/indexnow', body)
    if c != 403: break
    if n < 5: time.sleep(90)
print('أرسلنا', len(new), 'رابط، الرد', c, t)
if c not in (200, 202): sys.exit(1)
open(S, 'w', encoding='utf-8').write('\n'.join(sorted(now)))
