/* تشغيل موقع مستخدم: /s/الاسم/ أو تجربة قالب /s/?demo=store أو معاينة داخل اللوحة /s/?edit */
(function(){"use strict";var d=document,q=new URLSearchParams(location.search),m=/^\/s\/([a-z0-9][a-z0-9-]{1,28}[a-z0-9])\/?$/.exec(location.pathname),r=d.getElementById("site");
function msg(t,p,b,h){d.title=t;r.className="";r.innerHTML='<div class="sit-msg"><img src="/assets/mark.webp" alt="" width="64" height="64"><h1>'+t+"</h1><p>"+p+'</p><a href="'+h+'">'+b+"</a></div>"}
if(q.has("edit")){d.body.classList.add("pick");d.documentElement.style.scrollBehavior="auto";return}
var k=q.get("demo");if(k&&window.KITS[k]){var K=KITS[k],dt=KIT(k);dt.ct={wa:"970590000000",ph:"0590000000",em:"name@example.com",ad:"اكتب عنوانك هون",hrs:"كل يوم من 9 الصبح لـ 6 المسا"};
 var b=d.createElement("div");b.className="dm";b.innerHTML="<span>قالب: "+K.n+'</span><a href="/builder/?kit='+k+'">استخدم هالقالب</a><a href="/sites/">كل القوالب</a>';if(!q.has("bare"))d.body.insertBefore(b,r);
 d.title="قالب "+K.n+" | منصة أبو إياد";SITE.show(r,{name:k==="cv"||k==="links"?"اسمك":"اسم موقعك",kind:k,slug:"",data:dt},{demo:1});return}
var s=m&&m[1]||q.get("x");if(!s){location.replace("/sites/");return}
if(!m)try{history.replaceState(null,"","/s/"+encodeURIComponent(s)+"/"+location.hash)}catch(e){}
SITE.rpc("site_get",{p_slug:s}).then(function(j){if(!j)return msg("الموقع مش موجود","ممكن يكون الرابط غلط، أو صاحبه وقّف نشره.","أنشئ موقعك مجاناً","/sites/");d.title=j.name+(j.data.tag?" | "+j.data.tag:"");var u=SITE.I(j.data.logo);if(u){var l=d.createElement("link");l.rel="icon";l.href=u;d.head.appendChild(l)}
 SITE.show(r,j,{});var c=(j.data.th&&j.data.th.c||{}).p;if(/^#[0-9a-f]{6}$/i.test(c||"")){var t=d.createElement("meta");t.name="theme-color";t.content=c;d.head.appendChild(t)}
 try{var h="sv:"+s,n=new Date().toDateString();if(sessionStorage.getItem(h)!==n){sessionStorage.setItem(h,n);SITE.rpc("site_hit",{p_slug:s}).catch(function(){})}}catch(e){}
}).catch(function(){msg("ما فتح الموقع","تأكد من الإنترنت وجرّب كمان مرة.","جرّب كمان مرة",location.href.replace(/["<>]/g,""))})})();
