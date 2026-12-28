/* تشغيل موقع مستخدم: /s/الاسم/ أو تجربة قالب /s/?demo=store أو معاينة داخل اللوحة /s/?edit */
(function(){"use strict";var d=document,V=(d.currentScript||{}).src||"",q=new URLSearchParams(location.search),m=/^\/s\/([a-z0-9][a-z0-9-]{1,28}[a-z0-9])\/?$/.exec(location.pathname),r=d.getElementById("site");
function msg(t,p,b,h){d.title=t;r.className="";r.innerHTML='<div class="sit-msg"><img src="/assets/mark.webp" alt="" width="64" height="64"><h1>'+t+"</h1><p>"+p+'</p><a href="'+h+'">'+b+"</a></div>"}
function inv(f){var l=d.createElement("link"),x=(/\?v=\d+/.exec(V)||[""])[0];l.rel="stylesheet";l.href="/assets/site/inv.css"+x;d.head.appendChild(l);function js(n,g){var s=d.createElement("script");s.src="/assets/site/"+n+".js"+x;s.onload=g;s.onerror=function(){msg("ما فتحت الدعوة","تأكد من الإنترنت وجرّب كمان مرة.","رجوع","/events/")};d.body.appendChild(s)}l.onload=function(){js("inv-kits",function(){js("inv",f)})};l.onerror=l.onload}
if(q.has("iv")){d.body.classList.add("pick");inv(function(){parent!==window&&parent.postMessage("iv",location.origin)});return}
if(q.get("inv")){inv(function(){var n={},k=q.get("inv");try{n=JSON.parse(sessionStorage.getItem("iv-n"))||{}}catch(e){}var oc=q.get("oc"),x=INVK.seed(k,oc,n.a,n.b),o=INVK.OC[x.oc];x.al=o.al.map(function(y){return"/assets/site/p/"+y+".webp"});x.pl=[{h:"",v:"قاعة مثال",ad:"غزة، شارع البحر"}];x.nt="هاي ملاحظات مثال\nبتكتب ملاحظاتك إنت";d.title=INVK.K[x.k].n+" | المناسبات والأفراح";INV.show(r,x,{demo:1,mute:q.has("bare"),open:q.has("body")?0:1})});return}
if(q.has("edit")){d.body.classList.add("pick");d.documentElement.style.scrollBehavior="auto";return}
var k=q.get("demo");if(k&&window.KITS[k]){var K=KITS[k],dt=KIT(k);dt.ct={wa:"970590000000",ph:"0590000000",em:"name@example.com",ad:"اكتب عنوانك هون",hrs:"كل يوم من 9 الصبح لـ 6 المسا"};
 var b=d.createElement("div");b.className="dm";b.innerHTML="<span>قالب: "+K.n+'</span><a href="/builder/?kit='+k+'">استخدم هالقالب</a><a href="/sites/">كل القوالب</a>';if(!q.has("bare"))d.body.insertBefore(b,r);
 d.title="قالب "+K.n+" | منصة أبو إياد";SITE.show(r,{name:k==="cv"||k==="links"?"اسمك":"اسم موقعك",kind:k,slug:"",data:dt},{demo:1});return}
var s=m&&m[1]||q.get("x");if(!s){location.replace("/sites/");return}
if(!m)try{history.replaceState(null,"","/s/"+encodeURIComponent(s)+"/"+location.hash)}catch(e){}
SITE.rpc("site_get",{p_slug:s}).then(function(j){if(j&&j.kind==="inv"){inv(function(){d.title=INV.title(j.data);INV.show(r,j.data,{slug:j.slug});hit()});return}if(!j)return msg("الموقع مش موجود","ممكن يكون الرابط غلط، أو صاحبه وقّف نشره.","أنشئ موقعك مجاناً","/sites/");d.title=j.name+(j.data.tag?" | "+j.data.tag:"");var u=SITE.I(j.data.logo);if(u){var l=d.createElement("link");l.rel="icon";l.href=u;d.head.appendChild(l)}
 SITE.show(r,j,{});var c=(j.data.th&&j.data.th.c||{}).p;if(/^#[0-9a-f]{6}$/i.test(c||"")){var t=d.createElement("meta");t.name="theme-color";t.content=c;d.head.appendChild(t)}
 hit()
}).catch(FAIL);function hit(){try{var h="sv:"+s,n=new Date().toDateString();if(sessionStorage.getItem(h)!==n){sessionStorage.setItem(h,n);SITE.rpc("site_hit",{p_slug:s}).catch(function(){})}}catch(e){}}
function FAIL(){msg("ما فتح الموقع","تأكد من الإنترنت وجرّب كمان مرة.","جرّب كمان مرة",location.href.replace(/["<>]/g,""))}})();
