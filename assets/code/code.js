(function(){"use strict";
var d=document,root=d.body.getAttribute("data-root")||"/",$=function(s,p){return(p||d).querySelector(s)},$$=function(s,p){return[].slice.call((p||d).querySelectorAll(s))};
var P={};try{P=JSON.parse(localStorage.getItem("code_ok"))||{}}catch(e){}
function done(t){return P[t]||[]}function save(){try{localStorage.setItem("code_ok",JSON.stringify(P))}catch(e){}}
function flash(b,t){if(b.dataset.o)return;b.dataset.o=b.innerHTML;b.textContent=t;setTimeout(function(){b.innerHTML=b.dataset.o;delete b.dataset.o},1600)}
/* التقدم */
$$(".ct[data-t]").forEach(function(a){var n=done(a.dataset.t).length;if(!n)return;var b=$(".cpb",a);b.hidden=false;$("u",b).style.width=Math.min(100,n/a.dataset.n*100)+"%";$("em",a).textContent="خلصت "+n+" من "+a.dataset.n});
$$(".cgo").forEach(function(g){var t=g.dataset.t,N=+g.dataset.n,x=done(t);if(!x.length)return;var nx=1;while(x.indexOf(nx)>-1)nx++;var a=$("a",g);if(nx<=N){a.href=a.href.replace(/\d+\/$/,nx+"/");$("span",a).textContent="كمّل من الدرس "+nx}else $("span",a).textContent="خلصت المسار، ارجع راجع";var p=$("p",g);p.hidden=false;$("span",p).textContent="خلصت "+x.length+" من "+N;$("u",p).style.width=Math.min(100,x.length/N*100)+"%"});
$$(".ctl").forEach(function(s){var x=done(s.dataset.t);$$("li",s).forEach(function(l){var i=+l.dataset.i,c=$(".cln",l);if(x.indexOf(i)>-1){l.className="ok";$("small",l).textContent+="، نجحت فيه"}else if(i>1&&x.indexOf(i-1)<0){l.className="lk";c.textContent="";c.appendChild($("#clk").content.cloneNode(true));$("small",l).textContent+="، مقفول"}})});
/* شهادة الحضور: بتنرسم على جوال الطالب، واسمه ما بينبعت لحدا */
var cg=$(".cgo[data-nm]");if(cg&&done(cg.dataset.t).length>=+cg.dataset.n)(function(){
var w=d.createElement("section"),h=d.createElement("h2"),f=d.createElement("form"),i=d.createElement("input"),b=d.createElement("button"),o=d.createElement("div");w.className="ccert";h.textContent="مبروك، خلصت المسار. خذ شهادتك";i.placeholder="اسمك مثل ما بدك يظهر";i.maxLength=40;i.required=true;i.setAttribute("aria-label","اسمك على الشهادة");b.className="btn";b.textContent="اعمل الشهادة";f.appendChild(i);f.appendChild(b);w.appendChild(h);w.appendChild(f);w.appendChild(o);cg.after(w);
f.onsubmit=function(e){e.preventDefault();var nm=i.value.trim();if(!nm)return;var F='"IBM Plex Sans Arabic",Tahoma,sans-serif',c=d.createElement("canvas"),x=c.getContext("2d");c.width=1600;c.height=1130;
var im=new Image();im.onload=im.onerror=function(){(d.fonts?Promise.all([d.fonts.load("700 60px "+F,"شهادة"),d.fonts.load("400 40px "+F,"شهادة")]):Promise.resolve()).catch(function(){}).then(function(){
x.fillStyle="#0d1b33";x.fillRect(0,0,1600,1130);x.fillStyle="#fff";x.fillRect(46,46,1508,1038);x.fillStyle="#0b57d0";x.fillRect(46,46,1508,20);x.direction="rtl";x.textAlign="center";
if(im.naturalWidth)x.drawImage(im,745,112,110,110);
var T=function(t,y,z,k,col){x.font=k+" "+z+"px "+F;x.fillStyle=col;while(x.measureText(t).width>1340&&z>24){z-=2;x.font=k+" "+z+"px "+F}x.fillText(t,800,y)};
T("شهادة حضور",330,84,700,"#0d1b33");T("تشهد منصة أبو إياد الرقمية أن",420,38,400,"#44536b");T(nm,540,92,700,"#0b57d0");T("حضر كل دروس مسار «"+cg.dataset.nm+"» واجتاز اختباراتها",650,42,400,"#13213a");T("عدد الدروس: "+cg.dataset.n,720,38,400,"#13213a");
var n=new Date();T(n.getDate()+"/"+(n.getMonth()+1)+"/"+n.getFullYear(),820,38,700,"#13213a");T("شهادة حضور من موقع تعليمي مستقل، وليست شهادة معتمدة من جهة رسمية",960,30,400,"#5a6880");T("abuiyad1.com/code",1020,34,700,"#0b57d0");
c.toBlob(function(bl){var u=URL.createObjectURL(bl),g=d.createElement("img"),a=d.createElement("a"),fl=new File([bl],"abuiyad1-certificate.png",{type:"image/png"});o.textContent="";g.src=u;g.alt="شهادة حضور باسم "+nm;g.width=1600;g.height=1130;a.href=u;a.download=fl.name;a.className="btn";a.textContent="نزّل الشهادة";o.appendChild(g);o.appendChild(a);if(navigator.canShare&&navigator.canShare({files:[fl]})){var s=d.createElement("button");s.type="button";s.className="btn alt";s.textContent="شاركها";s.onclick=function(){navigator.share({files:[fl],text:"خلصت مسار "+cg.dataset.nm+" على منصة أبو إياد: https://abuiyad1.com/code/"}).catch(function(){})};o.appendChild(s)}},"image/png")})};im.src=root+"assets/mark.webp"}})();
/* الواجهة */
var hn=$("#chn");if(hn)hn.oninput=function(){$$("[data-o]").forEach(function(b){b.textContent=hn.value.trim()||"..."})};
/* الدرس: الفيديو ثم الاختبار ثم الدرس الجاي. الفيديو ما بينزل إلا بعد الضغط */
var L=$(".cl");if(L)(function(){
var t=L.dataset.t,n=+L.dataset.i,bx=$(".cv1"),vb=$("[data-v]"),v=vb.dataset.v,m=bx.dataset.d.split(":"),D=m[0]*60+ +m[1],wp=$(".cwp"),qb=$(".cqb"),ql=$(".cql"),nx=$(".cnx .nx"),NEED=.85,STEP=5;
var passed=function(i){return done(t).indexOf(i)>-1},open=passed(n)||n===1||passed(n-1);
function msg(x,go){var p=$("p",wp);p.textContent=x+" ";if(go){var a=d.createElement("a");a.href="#quiz";a.textContent="حل الاختبار";p.appendChild(a)}}
function lockNext(on){if(!nx)return;if(on){nx.dataset.h=nx.getAttribute("href");nx.removeAttribute("href");nx.setAttribute("aria-disabled","true");nx.classList.add("off");$("small",nx).dataset.o=$("small",nx).textContent;$("small",nx).textContent="مقفول لحد ما تنجح بالاختبار"}else if(nx.dataset.h){nx.href=nx.dataset.h;nx.removeAttribute("aria-disabled");nx.classList.remove("off");$("small",nx).textContent=$("small",nx).dataset.o}}
if(!passed(n))lockNext(true);
if(!open){var k=d.createElement("div");k.className="clk";k.appendChild($("#clk").content.cloneNode(true));var s=d.createElement("span");s.textContent="هاد الفيديو مقفول. خلص الدرس "+(n-1)+" وانجح باختباره.";var a=d.createElement("a"),go=1;while(passed(go))go++;a.href="../"+go+"/";a.textContent="روح للدرس "+go;k.appendChild(s);k.appendChild(a);bx.textContent="";bx.appendChild(k);wp.hidden=true;$("span",ql).textContent="الاختبار مقفول لحد ما تخلص الدرس اللي قبله.";return}
/* كم حضر: بنعلّم كل 5 ثواني انعرضت فعلاً، فالتقديم لآخر الفيديو ما بيحسب */
var W={};try{W=JSON.parse(localStorage.getItem("code_w"))||{}}catch(e){}
var seen=W[v]||[],last=0,ready=false,qon=false;
function total(){return Math.max(1,Math.floor(D/STEP))}
function bar(){var r=Math.min(1,seen.length/total()/NEED);$("u",wp).style.width=(qon?100:Math.round(r*100))+"%";return r}
function mark(x){var b=Math.floor(x/STEP);if(b>=total()||seen.indexOf(b)>-1)return;seen.push(b);W[v]=seen;try{localStorage.setItem("code_w",JSON.stringify(W))}catch(e){}if(bar()>=1)quiz()}
function quiz(why){if(qon)return;qon=true;bar();if(passed(n)){msg("نجحت بهاد الدرس.");ql.hidden=true;qb.hidden=false;qb.innerHTML='<p class="cqr">نجحت بالاختبار. الدرس الجاي مفتوح.</p>';return}msg(why||"خلصت الفيديو.",true);ql.hidden=true;qb.hidden=false;draw()}
function mix(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function draw(){var Q=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(L.dataset.q),function(c){return c.charCodeAt(0)}))),f=d.createElement("form");
mix(Q).forEach(function(q,i){var s=d.createElement("fieldset"),g=d.createElement("legend");g.textContent=(i+1)+". "+q[0];s.appendChild(g);mix(q.slice(1)).forEach(function(o){var l=d.createElement("label"),r=d.createElement("input"),x=d.createElement("span");r.type="radio";r.name="q"+i;r.value=o;x.dir="auto";x.textContent=o;l.appendChild(r);l.appendChild(x);s.appendChild(l)});s.onchange=function(){s.className=""};f.appendChild(s)});
var b=d.createElement("button"),p=d.createElement("p");b.className="btn";b.textContent="صحّح الاختبار";p.className="cqr";p.setAttribute("role","status");f.appendChild(b);f.appendChild(p);qb.textContent="";qb.appendChild(f);
f.onsubmit=function(e){e.preventDefault();var ok=0,miss=0;$$("fieldset",f).forEach(function(s,i){var c=$("input:checked",s);if(!c){miss++;s.className="";return}var y=c.value===Q[i][1];s.className=y?"yes":"no";if(y)ok++});
if(miss){p.textContent="ضل "+(miss===1?"سؤال":miss===2?"سؤالين":miss+" أسئلة")+" بدون جواب.";return}
if(ok===Q.length){var x=done(t).slice();if(x.indexOf(n)<0)x.push(n);P[t]=x;save();lockNext(false);$$("input",f).forEach(function(i){i.disabled=true});b.remove();p.textContent="نجحت! "+(nx&&/\/\d+\/$/.test(nx.getAttribute("href"))?"الدرس الجاي انفتح.":"خلصت المسار كله.");msg("نجحت بهاد الدرس.")}
else p.textContent="صح "+ok+" من "+Q.length+". راجع الشرح وغيّر الأجوبة الغلط، وصحّح من جديد."}}
/* إذا المشغّل ما بلّغنا عن الوقت (نت ضعيف أو حجب)، منحسب الوقت وهو ظاهر على الشاشة */
var fb;function fallback(){if(fb||qon)return;var c=seen.length*STEP;fb=setInterval(function(){if(ready){clearInterval(fb);fb=0;return}if(!d.hidden){mark(c);c++}},1000)}
function play(){var f=d.createElement("iframe"),st=seen.length&&seen.length<total()*NEED?Math.max(0,Math.max.apply(0,seen)*STEP-2):0;f.id="cvf";
f.src="https://www.youtube-nocookie.com/embed/"+v+"?autoplay=1&rel=0&playsinline=1&hl=ar&enablejsapi=1&origin="+encodeURIComponent(location.origin)+(st?"&start="+st:"");
f.allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.title=vb.getAttribute("aria-label");vb.replaceWith(f);
var api=function(){var pl=new window.YT.Player(f,{events:{onReady:function(){setInterval(function(){try{if(pl.getPlayerState()!==1)return;var x=pl.getCurrentTime(),q=pl.getDuration();if(!(x>=0))return;ready=true;if(q>0)D=q;if(x>=last&&x-last<=5)for(var i=last;i<=x;i+=1)mark(i);mark(x);last=x}catch(e){}},1000)},onError:function(){ready=true;quiz("الفيديو مش متاح هلأ. اقرأ الشرح تحت، وبعدها")}}})};
if(window.YT&&window.YT.Player)api();else{window.onYouTubeIframeAPIReady=api;var s=d.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=fallback;d.head.appendChild(s)}
setTimeout(function(){if(!ready)fallback()},30000)}
vb.onclick=play;if(passed(n))quiz();else if(bar()>=1)quiz()})();
/* نسخ وتجربة */
function put(c,txt){var a=$("textarea",c);a.value=txt;a.rows=Math.min(18,Math.max(6,txt.split("\n").length+1))}
$$(".cb").forEach(function(f){var code=$("code",f).textContent,c=$("[data-cp]",f),r=$("[data-try]",f);
c.onclick=function(){var ok=function(){flash(c,"انتسخ")};if(navigator.clipboard)navigator.clipboard.writeText(code).then(ok,fb);else fb();function fb(){var a=d.createElement("textarea");a.value=code;d.body.appendChild(a);a.select();try{d.execCommand("copy");ok()}catch(e){}a.remove()}};
if(r)r.onclick=function(){var c=$(".ced");put(c,code);c.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});run(c)}});
/* بايثون (Skulpt) */
var sk;function load(u){return new Promise(function(a,b){var s=d.createElement("script");s.src=root+"assets/code/"+u;s.onload=a;s.onerror=b;d.head.appendChild(s)})}
function py(){return sk||(sk=load("skulpt.js").then(function(){return load("skulpt-stdlib.js")}).catch(function(e){sk=null;throw e}))}
var HP=[[/IndentationError|unindent|bad input/,"راجع المسافات بأول السطر، والأقواس، والنقطتين : بآخر سطر الشرط أو الدالة."],[/SyntaxError|EOF|bad token/,"في غلط بالكتابة. دوّر على قوس أو علامة تنصيص مش مسكّرة."],[/NameError/,"استخدمت اسم مش معرّف. راجع كتابته، والأحرف الكبيرة والصغيرة."],[/TypeError/,"خلطت نوعين، مثل نص مع رقم. حوّل بـ \u2066int()\u2069 أو \u2066str()\u2069."],[/ValueError/,"القيمة مش مناسبة، مثل تحويل كلمة لرقم."],[/ZeroDivision/,"ما بصير تقسم على صفر."],[/IndexError/,"طلبت عنصر أبعد من آخر القائمة. العد بيبدأ من صفر."],[/KeyError/,"المفتاح مش موجود بالقاموس."],[/TimeLimit|time limit/i,"الكود طوّل فوقفناه. غالباً الحلقة ما بتخلص."]];
var tk=0;
function out(pre,t){t.split("\n").forEach(function(x,i){var l=pre.lastElementChild;if(i||!l){l=d.createElement("div");l.dir="auto";pre.appendChild(l)}l.textContent+=x})}
function runpy(c,src){var o=$(".ceo",c),pre=d.createElement("pre"),me=++tk;o.innerHTML="";o.hidden=false;pre.textContent="لحظة، عم نجهّز بايثون...";o.appendChild(pre);
py().then(function(){if(me!==tk)return;pre.textContent="";var len=0,S=window.Sk;
S.configure({output:function(t){if(me!==tk)return;len+=t.length;if(len>20000)throw new S.builtin.RuntimeError("الناتج طويل كثير");out(pre,t);pre.scrollTop=1e6},read:function(x){if(!S.builtinFiles||S.builtinFiles.files[x]===undefined)throw"ما لقينا المكتبة "+x;return S.builtinFiles.files[x]},__future__:S.python3,execLimit:6000,yieldLimit:100,inputfunTakesPrompt:true,
inputfun:function(q){return new Promise(function(ok){out(pre,q||"");var f=d.createElement("form"),i=d.createElement("input"),b=d.createElement("button");i.setAttribute("aria-label",q||"اكتب الجواب");i.autocomplete="off";b.textContent="أدخل";f.appendChild(i);f.appendChild(b);o.appendChild(f);i.focus({preventScroll:true});f.onsubmit=function(e){e.preventDefault();var v=i.value;f.remove();out(pre,v+"\n");S.execStart=new Date();ok(v)}})}});
return S.misceval.asyncToPromise(function(){return S.importMainWithBody("<stdin>",false,src,true)}).then(function(){if(me===tk&&!pre.textContent)pre.textContent="اشتغل الكود، بس ما طبع شي. استخدم print عشان تشوف النتيجة."},function(e){if(me!==tk)return;var m=String(e.toString?e.toString():e).replace(/^.*?Error: /,function(x){return x}).replace(" on line ","، سطر "),s=d.createElement("div");s.className="er";s.dir="auto";s.textContent=m;pre.appendChild(s);HP.some(function(h){if(h[0].test(m)){var p=d.createElement("p");p.textContent=h[1];o.appendChild(p);return 1}})})},function(){pre.textContent="ما قدرنا ننزّل مشغّل بايثون. اتأكد من النت وجرّب مرة ثانية."})}
/* صفحات الويب: إطار معزول ما بيقدر يوصل لبيانات الموقع */
var LOG='<script>(function(){var b;function w(t,c){if(!b){b=document.createElement("div");b.setAttribute("style","font:15px/1.8 monospace;background:#f1f5fb;color:#13213a;padding:10px 12px;margin-top:12px;border-radius:8px;white-space:pre-wrap;direction:auto");(document.body||document.documentElement).appendChild(b)}var p=document.createElement("div");p.dir="auto";p.textContent=t;if(c)p.style.color="#a51616";b.appendChild(p)}var q=[],r=0;function a(t,c){r?w(t,c):q.push([t,c])}addEventListener("DOMContentLoaded",function(){r=1;q.forEach(function(x){w(x[0],x[1])})});console.log=function(){a([].map.call(arguments,function(x){return typeof x==="object"?JSON.stringify(x):String(x)}).join(" "))};onerror=function(m,u,l){a("خطأ: "+m,1)}})()<\/script>';
function runweb(c,src){var o=$(".ceo",c),f=d.createElement("iframe");o.innerHTML="";o.hidden=false;f.setAttribute("sandbox","allow-scripts allow-forms");f.title="نتيجة الكود";
var head=LOG+'<style>body{font:18px/1.7 "IBM Plex Sans Arabic",Tahoma,sans-serif;margin:14px}input,button{font:inherit}</style>';
f.srcdoc=/<head[^>]*>/i.test(src)?src.replace(/<head[^>]*>/i,function(m){return m+head}):'<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+head+"</head><body>"+src+"</body></html>";o.appendChild(f)}
function run(c){var s=$("textarea",c).value.replace(/\u00a0/g," ").replace(/\t/g,"    ");if(!s.trim()){var o=$(".ceo",c);o.hidden=false;o.innerHTML="<p>المحرر فاضي. اكتب كود أول.</p>";return}
if(c.dataset.l==="py")runpy(c,s.replace(/[\u201c\u201d]/g,'"').replace(/[\u2018\u2019]/g,"'"));else runweb(c,s)}
$$(".ced").forEach(function(c){var a=$("textarea",c),o0=a.value;
$("[data-run]",c).onclick=function(){run(c)};$("[data-rs]",c).onclick=function(){put(c,o0);$(".ceo",c).hidden=true;tk++};
function ins(t){a.focus({preventScroll:true});var s=a.selectionStart;a.setRangeText(t,s,a.selectionEnd,"end")}
$$("[data-k]",c).forEach(function(b){b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){var k=b.dataset.k;ins(k==="⇥"?(c.dataset.l==="py"?"    ":"  "):k)}});
a.onkeydown=function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();run(c)}else if(e.key==="Enter"&&c.dataset.l==="py"&&!e.isComposing){var l=a.value.slice(0,a.selectionStart).split("\n").pop(),m=/^ */.exec(l)[0]+(/:\s*$/.test(l)?"    ":"");if(m){e.preventDefault();ins("\n"+m)}}}});
})();
