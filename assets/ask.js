/* المساعد: بيجاوب من صفحات الموقع فقط، وكل شي بيصير على جهاز الزائر */
(function(){
"use strict";
var W=typeof window!=="undefined"?window:{},D=[],SY=[],IDF={},N=1,BY={};
function nz(s){return String(s==null?"":s).replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-1632)}).replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,"")}
function stem(w){var p=w;
 if(p.length>4&&/^(وال|بال|كال|فال|عال|هال)/.test(p))p=p.slice(3);else if(p.length>3&&p.indexOf("لل")===0)p=p.slice(2);else if(p.length>3&&p.indexOf("ال")===0)p=p.slice(2);
 if(p.length>4&&/(ات|ون|ين)$/.test(p))p=p.slice(0,-2);
 if(p.length>3&&p.charAt(p.length-1)==="ه")p=p.slice(0,-1);return p}
function toks(s){return nz(s).split(/[^a-z0-9\u0621-\u064A]+/).filter(Boolean).map(stem)}
function set(a){var o={};a.forEach(function(x){o[x]=1});return o}
function lev1(a,b){var m=a.length,n=b.length;if(Math.abs(m-n)>1)return false;var i=0,j=0,e=0;while(i<m&&j<n){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(m>n)i++;else if(n>m)j++;else{i++;j++}}return e+(m-i)+(n-j)<=1}
var STOP=set(toks("في من على الى عن مع و او هل ما يا انا انت احنا هو هي هاد هاي هذا هذه هدول يلي الي اللي بدي بدنا بدك اريد ابغى عايز محتاج احتاج ممكن لو سمحت سمحتي فضلك شو ايش ايه وش كيف وين اين متى امتى كم قديش اديش ليش لماذا مين من عندي عندك عندكم عندنا لي الي لك لو اذا كان يكون في فيه فيها اعرف اعرفلي احكيلي قلي قولي دلني اعطيني ساعدني تساعدني ساعدوني سؤال استفسار عنده لدي بخصوص حول موضوع كل اي ايهم شي اشي حدا هون هناك هلا هلق الان اليوم بس كمان برضو يعني طيب تمام ان انو انه لازم بقدر اقدر بتقدر نقدر استطيع بيقدر اعمل نعمل اسوي عشان علشان منشان لاجل خلال بعد قبل الموقع موقع صفحه منشور جديد جديده الجديده احسن افضل the a an in of to for and on at is how what where i want need please"));
var TW=set(toks("سعر اسعار بكم تكلفه ثمن حق رابط لينك روابط طريقه خطوات شروط وثائق اوراق مستندات المطلوب المطلوبه موعد اخر ينتهي يسكر بسكر تفاصيل معلومات شرح link price"));
function KR(x){return new RegExp("(^| )(?:و|ب|ل|ال|بال|لل|هال)?(?:"+x+")(?:ها|هم|ه|ات)?(?= |$)")}
var KIND=[["price",KR("سعر|اسعار|بكم|قديش|اديش|تكلف|ارخص|رخيص|ثمن|price")],["dead",KR("متي|امتي|موعد|مواعيد|بسكر|يسكر|بيسكر|بتسكر|سكر|ينتهي|بينتهي|بتنتهي|اخر يوم|لسا مفتوح|مفتوح|deadline")],["docs",KR("وثايق|اوراق|مستندات|شو بلزم|شو يلزم|شو بحتاج")],["cond",KR("شروط|شرط|مين بقدر|يحق|بحقلي|استحق|مين بيستفيد|لمين")],["cover",KR("تغطي|بتغطي|بتشمل|تشمل|راتب")],["phone",KR("رقم|ارقام|هاتف|تلفون|تواصل|اتواصل|خدمه الزباين|اتصل|واتس")],["prob",KR("مشكل|مشاكل|ما بزبط|مش زابط|ما بفتح|لا يفتح|مش شغال|نسيت|ما وصل|لم يصل|غلط|خطا|ما بشتغل")],["how",KR("كيف|طريقه|خطوات|اسجل|تسجيل|سجل|اقدم|تقديم|اركب|تركيب|افعل|تفعيل|احمل|تحميل|شو اعمل")],["link",KR("رابط|لينك|link")]];
var OPT=set(toks("تغطي بتغطي بتشمل تشمل راتب يسكر بسكر بيسكر بتسكر سكر تقديم تقدم اقدم تسجيل سجل اسجل افعل تفعيل فعل تحميل احمل تنزيل تركيب اركب خدمه زباين زبائن رقم هاتف تلفون تواصل اتواصل عنوان غزه فلسطين قطاع مجاني مجانا مفتوح مفتوحه طلاب طالب طلبه خدمات برنامج مشكله وصل يصل كلمه لعبه بحتاج احسن بيستفيد يستفيد غلط خطا لسا امن حقيقي رسمي"));
var HEAD={price:/سعر|تكلف|رسوم/,dead:/موعد|متي|دوره/,docs:/وثايق|جهز|ملفك|تحتاج|بيانات/,cond:/شروط|من يستطيع|لمن|من يستفيد|يستحق/,cover:/تغطي|يشمل|تشمل|غطت/,phone:/تواصل|رقم|خدمه|شكاو|ارقام/,prob:/مشك|لم |نسيت|لا يعمل|اذا /,how:/كيف|خطو|طريقه|تركيب|تبدا|ابدا/,link:/رابط|روابط/};
var CO=[["سلكوم",/سلكوم|سيلكوم|cellcom/],["بيليفون",/بيليفون|بلفون|بليفون|pelephone/],["هوت",/هوت|hot/],["بارتنر",/بارتنر|برتنر|partner/],["ويكوم",/ويكوم|وي كوم|wecom/],["رامي ليفي",/رامي|ليفي|rami/],["ألوها",/الوها|aloha/],["019",/019/]];
function ok(x){return x.st!=="closed"}
var TODAY="";
function init(A){D=A.d;SY=A.s.map(function(g){return g.map(function(t){return toks(t).join(" ")}).filter(Boolean)});N=D.length;TODAY=A.now||new Date().toISOString().slice(0,10);var df={};
 D.forEach(function(x){if(x.st!=="closed"&&x.cd&&x.cd<TODAY)x.st="closed";BY[x.id]=x;x._t=set(toks(x.t));x._o=set(toks((x.o||"")));x._a=set(toks((x.a||"")+" "+(x.sh||"")));x._m=set(toks(x.sm||""));x._h={};x._b={};
  (x.x||[]).forEach(function(s){toks(s[0]).forEach(function(w){x._h[w]=1});toks(s[1]).forEach(function(w){x._b[w]=1})});
  var all={};[x._t,x._o,x._a,x._m,x._h,x._b].forEach(function(o){for(var w in o)all[w]=1});for(var w in all)df[w]=(df[w]||0)+1});
 IDF={};for(var w in df)IDF[w]=Math.log(1+N/df[w])}
function norm(q){if(q.length>4&&q[0]==="ل"){var z=stem(q.slice(1));if(OPT[z]||STOP[z]||TW[z]||(IDF[z]&&IDF[z]<(IDF[q]||9)))q=z}if(IDF[q]||STOP[q]||TW[q]||OPT[q])return q;var c=[q];if(/^[لبو]/.test(q)&&q.length>3)c.push(stem(q.slice(1)),q.slice(1));c.slice().forEach(function(w){var m=w.replace(/(ها|هم|كم|نا|تي|ي|ه|ت)$/,"");if(m!==w&&m.length>2)c.push(m)});for(var i=1;i<c.length;i++)if(IDF[c[i]]||TW[c[i]]||STOP[c[i]]||OPT[c[i]])return c[i];return q}
function alts(q){var r=[[q,1]];SY.forEach(function(g){if(g.some(function(t){return t===q}))g.forEach(function(t){if(t!==q&&t.indexOf(" ")<0&&!STOP[t])r.push([t,.6])})});
 if(!IDF[q]&&q.length>=4){for(var w in IDF)if(w.length>=4&&((w[0]===q[0]&&q.length>4&&lev1(w,q))||(w.indexOf(q)===0&&w.length-q.length<3)||(q.indexOf(w)===0&&q.length-w.length<3)))r.push([w,.7])}
 else if(q.length>=4)for(var v in IDF)if(v!==q&&v.length>=4&&v.length-q.length<=2&&v.length>q.length&&v.indexOf(q)===0)r.push([v,.8]);return r}
function find(q){
 var all=toks(q).map(norm).filter(function(w,i,a){return!STOP[w]&&!TW[w]&&a.indexOf(w)===i&&(w.length>1||/\d/.test(w))}),op=all.filter(function(w){return OPT[w]}),ts=all.filter(function(w){return!OPT[w]});
 if(!ts.length)return{ts:ts,op:op,r:[]};
 var AL=ts.map(alts),OA=op.map(alts),tot=0,wt=ts.map(function(t,i){var m=0;AL[i].forEach(function(a){if(IDF[a[0]])m=Math.max(m,IDF[a[0]]*(a[1]<1&&!IDF[t]?1:1))});m=m||6.5;tot+=m;return m}),mx=Math.max.apply(null,wt),r=[];
 function hit(x,al){var b=0;al.forEach(function(a){var w=a[0],f=x._t[w]?10:x._a[w]?8:x._o[w]?7:x._h[w]?5:x._m[w]?4:x._b[w]?1.6:0;f*=a[1];if(f>b)b=f});return b}
 D.forEach(function(x){var s=0,c=0,strong=0,top=0;
  AL.forEach(function(al,i){var b=hit(x,al);if(b){s+=b*wt[i];c+=wt[i];if(b>=2.4){strong+=wt[i];if(wt[i]>=mx-.01)top=1}}});
  if(!c)return;OA.forEach(function(al){s+=hit(x,al)*1.1});var cv=c/tot;s*=cv*cv/(1+x.t.length/260);if(!ok(x))s*=.8;if(x.k==="page")s*=.75;r.push({x:x,s:s,c:cv,g:strong/tot,top:top})});
 r.sort(function(a,b){return b.s-a.s||(b.x.d||"").localeCompare(a.x.d||"")});return{ts:ts,op:op,r:r}}
function kinds(n){var r=KIND.filter(function(k){return k[1].test(n)}).map(function(k){return k[0]});return r.indexOf("prob")>-1?["prob"].concat(r.filter(function(k){return k!=="phone"&&k!=="prob"})):r}
var MED=set(toks("اعراض علاج تشخيص اسباب وقايه مضاعفات عنايه عدوى انواع تعريف مراحل ادويه جرعات"));
function sec(x,ks,ts){var S=x.x||[],best=null,bs=0,HS=S.map(function(s){return set(toks(s[0]))}),AT=ts.map(function(t){var a=alts(t).map(function(y){return y[0]}),c=0;HS.forEach(function(H){if(a.some(function(w){return H[w]}))c++});return{a:a,c:c}});S.forEach(function(s,i){var h=nz(s[0]),H=set(toks(s[0])),B=set(toks(s[1])),v=i===0?.6:0;
  ks.forEach(function(k,j){if(HEAD[k]&&HEAD[k].test(h))v+=8-j});
  if(ks.indexOf("phone")>-1&&/\d{6,}|\b1\d\d\b/.test(s[1]))v+=3;
  ts.forEach(function(t,j){var A=AT[j];if(A.a.some(function(w){return H[w]}))v+=MED[t]?8:x._t[t]?(ks[0]==="prob"&&A.c<=2?6:.5):A.c<=2?6:1;if(B[t]&&!x._t[t])v+=1.2});
  if(/تنبيه|مرتبط|اقرا|قريبه|كتب مرتبطه/.test(h))v-=4;if(v>bs){bs=v;best=s}});return best}
function day(s){var a=(s||"").split("-");return a.length<3?"":(+a[2])+" "+["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"][a[1]-1]+(a[0]!==TODAY.slice(0,4)?" "+a[0]:"")}
function item(x,sub){return{t:x.sh||x.t,u:x.u,s:sub||(x.st==="closed"?"مغلق":x.cd?"حتى "+day(x.cd):x.p?x.p+" شيكل":"")}}
var START=["شو المنح المفتوحة؟","أرخص شريحة إنترنت","كيف أفعّل جوال باي؟","تسجيل مساعدات للنازحين","كتاب أدوية للتمريض"];
function gb(x){var m=(x.sp||[]).join(" ").match(/(\d+) *جيجا/);return m?+m[1]:0}
function sims(n){var co=CO.filter(function(c){return c[1].test(n)}).map(function(c){return c[0]}),es=/esim|اي ?سيم|الكتروني/.test(n),pl=/بلاستيك|عادي/.test(n),m3=/3 ?شه|ثلاث|تلات/.test(n),m1=/شهر واحد|لشهر|شهر كامل/.test(n);
 var L=D.filter(function(x){return x.k==="sims"&&x.p&&(!co.length||co.some(function(c){return nz(x.sh||x.t).indexOf(nz(c))>-1}))&&(!es||/eSIM/.test(x.sh||x.t))&&(!pl||/بلاستيك/.test(x.sh||x.t))&&(!m3||/3 شهور/.test(x.sh||x.t))&&(!m1||!/3 شهور/.test(x.sh||x.t))}).sort(function(a,b){return a.p-b.p||gb(b)-gb(a)});
 if(!L.length)return{t:"ما لقيت شريحة بهالمواصفات عندنا هلأ. شوف كل الشرائح، أو اسألنا على واتساب.",b:[{t:"كل الشرائح",u:"sims/"},{t:"واتساب",w:1}]};
 return{t:L.length===1?"لقيت هاي الشريحة:":(co.length?"هاي شرائح "+co.join(" و")+" من الأرخص للأغلى:":"هاي الشرائح من الأرخص للأغلى:"),l:L.slice(0,6).map(function(x){var g=(x.sp||[]).filter(function(s){return/الحزمه/.test(nz(s))})[0];var rn=/تجديد|اجدد|جدد/.test(n)?((x.sp||[]).filter(function(s){return/تجديد/.test(s)})[0]||"اسألنا عن التجديد").replace(/ كل شهر/,""):"";return item(x,rn||x.p+" شيكل"+(g?"، "+g.replace(/^.*?:\s*/,""):""))}),b:[{t:"قارن كل الشرائح",u:"sims/"}],c:es?["كيف أعرف إذا جوالي بيدعم eSIM؟"]:["شرائح eSIM","شرائح 3 شهور","كيف أركّب شريحة eSIM؟"],doc:L[0].id}}
function grants(n){var lv=[["ماجستير",/ماجستير|ماستر/],["دكتوراه",/دكتورا/],["بكالوريوس",/بكالوريوس|بكلوريوس/]].filter(function(a){return a[1].test(n)})[0],tj=/توجيهي/.test(n);
 var L=D.filter(function(x){return x.k==="grants"&&ok(x)&&(!lv||nz(x.t+" "+x.sm+" "+(x.x||[]).map(function(s){return s[1]}).join(" ")).indexOf(nz(lv[0]))>-1)&&(!tj||(x.f||[]).indexOf("tawjihi")>-1)}).sort(function(a,b){return(a.cd||"9").localeCompare(b.cd||"9")});
 if(!L.length)return null;var dt=L.filter(function(x){return x.cd}).length;
 return{t:"هاي المنح "+(lv?"("+lv[0]+") ":"")+"اللي ما سكّرت عنا"+(dt?"، والأقرب موعداً فوق:":":"),l:L.slice(0,7).map(function(x){return item(x,x.cd?"حتى "+day(x.cd):x.tg||"تأكد من الموعد")}),b:[{t:"كل المنح",u:"grants/"}],c:["منح ماجستير","منح لطلاب التوجيهي"],n:"تأكد من الموعد على الموقع الرسمي قبل ما تقدّم."}}
function doc(x,ks,ts,more){var s=sec(x,ks,ts),r={h:x.t,u:x.u,doc:x.id,b:[],c:[]};
 if(x.st==="closed")r.warn="هاد التسجيل مغلق حالياً."+(x.cd?" كان آخر موعد "+day(x.cd)+".":"");
 else if(ks.indexOf("dead")>-1&&(x.cd||x.k==="grants"||x.k==="aid"))r.t=x.cd?"آخر موعد: "+day(x.cd)+".":"ما في موعد إغلاق معلن عنا لهاد الموضوع.";
 if(ks.indexOf("price")>-1)r.t=x.p||x.pt?"السعر: "+(x.p?x.p+" شيكل":x.pt)+".":s&&HEAD.price.test(nz(s[0]))?"":"ما في سعر مكتوب بهالصفحة.";
 if(ks[0]==="phone"&&!(s&&/\d{6,}|(^|\D)1\d\d(\D|$)/.test(s[1]))){r.t="ما في رقم تواصل مكتوب عنا لهاد الموضوع. جرّب الموقع الرسمي.";s=null}
 if(!r.t&&x.sm&&!(s&&ks.length))r.t=x.sm;
 if(s)r.s=s;
 r.b.push({t:"افتح الصفحة",u:x.u});if(x.l&&x.st!=="closed")r.b.push({t:x.ll||"الرابط الرسمي",x:x.l});if((x.k==="sims"||x.k==="topup"||x.k==="ai"))r.b.push({t:"اطلب واتساب",w:1,q:x.t});
 if(x.k==="nursing"&&!x.bk)r.n="للدراسة فقط، ومش بديل عن الطبيب.";
 if(more&&more.length)r.m=more.map(function(y){return item(y)});return r}
function url(q){var m=q.match(/(https?:\/\/)?(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?/i);if(!m||/^\d+(\.\d+)+$/.test(m[0]))return null;
 function nu(s){return s.toLowerCase().replace(/^https?:\/\//,"").replace(/^www\./,"").replace(/[?#].*$/,"").replace(/\/+$/,"")}
 var u=nu(m[0]),h=u.split("/")[0],ex=null,sm=null,open=/^(docs\.google\.com|forms\.gle|forms\.|t\.me|wa\.me|bit\.ly|facebook\.com|drive\.google\.com|play\.google\.com|apps\.apple\.com)/.test(h);
 if(h==="abuiyad1.com")return{t:"هاد رابط من موقعنا ✅"};
 D.forEach(function(x){[x.l,x.l2].forEach(function(l){if(!l)return;var n=nu(l);if(n===u)ex=ex||x;else if(!open&&n.split("/")[0]===h)sm=sm||x})});
 if(ex)return{t:"هاد الرابط موجود عنا بهالصفحة ✅ ومع هيك، لا تعطي رمز التحقق أو الرمز السري لأي حدا.",l:[item(ex)],doc:ex.id};
 if(sm)return{t:"عنوان الموقع نفسه موجود عنا، بس هاي الصفحة بالذات مش عنا. ادخل من الرابط اللي بصفحتنا، بيكون أضمن.",l:[item(sm)],doc:sm.id};
 return{t:"⚠️ هاد الرابط مش موجود عنا، فما بقدر أأكدلك إنه رسمي. لا تكتب فيه بياناتك قبل ما تتأكد.",b:[{t:"كيف أكشف الرابط المزيف؟",u:"warning/"}]}}
function none(q){return{t:"ما لقيت جواب أكيد لهاد السؤال بصفحات الموقع، وما بدي أخمّن. جرّب تكتب اسم المؤسسة أو الموضوع، أو اسألنا مباشرة.",b:[{t:"ابحث بالموقع",u:"search/?q="+encodeURIComponent(q)},{t:"واتساب",w:1}],c:START.slice(0,3)}}
function answer(q,cx){cx=cx||{};var n=nz(q).replace(/[؟?!،؛,"«»]/g," ").replace(/\s+/g," ").trim(),x;if(!n)return null;
 if(/انتحر|انتحار|اقتل (حالي|نفسي)|اموت حالي|بدي اموت|نفسي اموت|بدي موت|ما بدي اعيش|مش قادر اعيش|اذي (حالي|نفسي)|اخلص من حياتي/.test(n))return{t:"كلامك مهم، وأنا آسف إنك بتمر بهيك وجع. أنا برنامج وما بقدر أكون معك، بس في ناس بيقدروا.\n\nاحكي هلأ مع حدا بتثق فيه وخليه يضل جنبك، واتصل على مؤسسة سوا، الخط المجاني 164. إذا حاسس إنك بخطر هلأ، اتصل بالإسعاف 101.",b:[{t:"اتصل 164",x:"tel:164"},{t:"اتصل بالإسعاف 101",x:"tel:101"},{t:"أرقام سوا",u:"5902/"}],care:1};
 if(/بضربني|بيضربني|بضربوني|تحرش|بيبتزني|ابتزاز|بهددني|عنف اسري/.test(n))return{t:"اللي بصير معك مش غلطك، وفي ناس بتساعدك مجاناً. مؤسسة سوا على الخط المجاني 164. إذا إنت بخطر هلأ، روح لمكان فيه ناس واتصل بالشرطة 100.",b:[{t:"اتصل 164",x:"tel:164"},{t:"طرق تواصل ثانية",u:"5902/"}],care:1};
 if(/نزيف قوي|مش قادر اتنفس|ما بتنفس|مش عم يتنفس|فاقد الوعي|غايب عن الوعي|تسمم|ابتلع|جلطه هلا/.test(n))return{t:"⚠️ إذا هاي حالة هلأ، اتصل بالإسعاف 101 أو روح لأقرب نقطة طبية فوراً. لا تستنى جواب من الموقع.",b:[{t:"اتصل بالإسعاف 101",x:"tel:101"}],care:1};
 if(/جرعه|جرعات|كم حبه|كم مل/.test(n)&&/طفل|ابني|بنتي|اخد|اعطي|ياخد|حامل|ولدي|لازم/.test(n))return{t:"الجرعة بتعتمد على العمر والوزن والحالة، وما بصير تاخدها من موقع. اسأل الصيدلي أو الطبيب، واقرأ النشرة اللي مع الدواء.\n\nإذا حدا أخد جرعة زيادة، اتصل بالإسعاف 101 فوراً.",b:[{t:"اتصل بالإسعاف 101",x:"tel:101"}],care:1};
 if(/(رقم|كيف اتصل|بدي).{0,8}اسعاف/.test(n))return{t:"رقم الإسعاف (الهلال الأحمر الفلسطيني): 101",b:[{t:"اتصل بالإسعاف 101",x:"tel:101"}]};
 if(/^(انا |كثير |كتير )*(زعلان|حزين|مكتيب|مخنوق|تعبان نفسيا|خايف|مضغوط|محبط)/.test(n))return{t:"سلامتك 🤍 اللي بتحس فيه مفهوم، وحكيك مع حدا بيسمعك بيفرق. جرّب تحكي مع شخص بتثق فيه، أو مع مؤسسة سوا على الخط المجاني 164.",b:[{t:"اتصل 164",x:"tel:164"},{t:"عن مؤسسة سوا",u:"5902/"}],care:1};
 if(/^(شو|ايش) (في|عندكم|نزل|اخر).{0,12}(جديد|منشورات|اخبار)/.test(n)){var Z=D.filter(function(y){return y.k!=="page"&&ok(y)}).sort(function(a,b){return(b.d||"").localeCompare(a.d||"")||b.id-a.id}).slice(0,5);return{t:"هاي آخر المنشورات:",l:Z.map(function(y){return item(y)}),b:[{t:"الصفحة الرئيسية",u:""}]}}
 if((x=url(q)))return x;
 if(/(سعر|صرف|بكم|قديش) (ال)?(دولار|دينار|يورو|ذهب|شيكل|عملات|صرف)/.test(n))return{t:"ما عنا أسعار العملات أو الذهب بالموقع."};
 if(/(^| )(ال|لل)?(وظيفه|وظايف|شغل|توظيف|فرص عمل|فرصه عمل)( |$)/.test(n)&&!D.some(function(y){return/وظيف|وظايف|توظيف/.test(nz(y.t))&&!/nursing|edu/.test(y.k)&&ok(y)}))return{t:"ما في وظائف منشورة عنا هلأ. تابع قسم المساعدات وآخر الأخبار، وانتبه من أي إعلان وظيفة بيطلب منك مصاري.",b:[{t:"آخر الأخبار",u:"news/"},{t:"كيف أكشف الاحتيال؟",u:"warning/"}]};
 if(/(ال)?موقع.{0,6}(حكومي|رسمي|تابع|لمين|امن)|مين صاحب|تابعين لمين|مين انتو|مين انتم/.test(n))return{t:"منصة أبو إياد موقع مستقل، ومش تابع لأي مؤسسة أو جهة حكومية. بيجمع الروابط الرسمية وبيشرحها، وعنده متجر منفصل للشرائح والاشتراكات.",b:[{t:"من نحن",u:"about/"}]};
 if(/(^| )(ال)?(ارجاع|استرجاع|ارجع|ضمان|كفاله)( |$)/.test(n)&&/شريح|اشتراك|مبلغ|مصاري|سياسه|ضمان|ارجاع/.test(n)&&!/يتيم|ايتام/.test(n)&&BY.refund)return{h:BY.refund.t,s:sec(BY.refund,[],toks("استرجاع"))||BY.refund.x[0],b:[{t:"افتح الصفحة",u:"refund/"},{t:"واتساب",w:1}],doc:"refund"};
 if(/مزيف|احتيال|نصب|نصاب|حقيقي ولا|رسمي ولا/.test(n)&&BY.warning)return{h:BY.warning.t,s:sec(BY.warning,["how"],[])||BY.warning.x[0],b:[{t:"افتح الصفحة",u:"warning/"}],n:"وبتقدر تلصق الرابط هون وأنا بفحصه إذا موجود عنا."};
 if(/^(مرحبا|مرحبتين|اهلا|هلا|هاي|سلام|السلام عليكم|صباح الخير|مساء الخير|hi|hello)( .{0,12})?$/.test(n))return{t:(/سلام/.test(n)?"وعليكم السلام":"أهلاً وسهلاً")+" 👋 اسألني عن المساعدات أو المنح أو الشرائح أو كتب التمريض.",c:START};
 if(/^(شكرا|يسلمو|مشكور|يعطيك العافيه|تسلم|thanks)/.test(n))return{t:"العفو 🤍 إذا بدك إشي تاني، أنا هون."};
 if(/مين انت|شو بتعمل|شو بتقدر|انت روبوت|انت ذكاء|شو اسمك/.test(n))return{t:"أنا مساعد منصة أبو إياد، برنامج بيدوّر بصفحات الموقع وبيعطيك الجواب منها. ما بخمّن، وإذا ما لقيت بحكيلك. وأسئلتك بتضل على جهازك.",c:START};
 if(/^\D{0,12}(\d{3,5})$/.test(n)&&(x=BY[n.match(/(\d{3,5})$/)[1]]))return doc(x,[],[]);
 if(/طقس|جو بكرا|الجو|شتا بكرا|بدها تشتي|مطر|حراره اليوم|حراره بكرا/.test(n)&&!/خيم|غرق/.test(n))return{t:"صفحة الطقس فيها غزة وكل مدن العالم، ساعة بساعة، مع تنبيهات الريح والمطر.",b:[{t:"طقس غزة هلأ",u:"weather/"}]};
 var ks=kinds(n),inst=/تركيب|اركب|يركب|بتركب|افعل|تفعيل|تشغيل|اشغل|بيدعم|يدعم|ما بشتغل|لا يعمل|مش شغال|apn/.test(n);
 var isSim=/(^| )(و|ب|ل|ال|لل|هال)?(شريح|شرايح)|esim|اي ?سيم|(^| )سيم( |$)/.test(n)||(CO.some(function(c){return c[1].test(n)})&&/سعر|بكم|قديش|جيجا|تجديد|عندكم/.test(n));
 if(isSim&&inst){var e=/بلاستيك/.test(n)?"2001":"9324";if(BY[e]){var s0=/يدعم/.test(n)?(BY[e].x||[]).filter(function(s){return/افحص/.test(s[0])})[0]:(BY[e].x||[]).filter(function(s){return/ركب|تركيب/.test(nz(s[0]))})[0];if(s0)return{h:s0[0],s:["",s0[1]],b:[{t:"كل الشرائح",u:"sims/"},{t:"مساعدة واتساب",w:1}],c:["أرخص شريحة إنترنت"]}}}
 if(isSim)return sims(n);
 var F=find(q),gen=set(toks("منح منحه منحة مفتوح مفتوحه ماجستير ماستر دكتوراه بكالوريوس توجيهي طلاب طالب خارج بره غزه فلسطين فلسطيني للفلسطينيين دراسيه دراسه متاح متاحه حاليا سنه 2027 2026 جامعه"));
 if(/منح|بعثات|بعثه/.test(n)&&F.ts.every(function(t){return gen[t]||OPT[t]})&&(x=grants(n)))return x;
 if(/^(\S+ )*(كتب|كتاب)( (ال)?تمريض)?( \S*مترجم\S*)?$/.test(n)&&F.ts.every(function(t){return/^(كتب|كتاب|تمريض|مترجم|pdf)$/.test(t)})&&BY["27350"])return{t:"عنا 32 كتاب تمريض مترجم للتحميل المجاني، مرتبين حسب المساق.",b:[{t:"مكتبة التمريض",u:"27350/"}],c:["كتاب أدوية للتمريض","كتاب تشريح","كتاب باطني جراحي"]};
 if(/(^| )(ال|ل)?(كتب|كتاب)( |$)/.test(n)&&F.ts.length>1){var K=F.r.filter(function(y){return y.x.bk&&y.c>=.6&&y.top&&y.g>.5}).filter(function(y,i,a){return y.s>a[0].s*.45}).slice(0,6);if(K.length>1)return{t:"هاي الكتب اللي لقيتها، وكلها تحميل مجاني:",l:K.map(function(y){return{t:y.x.t.replace(/ مترجم.*$/,""),u:y.x.u,s:"PDF"}}),b:[{t:"مكتبة التمريض كاملة",u:"27350/"}],doc:K[0].x.id}}
 if(/اتواصل معكم|رقمكم|رقم الواتس|كيف اطلب|اطلب منكم|واتسابكم|ادفع|طرق الدفع/.test(n))return{t:/دفع/.test(n)?"الدفع ببنك فلسطين أو محفظة PalPay أو جوال باي، والتفاصيل بتوصلك على واتساب بعد تأكيد الطلب.":"بتقدر تتواصل معنا على واتساب مباشرة.",b:[{t:"واتساب",w:1},{t:"طرق التواصل",u:"contact/"}]};
 if(/مساعد/.test(n)&&F.ts.every(function(t){return/^(مساعد|نازح|اسر|عايل|عايلات|غزه|نقدي|نقد|غذايي|مالي|ماليه|عيني|عاجل|تسجيل|سجل|اسجل|كاش)$/.test(t)})){var A=D.filter(function(y){return y.k==="aid"&&ok(y)}),dq=/نازح/.test(n);A.sort(function(a,b){function v(y){return(dq&&(y.f||[]).indexOf("displaced")>-1?3:0)+((y.f||[]).indexOf("family")>-1?2:0)+(/نقد|مال|كاش/.test(n)&&/نقد/.test(nz(y.t))?3:0)}return v(b)-v(a)||(b.d||"").localeCompare(a.d||"")});
  return{t:"هاي روابط التسجيل الموجودة عنا. افتح كل صفحة واقرأ مين بيستفيد قبل ما تعبّي:",l:A.slice(0,6).map(function(y){return item(y)}),b:[{t:"هل أستحق؟",u:"eligibility/"},{t:"كل المساعدات",u:"aid/"}],n:"التسجيل مجاني، ولا تدفع لحدا مقابله."}}
 if(!F.ts.length){if(cx.doc&&BY[cx.doc]&&ks.length)return doc(BY[cx.doc],ks,[]);return ks.length?{t:"عن أي موضوع بتسأل؟ اكتبلي اسم المنحة أو المؤسسة أو الشريحة.",c:START}:none(q)}
 var r=F.r,a=r[0];if(!a||!(a.c>=.6&&a.top&&a.g>=.55))return none(q);
 var near=r.slice(1).filter(function(y){return y.s>a.s*.5&&y.c>=.6&&y.top}).slice(0,3).map(function(y){return y.x});
 return doc(a.x,ks,F.ts,near)}
W.AskEngine={init:init,answer:answer,find:find};
if(typeof document==="undefined"||!document.currentScript)return;
/* الواجهة */
var d=document,me=d.currentScript,root=d.body.getAttribute("data-root")||"",wa=me.getAttribute("data-w"),src=me.getAttribute("data-d"),IC={chat:me.getAttribute("data-ic")},fab=d.getElementById("askb"),dlg,log,inp,cx={},H=[],loaded=false;
if(!fab)return;fab.hidden=false;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function save(){try{sessionStorage.setItem("ask",JSON.stringify({h:H.slice(-16),c:cx}))}catch(e){}}
function lines(t){var L=t.split("\n"),o="",ul=0,n=0;L.forEach(function(l){if(n>=9)return;n++;var m=l.match(/^(-|\d+\.)\s+(.*)$/);if(m){var k=m[1]==="-"?"ul":"ol";if(ul!==k){if(ul)o+="</"+ul+">";o+="<"+k+">";ul=k}o+="<li>"+esc(m[2])+"</li>"}else{if(ul){o+="</"+ul+">";ul=0}o+="<p>"+esc(l)+"</p>"}});if(ul)o+="</"+ul+">";return o+(L.length>9?'<p class="am">وفي كمان بالصفحة...</p>':"")}
function btn(b){var h=b.w?"https://wa.me/"+wa+(b.q?"?text="+encodeURIComponent("مرحباً، أريد الاستفسار عن: "+b.q):""):b.x||root+b.u;return'<a class="ab'+(b.w?" w":"")+'" href="'+esc(h)+'"'+(b.w||/^http/.test(b.x||"")?' target="_blank" rel="noopener"':"")+">"+esc(b.t)+"</a>"}
function list(l){return'<div class="al">'+l.map(function(i){return'<a href="'+esc(root+i.u)+'"><b>'+esc(i.t)+"</b>"+(i.s?"<small>"+esc(i.s)+"</small>":"")+"</a>"}).join("")+"</div>"}
function bot(r){return(r.h?"<h3>"+esc(r.h)+"</h3>":"")+(r.warn?'<p class="aw">'+esc(r.warn)+"</p>":"")+(r.t?r.t.split("\n\n").map(function(p){return"<p>"+esc(p)+"</p>"}).join(""):"")+(r.s?'<div class="as">'+(r.s[0]?"<h4>"+esc(r.s[0])+"</h4>":"")+lines(r.s[1])+"</div>":"")+(r.l?list(r.l):"")+(r.b&&r.b.length?'<div class="abs">'+r.b.map(btn).join("")+"</div>":"")+(r.m?'<p class="am">ممكن قصدك:</p>'+list(r.m):"")+(r.n?'<p class="am">'+esc(r.n)+"</p>":"")+(r.c&&r.c.length?'<div class="ac">'+r.c.map(function(c){return'<button type="button" class="chip" data-q="'+esc(c)+'">'+esc(c)+"</button>"}).join("")+"</div>":"")}
function add(w,html){var e=d.createElement("div");e.className="m "+w;e.innerHTML=html;log.appendChild(e);var last=w==="b"&&e.previousElementSibling;log.scrollTop=(last||e).offsetTop-log.offsetTop-8;return e}
function data(cb,er){if(loaded)return cb();var s=d.createElement("script");s.src=root+src;s.onload=function(){init(W.ASK);loaded=true;cb()};s.onerror=function(){s.remove();er()};d.head.appendChild(s)}
function send(q){q=q.trim().slice(0,200);if(!q)return;log.querySelectorAll(".ac").forEach(function(x){x.remove()});add("u",esc(q));H.push(["u",q]);inp.value="";var w=add("b wait",'<span class="dots" role="status" aria-label="لحظة"><i></i><i></i><i></i></span>');
 data(function(){var r=answer(q,cx);w.remove();if(!r)return;if(r.doc)cx.doc=r.doc;var h=bot(r);add("b",h);H.push(["b",h]);save()},function(){w.remove();add("b","<p>ما قدرت أحمّل المعلومات. تأكد من الإنترنت وابعت سؤالك مرة ثانية.</p>")})}
function build(){dlg=d.createElement("dialog");dlg.className="ask";dlg.setAttribute("aria-label","مساعد أبو إياد");
 dlg.innerHTML='<div class="ah"><img src="'+root+'assets/mark.webp" alt="" width="40" height="40"><div><b>مساعد أبو إياد</b><small>بجاوب من صفحات الموقع</small></div><button type="button" class="ax" aria-label="إغلاق">'+me.getAttribute("data-x")+'</button></div><div class="lg" aria-live="polite"></div><form class="af"><input type="text" enterkeyhint="send" autocomplete="off" maxlength="200" placeholder="اكتب سؤالك" aria-label="سؤالك"><button type="submit" aria-label="ابعت">'+me.getAttribute("data-s")+"</button></form>";
 d.body.appendChild(dlg);log=dlg.querySelector(".lg");inp=dlg.querySelector("input");
 dlg.querySelector("form").addEventListener("submit",function(e){e.preventDefault();send(inp.value)});
 dlg.querySelector(".ax").addEventListener("click",close);
 dlg.addEventListener("click",function(e){if(e.target===dlg)close();var c=e.target.closest("[data-q]");if(c)send(c.getAttribute("data-q"))});
 dlg.addEventListener("close",function(){d.documentElement.classList.remove("asking");if(history.state&&history.state.ask)history.back();fab.focus({preventScroll:true})});
 try{var s=JSON.parse(sessionStorage.getItem("ask"));if(s){H=s.h||[];cx=s.c||{}}}catch(e){}
 add("b",bot({t:"أهلاً 👋 اسألني عن المساعدات أو المنح أو الشرائح أو كتب التمريض، وبجيبلك الجواب من الموقع.",c:H.length?null:START}));
 H.forEach(function(m){add(m[0],m[0]==="u"?esc(m[1]):m[1])})}
function open(){if(!dlg)build();if(dlg.open)return;dlg.showModal();d.documentElement.classList.add("asking");history.pushState({ask:1},"");log.scrollTop=log.scrollHeight;if(matchMedia("(hover:hover)").matches)inp.focus();else dlg.querySelector(".ax").blur();data(function(){},function(){})}
function close(){if(dlg&&dlg.open)dlg.close()}
W.addEventListener("popstate",function(){if(dlg&&dlg.open)dlg.close()});
fab.addEventListener("click",open);
d.addEventListener("click",function(e){var a=e.target.closest("[data-ask]");if(a){e.preventDefault();var o=d.getElementById("ov");if(o&&getComputedStyle(o).pointerEvents!=="none")o.click();setTimeout(open,60)}});
var t=0;W.addEventListener("scroll",function(){if(t)return;t=1;requestAnimationFrame(function(){t=0;fab.classList.toggle("mini",W.scrollY>240)})},{passive:true});
})();
