(function(){"use strict";
var d=document,root=d.body.getAttribute("data-root")||"/",$=function(s,p){return(p||d).querySelector(s)},$$=function(s,p){return[].slice.call((p||d).querySelectorAll(s))};
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function num(x){var v=parseFloat(String(x.value).replace(",","."));return isFinite(v)?v:null}
function fx(n,k){return String(+n.toFixed(k))}
function dayStr(t){return t.getFullYear()+"-"+("0"+(t.getMonth()+1)).slice(-2)+"-"+("0"+t.getDate()).slice(-2)}
var today=dayStr(new Date());
function diff(a){var p=a.split("-"),q=today.split("-");return Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(q[0],q[1]-1,q[2]))/864e5)}
function minus(a,n){var p=a.split("-"),t=new Date(Date.UTC(p[0],p[1]-1,p[2]-n));return t.toISOString().slice(0,10)}
/* ===== الإشعارات ===== */
var FN=($("#alf")||{dataset:{}}).dataset.fn||(window.SB&&window.SB.u?window.SB.u+"/functions/v1/push":"https://qejwxxugipekrgdlfedl.supabase.co/functions/v1/push");
var can="serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;
function call(b){return fetch(FN,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"x");return j})})}
function kput(k,v){return caches.open("kv").then(function(c){return c.put("/__kv/"+k,new Response(JSON.stringify(v)))})}
function kget(k,f){return caches.open("kv").then(function(c){return c.match("/__kv/"+k)}).then(function(r){return r?r.json():f}).catch(function(){return f})}
function b64(s){var p=atob((s+"===".slice((s.length+3)%4)).replace(/-/g,"+").replace(/_/g,"/")),a=new Uint8Array(p.length);for(var i=0;i<p.length;i++)a[i]=p.charCodeAt(i);return a}
function reg(){return navigator.serviceWorker.register("/sw.js").then(function(){return navigator.serviceWorker.ready})}
function current(){return can?navigator.serviceWorker.getRegistration().then(function(r){return r?r.pushManager.getSubscription():null}):Promise.resolve(null)}
function subscribe(tp){return Notification.requestPermission().then(function(p){if(p!=="granted")throw new Error("denied");return Promise.all([reg(),call({action:"key"})])}).then(function(a){return a[0].pushManager.getSubscription().then(function(s){return s||a[0].pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(a[1].key)})})}).then(function(s){return call({action:"sub",ep:s.endpoint,topics:tp}).then(function(){return kput("topics",tp)}).then(function(){return fetch(root+"assets/push.json").then(function(r){return r.json()}).then(function(j){return kget("seen",null).then(function(o){return o?0:kput("seen",j.p.map(function(p){return p.i}))})}).catch(function(){})}).then(function(){return s})})}
function why(e){return e.message==="denied"?"الإشعارات ممنوعة لهاد الموقع. فعّلها من إعدادات المتصفح، وبعدها جرّب من جديد.":"ما زبط التفعيل. اتأكد من النت وجرّب كمان مرة."}
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
var af=$("#alf");if(af){var am=$("#alm"),ao=$("#aloff"),ab=$("[type=submit]",af);
if(!can){ab.disabled=true;am.textContent=ios?"على الآيفون لازم تثبّت الموقع على الشاشة الرئيسية أول، وبعدها افتحه من هناك وفعّل التنبيهات.":"متصفحك ما بيدعم التنبيهات. جرّب Chrome."}
else current().then(function(s){if(!s)return;ao.hidden=false;$("span",ab).textContent="احفظ المواضيع";kget("topics",[]).then(function(t){$$("[name=t]",af).forEach(function(c){c.checked=t.indexOf(c.value)>-1})});am.textContent="التنبيهات شغالة على هاد الجوال."});
af.onsubmit=function(e){e.preventDefault();var t=$$("[name=t]:checked",af).map(function(c){return c.value});if(!t.length){am.textContent="اختار موضوع واحد على الأقل.";return}ab.disabled=true;am.textContent="لحظة...";subscribe(t).then(function(){am.textContent="تم. بيوصلك إشعار أول ما ينزل إشي جديد.";ao.hidden=false;$("span",ab).textContent="احفظ المواضيع"},function(x){am.textContent=why(x)}).then(function(){ab.disabled=false})};
ao.onclick=function(){current().then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return call({action:"off",ep:ep}).catch(function(){})})}).then(function(){return kput("rem",[])}).then(function(){am.textContent="وقفت التنبيهات.";ao.hidden=true;$("span",ab).textContent="فعّل التنبيهات"})}}
/* ===== مواعيد المنح ===== */
var gd=$$(".gd");if(gd.length){
gd.forEach(function(g){var o=g.dataset.o,c=g.dataset.c,n=$(".gdn b",g),s=$(".gdn small",g),wait=o&&diff(o)>0,k=wait?diff(o):diff(c);if(diff(c)<0){g.hidden=true;return}
n.textContent=k;s.textContent=(k===1?"يوم":k===2?"يومين":k>2&&k<11?"أيام":"يوم")+(wait?(g.dataset.x?" (متوقع) وبتفتح":" وبتفتح"):" على الإغلاق");if(k===0){n.textContent="اليوم";s.textContent=wait?"بتفتح":"آخر يوم"}if(!wait&&k<=7)g.classList.add("hot");
var b=$("[data-rem]",g),lab=$("span",b);
function gcal(){var a=d.createElement("a"),t=c.replace(/-/g,""),nx=minus(c,-1).replace(/-/g,"");a.className="btn alt";a.target="_blank";a.rel="noopener";a.href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent("آخر موعد: "+g.dataset.t)+"&dates="+t+"/"+nx+"&details="+encodeURIComponent("https://abuiyad1.com/"+g.dataset.i+"/");a.textContent="ضيفها لتقويم جوالك";if(!$("a.btn",b.parentNode))b.parentNode.appendChild(a)}
if(!can){b.hidden=true;gcal();return}
function on(v){b.setAttribute("aria-pressed",v);lab.textContent=v?"التذكير مفعّل، اضغط لإلغائه":wait?"ذكّرني لما تفتح وقبل ما تسكر":"ذكّرني قبل ما تسكر"}
kget("rem",[]).then(function(r){on(r.some(function(x){return x.i==g.dataset.i}))});
b.onclick=function(){var was=b.getAttribute("aria-pressed")==="true";b.disabled=true;lab.textContent="لحظة...";
var ds=was?[]:[minus(c,7),minus(c,2)].concat(wait&&!g.dataset.x?[o]:[]).filter(function(x){return x>today}).sort();if(!was&&!ds.length)ds=[minus(today,-1)].filter(function(x){return x<=c});
if(!was&&!ds.length){lab.textContent="اليوم آخر يوم، قدّم هلأ";return}
current().then(function(s){return s||subscribe([])}).then(function(s){return call({action:"remind",ep:s.endpoint,page:+g.dataset.i,days:ds}).then(function(j){if(!j.ok)throw new Error("x");return kget("rem",[])}).then(function(r){r=r.filter(function(x){return x.i!=g.dataset.i});if(!was)r.push({i:+g.dataset.i,t:g.dataset.t,c:c,d:ds});return kput("rem",r)})}).then(function(){on(!was)},function(e){lab.textContent=e.message==="denied"?"الإشعارات ممنوعة بمتصفحك":"ما زبط، جرّب كمان مرة";gcal()}).then(function(){b.disabled=false})}})}
/* ===== التبويبات ===== */
$$(".xtabs").forEach(function(n){var bs=$$("button",n);bs.forEach(function(b){b.onclick=function(){bs.forEach(function(x){var on=x===b;x.setAttribute("aria-selected",on);$("#"+x.dataset.tab).hidden=!on});b.scrollIntoView({block:"nearest",inline:"center"})}});var h=location.hash.slice(1);bs.forEach(function(b){if(b.dataset.tab===h)b.click()})});
/* ===== الحاسبات ===== */
function rows(box,add,defs,ph,out,key){
function row(v){var r=el("div","rw");[["text",ph[0]],["number",ph[1]],["number",ph[2]]].forEach(function(p,i){var x=el("input");x.type=p[0];x.setAttribute("aria-label",p[1]);if(i){x.inputMode="decimal";x.min=0;x.step="any"}else{x.placeholder=ph[0];x.maxLength=40}x.value=v[i]||"";r.appendChild(x)});var b=el("button","","×");b.type="button";b.setAttribute("aria-label","شيل السطر");b.onclick=function(){r.remove();calc()};r.appendChild(b);box.appendChild(r)}
var h=el("div","rw rwh");ph.concat([""]).forEach(function(x){h.appendChild(el("span","",x))});box.appendChild(h);
(ls(key)||defs).forEach(row);
function data(){return $$(".rw:not(.rwh)",box).map(function(r){var i=$$("input",r);return{n:i[0].value,a:num(i[1]),b:num(i[2]),raw:i.map(function(x){return x.value})}})}
function calc(){var x=data();ls(key,x.map(function(y){return y.raw}));out(x)}box.oninput=calc;add.onclick=function(){row(["","",key==="calc_taw"?"100":"3"]);var l=box.lastElementChild;$("input",l).focus()};calc();return calc}
var tr=$("#tawr");if(tr){rows(tr,$("#tawa"),["اللغة العربية","اللغة الإنجليزية","الرياضيات","التربية الإسلامية","","",""].map(function(n){return[n,"","100"]}),["المبحث","علامتك","من"],function(x){var o=$("#tawo"),s=0,m=0,bad=0,c=0;x.forEach(function(y){if(y.a==null)return;if(!y.b||y.a>y.b||y.a<0){bad=1;return}s+=y.a;m+=y.b;c++});o.textContent="";if(bad){o.textContent="في علامة أكبر من العظمى. راجع الأرقام.";return}if(!m)return;var p=s/m*100;o.appendChild(el("b","",fx(p,2)+"%"));o.appendChild(d.createTextNode("مجموعك "+fx(s,2)+" من "+fx(m,2)+"، على "+c+(c>2&&c<11?" مباحث":" مبحث")));var a=$("#una");if(a&&!a.dataset.t){a.value=fx(p,1);un()}},"calc_taw");
var U=JSON.parse($("#undata").textContent),ub=$("#unb"),ua=$("#una"),uo=$("#uno");
var need=function(r,b){var f=r[3],k=b==="تكنولوجي"?"تكنولوج":b,all=/جميع|كل الأفرع/.test(f),i=f.indexOf(k);if(i<0&&!all)return null;var m=i>-1&&f.slice(i).match(/^[^\/،,(]*\((\d+)/);if(m)return+m[1];var n=(r[4].match(/\d+(?:\.\d+)?/g)||[]).map(Number);if(!n.length)return null;return/\(/.test(f)&&i<0?Math.max.apply(0,n):n[0]};
var un=function(){var v=num(ua);uo.textContent="";if(v==null)return;if(v<0||v>100){uo.textContent="المعدل من 0 لـ 100.";return}var l=U.map(function(r){return{r:r,n:need(r,ub.value)}}).filter(function(x){return x.n!=null&&x.n<=v}).sort(function(a,b){return b.n-a.n});
uo.appendChild(el("p","",l.length?"لقينا "+l.length+" خيار، من الأعلى معدلاً:":"ما لقينا تخصص بهالمعدل بجداولنا. اسأل عن الدبلوم المتوسط أو جامعة القدس المفتوحة."));var u=el("ul","unr");l.forEach(function(x){var li=el("li"),a=el("a","",x.r[1]);a.href=root+x.r[0]+"/";li.appendChild(el("b","",x.r[2]));li.appendChild(a);li.appendChild(el("small","","، المعدل المطلوب "+x.r[4]+"، الفروع: "+x.r[3]+"، سعر الساعة "+x.r[5]+" دينار"));u.appendChild(li)});uo.appendChild(u)};
ub.onchange=un;ua.oninput=function(){ua.dataset.t=1;un()};un();
var go=$("#gpo"),gh=$("#gph"),gc=rows($("#gpar"),$("#gpaa"),[["","",""],["","",""],["","",""],["","",""],["","",""]],["المادة","العلامة","الساعات"],function(x){var o=$("#gpao"),s=0,h=0,bad=0;x.forEach(function(y){if(y.a==null||y.b==null)return;if(y.a>100||y.a<0||y.b<=0){bad=1;return}s+=y.a*y.b;h+=y.b});o.textContent="";if(bad){o.textContent="العلامة من 0 لـ 100، والساعات أكبر من صفر.";return}if(!h)return;var p=s/h,oa=num(go),oh=num(gh);o.appendChild(el("b","",fx(p,2)+"%"));var t="معدل الفصل على "+fx(h,1)+" ساعة";if(oa!=null&&oh>0&&oa<=100)t+=". التراكمي الجديد: "+fx((oa*oh+s)/(oh+h),2)+"%";o.appendChild(d.createTextNode(t))},"calc_gpa");go.oninput=gh.oninput=gc}
$$("[data-f]").forEach(function(s){s.oninput=function(){var i=$$("input,select",s).map(num),o=$(".xo",s),k=s.dataset.f;o.textContent="";if(i.some(function(x){return x==null||x<=0}))return;var big=function(t,x){o.appendChild(el("b","",t));o.appendChild(d.createTextNode(x))};
if(k==="d1"){var q=i[0]/i[1]*i[2];big(fx(q,2),"("+i[0]+" ÷ "+i[1]+") × "+i[2]+" = "+fx(q,3))}
else if(k==="d2"){var t=i[0]*i[1];big(fx(t/i[2],2)+" mg بكل جرعة",i[0]+" × "+i[1]+" = "+fx(t,2)+" mg باليوم، ÷ "+i[2]+" جرعات")}
else{big(fx(i[0]/i[1],1)+" mL/hr",Math.round(i[0]*i[2]/(i[1]*60))+" نقطة بالدقيقة: ("+i[0]+" × "+i[2]+") ÷ ("+i[1]+" × 60)")}}});
/* ===== اختبارات التمريض ===== */
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
var best=ls("nq")||{};$$(".nql li").forEach(function(l){var v=best[l.dataset.q];if(v){l.className="ok";$("small",l).textContent="أحسن نتيجة "+v+"%"}});
var nq=$("#nq");if(nq)(function(){var Q=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(nq.dataset.d),function(c){return c.charCodeAt(0)}))),set,i,ok,bad;
function start(l){set=mix(l);i=0;ok=0;bad=[];show()}
function show(){nq.textContent="";var q=set[i],p=el("div","nqp"),b=el("i"),u=el("u");u.style.width=i/set.length*100+"%";b.appendChild(u);p.appendChild(el("span","","سؤال "+(i+1)+" من "+set.length));p.appendChild(b);nq.appendChild(p);var h=el("h2","",q[0]);h.tabIndex=-1;nq.appendChild(h);var o=el("div","nqo");
mix(q.slice(1,5)).forEach(function(a){var x=el("button","",a);x.type="button";x.dir="auto";x.onclick=function(){var r=a===q[1];if(r)ok++;else bad.push(q);$$("button",o).forEach(function(y){y.disabled=true;if(y.textContent===q[1])y.className="r"});if(!r)x.className="w";var e=el("div","nqx");e.setAttribute("role","status");e.appendChild(el("b","",r?"صح":"غلط، الجواب: "+q[1]));e.appendChild(d.createTextNode(q[5]));if(q[6])e.appendChild(el("p","",q[6]));nq.appendChild(e);var n=el("button","btn",i+1<set.length?"السؤال الجاي":"شوف النتيجة");n.type="button";n.onclick=function(){i++;i<set.length?show():end();nq.scrollIntoView({block:"start"})};nq.appendChild(n);n.focus({preventScroll:true});n.scrollIntoView({block:"nearest"})};o.appendChild(x)});nq.appendChild(o);if(i)h.focus({preventScroll:true})}
function end(){var full=set.length===Q.length,p=Math.round(ok/set.length*100);if(full&&p>(best[nq.dataset.q]||0)){best[nq.dataset.q]=p;ls("nq",best)}nq.textContent="";var s=el("div","nqs");s.appendChild(el("b","",ok+" / "+set.length));s.appendChild(d.createTextNode(p>=85?"ممتاز، الفصل معك.":p>=60?"منيح. راجع اللي غلطت فيه وعيد.":"ارجع للفصل اقرأه مرة ثانية، وبعدها عيد."));nq.appendChild(s);
if(bad.length){var u=el("ul","nqw"),bb=bad.slice();bb.forEach(function(q){var l=el("li");l.appendChild(el("b","",q[0]));l.appendChild(el("br"));l.appendChild(d.createTextNode("الجواب: "+q[1]+". "+q[5]));if(q[6])l.appendChild(el("p","",q[6]));u.appendChild(l)});nq.appendChild(u);var r=el("button","btn","عيد اللي غلطت فيهم بس");r.type="button";r.onclick=function(){start(bb)};nq.appendChild(r)}var a=el("button","btn","عيد الاختبار كامل");a.type="button";a.onclick=function(){start(Q)};nq.appendChild(a)}
start(Q)})();
/* ===== بدون نت ===== */
var of=$("#offl");if(of&&"caches"in window){caches.open("pages-1").then(function(c){return c.keys().then(function(k){return Promise.all(k.reverse().slice(0,60).map(function(r){return c.match(r).then(function(x){return x.text()}).then(function(t){var m=/<title>([^<]*)/.exec(t),e=el("textarea");e.innerHTML=m?m[1]:"";return[new URL(r.url).pathname,e.value.split(" | ")[0]]})}))})}).then(function(l){of.textContent="";l=l.filter(function(x){return x[0]!=="/offline/"});if(!l.length){of.appendChild(el("p","","ما في صفحات محفوظة لسا. الصفحات اللي بتفتحها وفي نت بتنحفظ لحالها."));return}var u=el("ul","nql");l.forEach(function(x){var i=el("li"),a=el("a");a.href=x[0];a.appendChild(el("b","",x[1]||x[0]));i.appendChild(a);u.appendChild(i)});of.appendChild(u)}).catch(function(){of.textContent=""})}
var orr=$("#offr");if(orr)orr.onclick=function(){location.reload()};
/* ===== التثبيت ===== */
var ib=$("#inst"),im=$("#instm");if(ib){if(matchMedia("(display-mode:standalone)").matches||navigator.standalone)im.textContent="التطبيق مثبّت عندك.";var rdy=function(){if(window.AIP)ib.hidden=false};rdy();addEventListener("aip",rdy);ib.onclick=function(){var p=window.AIP;if(!p)return;p.prompt();p.userChoice.then(function(c){window.AIP=null;ib.hidden=true;im.textContent=c.outcome==="accepted"?"تم، بتلاقيه على شاشة جوالك.":"بتقدر تثبّته بأي وقت من هون."})}}
})();
