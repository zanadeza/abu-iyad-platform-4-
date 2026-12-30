(function(){"use strict";
var d=document,root=d.body.getAttribute("data-root")||"/",$=function(s,p){return(p||d).querySelector(s)},$$=function(s,p){return[].slice.call((p||d).querySelectorAll(s))};
var P={};try{P=JSON.parse(localStorage.getItem("code_done"))||{}}catch(e){}
function done(t){return P[t]||[]}function save(){try{localStorage.setItem("code_done",JSON.stringify(P))}catch(e){}}
function flash(b,t){if(b.dataset.o)return;b.dataset.o=b.innerHTML;b.textContent=t;setTimeout(function(){b.innerHTML=b.dataset.o;delete b.dataset.o},1600)}
/* التقدم */
$$(".ct[data-t]").forEach(function(a){var n=done(a.dataset.t).length;if(!n)return;var b=$(".cpb",a);b.hidden=false;$("u",b).style.width=Math.min(100,n/a.dataset.n*100)+"%";$("em",a).textContent="خلصت "+n+" من "+a.dataset.n});
$$(".cgo").forEach(function(g){var t=g.dataset.t,N=+g.dataset.n,x=done(t);if(!x.length)return;var nx=1;while(x.indexOf(nx)>-1)nx++;var a=$("a",g);if(nx<=N){a.href=a.href.replace(/\d+\/$/,nx+"/");$("span",a).textContent="كمّل من الدرس "+nx}else $("span",a).textContent="خلصت المسار، ارجع راجع";var p=$("p",g);p.hidden=false;$("span",p).textContent="خلصت "+x.length+" من "+N;$("u",p).style.width=Math.min(100,x.length/N*100)+"%"});
$$(".ctl").forEach(function(s){var x=done(s.dataset.t);$$("li",s).forEach(function(l){if(x.indexOf(+l.dataset.i)>-1){l.className="ok";$("small",l).textContent+="، خلصته"}})});
var L=$(".cl"),db=$("[data-done]");
if(L&&db){var t=L.dataset.t,n=+L.dataset.i,set=function(){var on=done(t).indexOf(n)>-1;db.setAttribute("aria-pressed",on);$("span",db).textContent=on?"خلصت هاد الدرس":"خلصت الدرس"};set();db.onclick=function(){var x=done(t).slice(),i=x.indexOf(n);if(i>-1)x.splice(i,1);else x.push(n);P[t]=x;save();set()}}
/* الواجهة */
var hn=$("#chn");if(hn)hn.oninput=function(){$$("[data-o]").forEach(function(b){b.textContent=hn.value.trim()||"..."})};
/* الفيديو: ما بينزل شي من يوتيوب إلا بعد الضغط */
$$("[data-v]").forEach(function(b){b.onclick=function(){var f=d.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+b.dataset.v+"?autoplay=1&rel=0&playsinline=1&hl=ar";f.allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.title=b.getAttribute("aria-label");b.replaceWith(f)}});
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
