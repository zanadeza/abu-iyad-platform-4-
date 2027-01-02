/* منصة أبو إياد: صفحات محفوظة بدون نت + إشعارات */
var V="65560-97388",SH="sh-"+V,PG="pages-1",KV="kv",A=["/assets/style.css?v=65560", "/assets/app.js?v=65560", "/assets/x/x.css?v=97388", "/assets/x/x.js?v=97388", "/assets/mark.webp", "/assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "/assets/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2"],MAX=80;
var SKIP=/^\/(panel|account|builder|s|go|events\/edit)(\/|$)/;
self.addEventListener("install",function(e){e.waitUntil(caches.open(SH).then(function(c){return Promise.all(A.concat(["/offline/"]).map(function(u){return c.add(new Request(u,{cache:"reload"})).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("sh-")===0&&x!==SH}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function trim(c){return c.keys().then(function(k){return Promise.all(k.slice(0,Math.max(0,k.length-MAX)).map(function(r){return c.delete(r)}))})}
function offline(){return caches.match("/offline/").then(function(r){return r||new Response("<meta charset=utf-8><p dir=rtl>ما في إنترنت</p>",{headers:{"Content-Type":"text/html; charset=utf-8"}})})}
function page(e){var u=new URL(e.request.url),key=u.origin+u.pathname;
return new Promise(function(done){var over=false,give=function(r){if(!over){over=true;done(r)}};
var saved=function(){return caches.open(PG).then(function(c){return c.match(key)})};
/* نت بطيء كثير: بعد 6 ثواني بنعرض المحفوظ إذا موجود */
var t=setTimeout(function(){saved().then(function(r){if(r)give(r)})},6000);
fetch(e.request).then(function(r){clearTimeout(t);if(r.ok&&r.type==="basic"&&!r.redirected){var x=r.clone();e.waitUntil(caches.open(PG).then(function(c){return c.delete(key).then(function(){return c.put(key,x)}).then(function(){return trim(c)})}).catch(function(){}))}give(r)}).catch(function(){clearTimeout(t);saved().then(function(r){return r||offline()}).then(give)})})}
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==location.origin||SKIP.test(u.pathname))return;
if(r.mode==="navigate"){var p=page(e);e.waitUntil(p.catch(function(){}));e.respondWith(p);return}
if(u.pathname.indexOf("/assets/")!==0||/\.(json|mp4|pdf|zip|apk)$/.test(u.pathname))return;
var ver=u.search.indexOf("v=")>-1||/\.woff2$/.test(u.pathname);
if(ver||/\.(webp|png|jpg|svg)$/.test(u.pathname))e.respondWith(caches.match(r).then(function(c){return c||fetch(r).then(function(x){if(x.ok){var y=x.clone();caches.open(ver?SH:"img-1").then(function(c){return c.put(r,y).then(function(){return ver?0:c.keys().then(function(k){return Promise.all(k.slice(0,Math.max(0,k.length-120)).map(function(q){return c.delete(q)}))})})}).catch(function(){})}return x})}))});
/* الإشعار بيوصل فاضي: بنقرأ آخر المنشورات وبنختار حسب مواضيع صاحب الجوال */
function kv(){return caches.open(KV)}
function get(k,d){return kv().then(function(c){return c.match("/__kv/"+k)}).then(function(r){return r?r.json():d}).catch(function(){return d})}
function put(k,v){return kv().then(function(c){return c.put("/__kv/"+k,new Response(JSON.stringify(v)))})}
function days(a){var n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),p=a.split("-");return Math.round((Date.UTC(+p[0],p[1]-1,+p[2])-t)/864e5)}
self.addEventListener("push",function(e){e.waitUntil(Promise.all([get("topics",[]),get("seen",[]),get("rem",[]),fetch("/assets/push.json?t="+Date.now()).then(function(r){return r.json()}).catch(function(){return{p:[]}})]).then(function(a){
var tp=a[0],seen=a[1],rem=a[2],ps=a[3].p||[],o={lang:"ar",dir:"rtl",icon:"/assets/favicon.png",badge:"/assets/favicon.png"},now=new Date(),pad=function(x){return(x<10?"0":"")+x},td=now.getFullYear()+"-"+pad(now.getMonth()+1)+"-"+pad(now.getDate());
var due=rem.filter(function(x){return x.d.some(function(y){return y<=td})&&x.c>=td})[0];
if(due){due.d=due.d.filter(function(y){return y>td});var n=days(due.c);o.body=n<=0?"اليوم آخر يوم للتقديم":n===1?"بكرا آخر يوم للتقديم":n===2?"ضل يومين على الإغلاق":"ضل "+n+(n<11?" أيام":" يوم")+" على الإغلاق";o.tag="r"+due.i;o.data="/"+due.i+"/";return put("rem",rem.filter(function(x){return x.d.length&&x.c>=td})).then(function(){return self.registration.showNotification(due.t,o)})}
var nw=ps.filter(function(p){return tp.indexOf(p.k)>-1&&seen.indexOf(p.i)<0});
if(!nw.length){o.body="افتح الموقع وشوف آخر التحديثات";o.tag="n";o.data="/feed/";return self.registration.showNotification("منصة أبو إياد",o)}
o.body=nw.length===1?"منشور جديد على منصة أبو إياد":nw.length===2?"ومنشور جديد ثاني على المنصة":"و"+(nw.length-1)+" منشورات جديدة ثانية";o.tag="n";o.renotify=true;o.data=nw.length===1?"/"+nw[0].i+"/":"/feed/";
return put("seen",ps.map(function(p){return p.i}).concat(seen).slice(0,200)).then(function(){return self.registration.showNotification(nw[0].t,o)})}))});
self.addEventListener("notificationclick",function(e){e.notification.close();var u=e.notification.data||"/";e.waitUntil(self.clients.matchAll({type:"window"}).then(function(c){for(var i=0;i<c.length;i++)if("navigate"in c[i])return c[i].focus().then(function(w){return w.navigate(u)}).catch(function(){return self.clients.openWindow(u)});return self.clients.openWindow(u)}))});
