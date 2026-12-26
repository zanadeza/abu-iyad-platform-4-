(function(){
var d=document,b=d.body,root=d.documentElement;
function $(s){return d.querySelector(s)}
function $$(s){return [].slice.call(d.querySelectorAll(s))}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}
function ssGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
if(location.protocol==="file:")$$('a[href$="/"]').forEach(function(a){a.setAttribute("href",a.getAttribute("href")+"index.html")});
/* side menu */
var mq=matchMedia("(min-width:99999px)"),mn=$("#menu"),cl=$("#close"),ov=$("#ov");
function isOpen(){return mq.matches?root.dataset.sb!=="off":b.classList.contains("open")}
function setNav(o){
 if(mq.matches){if(o)root.removeAttribute("data-sb");else root.dataset.sb="off";lsSet("sb",o?"":"off")}
 else b.classList.toggle("open",o);
 if(mn)mn.setAttribute("aria-expanded",o?"true":"false");
}
if(mn)mn.onclick=function(){setNav(!isOpen())};
if(cl)cl.onclick=function(){setNav(false)};
if(ov)ov.onclick=function(){setNav(false)};
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!mq.matches)setNav(false)});
addEventListener("resize",function(){if(mq.matches)b.classList.remove("open");if(mn)mn.setAttribute("aria-expanded",isOpen()?"true":"false")});
if(mn)mn.setAttribute("aria-expanded",isOpen()?"true":"false");
/* back button: يرجع للصفحة السابقة، ولو ما في صفحة سابقة من الموقع يروح للرئيسية */
var bk=$("#back");
if(bk)bk.addEventListener("click",function(e){
 var ref=d.referrer,external=false;
 try{external=ref&&new URL(ref).origin!==location.origin&&location.protocol!=="file:"}catch(x){}
 if(history.length>1&&!external){e.preventDefault();history.back()}
});
/* auto close status */
var now=new Date();
$$(".badge[data-close]").forEach(function(x){var c=x.dataset.close;
 if(c&&x.dataset.status==="open"&&new Date(c+"T23:59:59")<now){x.dataset.status="closed";x.className="badge closed";x.textContent="مغلق"}});
/* search + filters */
var q=$("#q"),cards=$$(".card,.org,.ptile"),cat="",only=false,gate=!!$("[data-gate]");
function run(){
 if(!q)return;var t=q.value.trim(),c=0;
 cards.forEach(function(el){var bd=el.querySelector(".badge"),st=bd?bd.dataset.status:"";
  var tx=!t||el.dataset.text.indexOf(t)>-1,ok=el.classList.contains("org")?tx:((!cat||el.dataset.cat===cat)&&(!only||st==="open")&&tx);if(gate&&!cat&&!el.classList.contains("org"))ok=false;el.hidden=!ok;if(ok)c++});
 var m=$("#none");if(m)m.hidden=c>0||(gate&&!cat);var gm=$("#gatemsg");if(gm)gm.hidden=!(gate&&!cat);
}
if(q){q.addEventListener("input",function(){run();var g=$("#gsl");if(g)g.href=g.getAttribute("href").split("?")[0]+(q.value.trim()?"?q="+encodeURIComponent(q.value.trim()):"")});
 $$(".chip[data-cat]").forEach(function(c){c.addEventListener("click",function(){cat=c.dataset.cat;$$(".chip[data-cat]").forEach(function(x){x.classList.toggle("on",x===c)});run()})});
 var oc=$(".open-only");if(oc)oc.addEventListener("click",function(){only=!only;oc.setAttribute("aria-pressed",only);run()});}
if(gate)run();
/* remember scroll + filters */
var key="st:"+location.pathname;
function save(){ssSet(key,JSON.stringify({y:window.scrollY,q:q?q.value:"",cat:cat,only:only}))}
var tm;addEventListener("scroll",function(){clearTimeout(tm);tm=setTimeout(save,150)},{passive:true});
addEventListener("pagehide",save);
if("scrollRestoration"in history)history.scrollRestoration="manual";
var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
function restore(){
 var s;try{s=JSON.parse(ssGet(key))}catch(e){}
 if(!s)return;
 if(q){q.value=s.q||"";cat=s.cat||"";only=!!s.only;
  $$(".chip[data-cat]").forEach(function(x){x.classList.toggle("on",x.dataset.cat===cat)});
  var oc=$(".open-only");if(oc)oc.setAttribute("aria-pressed",only);run()}
 requestAnimationFrame(function(){window.scrollTo(0,s.y||0)});
}
if(nav&&nav.type==="back_forward")restore();
addEventListener("pageshow",function(e){if(e.persisted)restore()});
/* مشاركة ونسخ الرابط */
if(location.protocol!=="file:"){var u=location.origin+location.pathname,tt=encodeURIComponent(d.title.split(" | ")[0]);
 $$("[data-share]").forEach(function(a){a.href=a.dataset.share==="wa"?"https://wa.me/?text="+tt+"%20"+encodeURIComponent(u):"https://t.me/share/url?url="+encodeURIComponent(u)+"&text="+tt})}
$$("[data-copy]").forEach(function(b){b.addEventListener("click",function(){
 var s=b.querySelector("span"),old=s.textContent,l=location.href;
 function ok(){s.textContent="تم النسخ ✓";setTimeout(function(){s.textContent=old},1800)}
 function fb(){var t=d.createElement("textarea");t.value=l;b.appendChild(t);t.select();try{d.execCommand("copy");ok()}catch(x){}b.removeChild(t)}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(l).then(ok,fb);else fb();
})});
var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* السلايدر: يتحرك لحاله ويتوقف عند اللمس */
var tr=$(".track");if(tr){var sl=$$(".slide"),dt=$$(".dots i"),at=0,tmr;
 var paint=function(){var r=tr.getBoundingClientRect().right,b=0,m=1e9;sl.forEach(function(s,i){var g=Math.abs(s.getBoundingClientRect().right-r);if(g<m){m=g;b=i}});at=b;dt.forEach(function(x,i){x.classList.toggle("on",i===b)})};
 tr.addEventListener("scroll",function(){requestAnimationFrame(paint)},{passive:true});paint();
 var step=function(){if(d.hidden)return;var n=(at+1)%sl.length;tr.scrollBy({left:sl[n].getBoundingClientRect().right-sl[at].getBoundingClientRect().right,behavior:"smooth"})};
 var stop=function(){clearInterval(tmr)};if(!calm&&lsGet("still")!=="1")tmr=setInterval(step,5000);["pointerdown","touchstart","focusin","wheel"].forEach(function(v){tr.addEventListener(v,stop,{passive:true})})}
var so=$(".strip .on");if(so&&so.offsetLeft!=null){var sp=so.parentNode,q1=so.getBoundingClientRect(),q2=sp.getBoundingClientRect();sp.scrollLeft+=q1.left+q1.width/2-q2.left-q2.width/2}
/* انتقال الغلاف من القائمة إلى المنشور */
function inV(a){var r=a.getBoundingClientRect();return r.width&&r.left<innerWidth&&r.right>0&&r.top<innerHeight&&r.bottom>0}
function idOf(u){try{return new URL(u).pathname}catch(e){return""}}
addEventListener("pageswap",function(e){if(!e.viewTransition||!e.activation)return;var to=idOf(e.activation.entry.url),c=$$(".post").filter(function(a){return a.pathname===to&&inV(a)})[0],w=$(".cv.wide");
 var t=c?c.querySelector(".cv"):w;if(t)t.style.viewTransitionName="cover";e.viewTransition.finished.finally(function(){if(t)t.style.viewTransitionName=""})});
addEventListener("pagereveal",function(e){if(!e.viewTransition)return;var act=window.navigation&&navigation.activation,fr=act&&act.from?idOf(act.from.url):"",w=$(".cv.wide"),c=$$(".post").filter(function(a){return a.pathname===fr&&inV(a)})[0],t=w||(c&&c.querySelector(".cv"));
 if(!t)return;t.style.viewTransitionName="cover";e.viewTransition.finished.finally(function(){t.style.viewTransitionName=""})});
/* صفوف المنشورات: تتقلب لحالها، صف يمين وصف شمال، وتوقف وقت اللمس */
var still=calm||lsGet("still")==="1",mv=$("#mv");
if(mv){if(calm)mv.hidden=true;var mp=function(){mv.setAttribute("aria-pressed",still);mv.textContent=still?"شغّل الحركة":"وقّف الحركة"};mp();mv.onclick=function(){still=!still;lsSet("still",still?"1":"");mp()}}
if(d.getElementById("apps")&&"IntersectionObserver"in window)$$(".rail").forEach(function(el,n){
 var see=false,hold=0,dir=1,sg=getComputedStyle(el).direction==="rtl"?-1:1;
 new IntersectionObserver(function(z){see=z[z.length-1].isIntersecting},{threshold:.4}).observe(el);
 ["pointerdown","touchstart","wheel","focusin"].forEach(function(v){el.addEventListener(v,function(){hold=Date.now()+7000},{passive:true})});
 el.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")hold=1e15});el.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse")hold=Date.now()+1500});
 setTimeout(function(){setInterval(function(){
  if(still||!see||d.hidden||Date.now()<hold||b.classList.contains("wo")||b.classList.contains("open"))return;
  var max=el.scrollWidth-el.clientWidth,at=Math.abs(el.scrollLeft);if(max<20)return;if(dir>0&&at>=max-6)dir=-1;else if(dir<0&&at<=6)dir=1;
  var c=el.children,w=c.length>1?Math.abs(c[1].getBoundingClientRect().left-c[0].getBoundingClientRect().left):c[0].offsetWidth;
  el.scrollTo({left:sg*Math.max(0,Math.min(max,(Math.round(at/w)+dir)*w)),behavior:"smooth"})},3400)},n%2*1700)});
/* عجلة الأقسام: تلف بالإصبع وتوقف على القسم */
function tks(){for(var s="",i=0;i<78;i++){var q=i*Math.PI/39,o=196,n=i%6?190:184;s+="M"+(Math.sin(q)*o).toFixed(1)+" "+(-Math.cos(q)*o).toFixed(1)+"L"+(Math.sin(q)*n).toFixed(1)+" "+(-Math.cos(q)*n).toFixed(1)}return s}
function wheel(nav,free){
 var it=[].slice.call(nav.querySelectorAll("a")),n=it.length,st=360/n,rot=0,vel=0,raf=0,drag=null,moved=0,sel=-1;
 var w=d.createElement("div");w.className="wh";w.innerHTML='<div class="disc"><svg class="tk" viewBox="-200 -200 400 400" aria-hidden="true"><path d="'+tks()+'"/></svg></div><div class="ring"></div><a class="hub"><b></b><small></small><span>افتح</span></a><i class="pin"></i>';
 var ring=w.querySelector(".ring"),hub=w.querySelector(".hub"),tk=w.querySelector(".tk");it.forEach(function(a){ring.appendChild(a)});nav.textContent="";nav.appendChild(w);nav.classList.add("on");
 function norm(x){return((x+180)%360+360)%360-180}
 function draw(){var R=parseFloat(getComputedStyle(w).getPropertyValue("--r")),b=0,bd=1e9;
  it.forEach(function(a,i){var g=norm(rot-i*st),q=g*Math.PI/180,k=Math.max(0,1-Math.abs(g)/st),on=Math.abs(g)<96;a.style.transform="translate("+Math.sin(q)*R+"px,"+-Math.cos(q)*R+"px) rotate("+g*.35+"deg) scale("+(1+k*.24)+")";a.style.setProperty("--k",k.toFixed(3));a.style.visibility=on?"":"hidden";if(Math.abs(g)<bd){bd=Math.abs(g);b=i}});
  tk.style.transform="rotate("+rot+"deg)";
  if(b!==sel){var first=sel<0;sel=b;var a=it[b],c=a.dataset.n;hub.href=a.href;hub.firstChild.textContent=a.querySelector("span").textContent;hub.children[1].textContent=c?c+" منشور":"اعرف شو بيناسبك";it.forEach(function(x,i){x.classList.toggle("sel",i===b)});if(!first&&drag&&navigator.vibrate)try{navigator.vibrate(6)}catch(e){}}}
 function to(t,ms){cancelAnimationFrame(raf);if(calm){rot=t;return draw()}var f=rot,t0=performance.now();(function s(now){var k=Math.min(1,Math.max(0,(now-t0)/ms));rot=f+(t-f)*(1-Math.pow(1-k,4));draw();if(k<1)raf=requestAnimationFrame(s)})(t0)}
 function ang(e){var r=w.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+w.querySelector(".disc").offsetTop+w.querySelector(".disc").offsetHeight/2)))*180/Math.PI}
 w.addEventListener("pointerdown",function(e){if(e.button)return;cancelAnimationFrame(raf);drag={a:ang(e),t:e.timeStamp,id:e.pointerId};moved=0;vel=0});
 addEventListener("pointermove",function(e){if(!drag||e.pointerId!==drag.id)return;var a=ang(e),x=norm(a-drag.a),dt=Math.max(1,e.timeStamp-drag.t);moved+=Math.abs(x);if(moved>3&&!w.hasPointerCapture(e.pointerId))try{w.setPointerCapture(e.pointerId)}catch(z){}rot+=x;vel=vel*.6+x/dt*.4;drag.a=a;drag.t=e.timeStamp;draw()});
 function end(e){if(!drag||e.pointerId!==drag.id)return;if(e.timeStamp-drag.t>90)vel=0;drag=null;if(moved<3&&Math.abs(vel)<.02){return to(Math.round(rot/st)*st,200)}var t=Math.round((rot+vel*330)/st)*st;to(t,500+Math.min(900,Math.abs(t-rot)*5))}
 addEventListener("pointerup",end);addEventListener("pointercancel",end);
 w.addEventListener("click",function(e){if(moved>5){e.preventDefault();e.stopPropagation();moved=0}},true);
 w.addEventListener("dragstart",function(e){e.preventDefault()});
 it.forEach(function(a,i){a.addEventListener("focus",function(){if(a.matches(":focus-visible"))to(rot+norm(i*st-rot),300)})});
 if(calm)draw();else{rot=-st*3;draw();if(free)to(0,1100);else{var io=new IntersectionObserver(function(z){if(z[0].isIntersecting){io.disconnect();to(0,1500)}},{threshold:.5});io.observe(w)}}
 addEventListener("resize",draw);return{spin:function(){if(!calm){rot=-st*3;to(0,1000)}}}}
var ap=$("#apps");if(ap)wheel(ap);
var m2=$("#menu2"),sheet,sw;
function closeW(){if(sheet){sheet.classList.remove("on");sheet.inert=true;b.classList.remove("wo");m2.setAttribute("aria-expanded","false")}}
if(m2)m2.onclick=function(){
 if(!sheet){sheet=d.createElement("div");sheet.className="wsheet";sheet.innerHTML='<button type="button" class="wx" aria-label="إغلاق"></button><div class="wt">لفّ العجلة واختر قسمك</div><nav class="apps" aria-label="عجلة الأقسام"></nav>';
  var nv=sheet.querySelector("nav"),cur=$("#side nav a.on");["aid","news","eligibility","orgs","wallets","unis","books","ai","topup","sims","grants","edu","nursing"].forEach(function(k){var a=$("#side nav a.c-"+k);if(!a)return;a=a.cloneNode(true);a.className="";nv.appendChild(a)});
  b.appendChild(sheet);sheet.querySelector(".wx").onclick=function(){closeW();m2.focus()};sheet.offsetWidth;sw=wheel(nv,true)}
 else if(sheet.classList.contains("on"))return closeW();else sw.spin();
 sheet.inert=false;sheet.classList.add("on");b.classList.add("wo");m2.setAttribute("aria-expanded","true")};
d.addEventListener("keydown",function(e){if(e.key==="Escape")closeW()});addEventListener("pagehide",closeW);
/* settings */
function mark(a,v){$$("[data-"+a+"]").forEach(function(x){x.setAttribute("aria-pressed",(x.dataset[a]||"")===(v||""))})}
mark("theme",lsGet("theme"));mark("fs",lsGet("fs"));
$$("[data-theme]").forEach(function(x){x.addEventListener("click",function(){var v=x.dataset.theme;lsSet("theme",v);v?root.dataset.theme=v:root.removeAttribute("data-theme");mark("theme",v)})});
$$("[data-fs]").forEach(function(x){x.addEventListener("click",function(){var v=x.dataset.fs;lsSet("fs",v);v?root.dataset.fs=v:root.removeAttribute("data-fs");mark("fs",v)})});
})();
