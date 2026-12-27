/* محرك مواقع المستخدمين. كل نص يمر من E() قبل العرض، والروابط من U()، والصور من I() */
(function(){"use strict";
var d=document,_s=d.getElementById("site");if(_s&&_s.dataset.u)window.SB={u:_s.dataset.u,k:_s.dataset.k};var IC=window.SICO||{},S={},B=window.SB||{};
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt()+";"})}
function T(s){return E(s).replace(/\n{2,}/g,"</p><p>").replace(/\n/g,"<br>")}
function ic(n,c){return'<svg class="i '+(c||"")+'" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">'+(IC[n]||IC.sparkle)+"</svg>"}
function U(u){u=String(u||"").trim();if(!u)return"";if(!/^[a-z]+:/i.test(u))u="https://"+u;try{var x=new URL(u);return x.protocol==="https:"||x.protocol==="http:"?x.href:""}catch(e){return""}}
function I(u){u=String(u||"");return u&&B.u&&u.indexOf(B.u+"/storage/v1/object/public/sites/")===0&&/^[\w:\/.\-]+$/.test(u)?u:/^\/assets\/site\/[\w\/.\-]+$/.test(u)?u:""}
function dig(p){p=String(p||"").replace(/[٠-٩]/g,function(c){return"٠١٢٣٤٥٦٧٨٩".indexOf(c)}).replace(/[^\d+]/g,"").replace(/^00/,"").replace(/\+/g,"");return/^05\d{8}$/.test(p)?"972"+p.slice(1):p}
function L(){return[].slice.call(arguments).filter(Boolean).join("")}
S.E=E;S.ic=ic;S.U=U;S.I=I;S.dig=dig;
/* الألوان: من 4 ألوان بنشتق الباقي، ولون النص فوق الزر بينحسب لحاله */
function hex(c,f){return/^#[0-9a-f]{6}$/i.test(c||"")?c:f}
function lum(c){var v=[1,3,5].map(function(i){var x=parseInt(c.substr(i,2),16)/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function rat(a,b){a=lum(a);b=lum(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
function on(c){return rat(c,"#ffffff")>=3.6?"#ffffff":"#141414"}
S.rat=rat;
var FN={cairo:"cairo",tajawal:"tajawal",almarai:"almarai",changa:"changa",messiri:"el-messiri",readex:"readex-pro",kufi:"reem-kufi",baloo:"baloo-bhaijaan-2",marhey:"marhey",amiri:"amiri",lalezar:"lalezar"};S.FN=FN;
var PT={none:"",
dots:[22,22,'<circle cx="4" cy="4" r="2.6"/>'],
lines:[14,14,'<path d="M-2 16L16-2" stroke="#000" stroke-width="2"/>'],
grid:[34,34,'<path d="M0 .5h34M.5 0v34" stroke="#000"/>'],
arcs:[60,30,'<g fill="none" stroke="#000" stroke-width="2"><circle cx="30" cy="30" r="28"/><circle cx="30" cy="30" r="18"/><circle cx="30" cy="30" r="8"/><circle cx="0" cy="30" r="8"/><circle cx="60" cy="30" r="8"/></g>'],
waves:[80,20,'<path d="M0 10c20 0 20-8 40-8s20 8 40 8" fill="none" stroke="#000" stroke-width="2"/>'],
check:[40,40,'<path d="M0 0h20v20H0zM20 20h20v20H20z"/>'],
plus:[36,36,'<path d="M16 10h4v6h6v4h-6v6h-4v-6h-6v-4h6z"/>'],
zig:[40,20,'<path d="M0 18L10 4l10 14L30 4l10 14" fill="none" stroke="#000" stroke-width="2.4"/>'],
tatreez:[66,66,(function(){var r="",m=["00000100000","00001110000","00011011000","00110001100","01101010110","11000100011","01101010110","00110001100","00011011000","00001110000","00000100000"];m.forEach(function(l,y){for(var x=0;x<11;x++)if(l[x]==="1")r+='<path d="M'+(x*6+.4)+" "+(y*6+.4)+'h5.2v5.2h-5.2z"/>'});return r})()],
leaf:[56,56,'<path d="M8 28C8 14 20 8 30 8c0 12-8 20-22 20zM36 50c0-10 8-16 16-16 0 10-6 16-16 16z"/>'],
conf:[70,70,'<path d="M8 10l6 3-4 5zM44 6h5v9h-5zM60 34l7 2-5 6zM22 40l9-3v4zM40 56h4v8h-4z"/><circle cx="14" cy="56" r="3.4"/><circle cx="32" cy="22" r="2.6"/>']};
S.PT=PT;
function pat(k,c){var p=PT[k];if(!p)return"";var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+p[0]+'" height="'+p[1]+'" viewBox="0 0 '+p[0]+" "+p[1]+'">'+p[2]+"</svg>";return'<i class="pt '+(c||"")+'" aria-hidden="true" style="--m:url(&quot;data:image/svg+xml,'+encodeURIComponent(s)+'&quot;)"></i>'}
S.pat=pat;
S.theme=function(t){t=t||{};var c=t.c||{},p=hex(c.p,"#1d4ed8"),a=hex(c.a,"#f5b700"),bg=hex(c.bg,"#ffffff"),ink=hex(c.ink,"#151a24");if(rat(bg,ink)<4.5)ink=lum(bg)>.3?"#151515":"#ffffff";
 var pt=rat(p,bg)>=4.2?p:ink,f=FN[t.f]||"cairo",h=FN[t.h]||f;
 return"--bg:"+bg+";--ink:"+ink+";--p:"+p+";--op:"+on(p)+";--a:"+a+";--oa:"+on(a)+";--pt:"+pt+";--r:"+[0,8,16,26][t.r==null?2:+t.r]+"px;--f:"+f+";--h:"+h+";--hz:"+(h==="lalezar"?1.16:h==="amiri"?1.12:1)+";--hw:"+(h==="lalezar"?400:700)};
/* الحالة */
var D,O,R,cart=[],CK="";
function ct(){return D.data.ct||{}}
function cur(){return D.data.cur||"₪"}
function num(v){var x=parseFloat(String(v==null?"":v).replace(/[٠-٩]/g,function(c){return"٠١٢٣٤٥٦٧٨٩".indexOf(c)}).replace(/,/g,""));return isFinite(x)?x:null}
function money(v){var n=num(v);return n==null?E(v):'<bdi class="mo">'+(Math.round(n*100)/100).toLocaleString("en")+" "+E(cur())+"</bdi>"}
function price(p){return p.pr===""||p.pr==null?'<span class="pr ask">اسأل عن السعر</span>':'<span class="pr">'+money(p.pr)+(num(p.old)>num(p.pr)?" <s>"+money(p.old)+"</s>":"")+"</span>"}
function pic(o,c,big){var u=I(o.img);return u?'<img class="'+(c||"")+'" src="'+E(u)+'" alt="'+E(o.h||"")+'"'+(big?"":' loading="lazy"')+">":'<span class="ph '+(c||"")+'">'+ic(o.ic||K.ic||"sparkle")+"</span>"}
var K={};
function wa(t){var n=dig(ct().wa);return n?"https://wa.me/"+n+(t?"?text="+encodeURIComponent(t):""):""}
function goal(b){var c=ct();if(b==="wa"&&wa())return{h:wa("مرحباً "+D.name),x:1};if(b==="call"&&c.ph)return{h:"tel:"+c.ph.replace(/[^\d+]/g,"")};if(b==="map"&&U(c.map))return{h:U(c.map),x:1};
 if(b==="prod")return{h:"#shop"};if(b==="post")return{h:"#blog"};var n=(D.data.sec||[]).findIndex(function(s){return s.t===b});return n>-1?{h:"#s"+n}:{h:"#contact"}}
function btn(s,c){if(!s.b)return"";var g=goal(s.go);return'<a class="bt '+(c||"")+'" href="'+E(g.h)+'"'+(g.x?' target="_blank" rel="noopener"':"")+">"+E(s.b)+"</a>"}
function hd(s){return s.h?'<header class="hd"><h2>'+E(s.h)+"</h2>"+(s.p?"<p>"+T(s.p)+"</p>":"")+"</header>":""}
function list(){return(D.data.prod||[]).filter(function(p){return p&&p.h})}
function pcard(p){var st=D.data.th.pc||"soft";
 if(st==="row")return'<a class="pc row" href="#p-'+E(p.id)+'">'+(I(p.img)?pic(p):"")+"<span><b>"+E(p.h)+"</b>"+(p.p?"<small>"+E(p.p.slice(0,90))+"</small>":"")+"</span><i></i>"+price(p)+"</a>";
 return'<a class="pc '+st+(p.out?" out":"")+'" href="#p-'+E(p.id)+'"><span class="im">'+pic(p)+(p.out?"<em>نفد</em>":num(p.old)>num(p.pr)?"<em>خصم "+Math.round((1-num(p.pr)/num(p.old))*100)+"%</em>":"")+"</span><b>"+E(p.h)+"</b>"+price(p)+"</a>"}
function cats(){var o=[];list().forEach(function(p){if(p.cat&&o.indexOf(p.cat)<0)o.push(p.cat)});return o}
function grid(l){return'<div class="pg '+E(D.data.th.pc||"soft")+'">'+l.map(pcard).join("")+"</div>"}
function posts(){return(D.data.post||[]).filter(function(p){return p&&p.h})}
function wcard(p){return'<a class="wc" href="#w-'+E(p.id)+'">'+pic(p)+"<span>"+(p.d?"<time>"+E(p.d)+"</time>":"")+"<b>"+E(p.h)+"</b><small>"+E((p.p||"").slice(0,110))+"</small></span></a>"}
function items(s){return(s.items||[]).filter(function(x){return x&&(x.h||x.p||x.img)})}
var SOC=[["fb","facebook-logo","فيسبوك"],["ig","instagram-logo","إنستغرام"],["tt","tiktok-logo","تيك توك"],["tg","telegram-logo","تيليجرام"],["yt","youtube-logo","يوتيوب"],["x","x-logo","إكس"]];
function soc(c){var o=SOC.map(function(k){var u=U(ct()[k[0]]);return u?'<a href="'+E(u)+'" target="_blank" rel="noopener nofollow ugc" aria-label="'+k[2]+'">'+ic(k[1])+"</a>":""}).join("");return o?'<div class="so '+(c||"")+'">'+o+"</div>":""}
/* أشكال الواجهة */
var HERO={
split:function(s){return'<div class="w h-split"><div><h1>'+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+'</div><div class="art">'+art(s)+"</div></div>"},
arch:function(s){return'<div class="w h-arch"><div class="art">'+art(s)+"</div><h1>"+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+"</div>"},
full:function(s){return'<div class="h-full'+(I(s.img)?" has":"")+'">'+(I(s.img)?pic(s,"bgi",1):pat(D.data.th.pt,"big")+ic(s.ic||K.ic,"ghost"))+'<div class="w"><h1>'+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+"</div></div>"},
center:function(s){return'<div class="h-center">'+pat(D.data.th.pt,"big")+'<div class="w"><h1>'+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+(I(s.img)?pic(s,"sh",1):"")+"</div></div>"},
type:function(s){return'<div class="w h-type"><h1>'+E(s.h)+'</h1><div class="ln"><p>'+T(s.p)+"</p>"+acts(s)+"</div>"+(I(s.img)?pic(s,"sh",1):"")+"</div>"},
strip:function(s){var l=list().slice(0,8);return'<div class="h-strip">'+pat(D.data.th.pt,"big")+'<div class="w"><h1>'+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+"</div>"+(l.length?'<div class="rl">'+l.map(function(p){return'<a href="#p-'+E(p.id)+'">'+pic(p)+"<b>"+E(p.h)+"</b>"+price(p)+"</a>"}).join("")+"</div>":"")+"</div>"},
frame:function(s){return'<div class="h-frame">'+pat(D.data.th.pt,"bd")+'<div class="fr">'+(I(s.img)?pic(s,"rd",1):ic(s.ic||K.ic,"mk"))+"<h1>"+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+"</div></div>"},
card:function(s){return'<div class="h-card">'+pat(D.data.th.pt,"big")+'<div class="cd">'+(I(s.img)?pic(s,"rd",1):'<span class="rd ph">'+ic(s.ic||"user")+"</span>")+"<h1>"+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+soc()+acts(s)+"</div></div>"},
board:function(s){return'<div class="h-board">'+pat(D.data.th.pt,"top")+'<div class="w"><div><h1>'+E(s.h)+"</h1><p>"+T(s.p)+"</p>"+acts(s)+'</div><div class="plate">'+(I(s.img)?pic(s,"",1):ic(s.ic||K.ic))+"</div></div></div>"}};
S.HERO=Object.keys(HERO);
function acts(s){var b=btn(s),w=wa();var two=w&&s.go!=="wa"&&s.go!=="call"?'<a class="bt ln2" href="'+E(wa("مرحباً "+D.name))+'" target="_blank" rel="noopener">'+ic("whatsapp-logo")+"واتساب</a>":"";return b||two?'<div class="ac">'+b+two+"</div>":""}
function art(s){return I(s.img)?pic(s,"",1):'<span class="ab">'+pat(D.data.th.pt)+ic(s.ic||K.ic)+"</span>"}
/* الأقسام */
var SEC={
hero:function(s){return(HERO[D.data.th.hero]||HERO.split)(s)},
feat:function(s){var l=items(s);return l.length?hd(s)+'<div class="ft n'+Math.min(l.length,4)+'">'+l.map(function(x){return"<div>"+ic(x.ic||"check-circle")+"<h3>"+E(x.h)+"</h3><p>"+T(x.p)+"</p></div>"}).join("")+"</div>":""},
serv:function(s){var l=items(s);return l.length?hd(s)+'<div class="sv">'+l.map(function(x){return'<div><span class="im">'+pic(x)+"</span><h3>"+E(x.h)+"</h3><p>"+T(x.p)+"</p>"+(x.pr?'<b class="pr">'+(num(x.pr)==null?E(x.pr):money(x.pr))+"</b>":"")+"</div>"}).join("")+"</div>":""},
prod:function(s){var l=list(),n=+s.n||8;if(!l.length)return"";var c=cats();return hd(s)+(D.data.th.pc==="row"&&c.length?c.map(function(k){return'<h3 class="mh">'+E(k)+"</h3>"+grid(l.filter(function(p){return p.cat===k}))}).join("")+(l.some(function(p){return!p.cat})?grid(l.filter(function(p){return!p.cat})):""):(c.length>1?'<nav class="ch">'+c.map(function(k,i){return'<a href="#shop-'+i+'">'+E(k)+"</a>"}).join("")+"</nav>":"")+grid(l.slice(0,n))+(l.length>n?'<p class="mr"><a class="bt ln2" href="#shop">كل المنتجات ('+l.length+")</a></p>":""))},
about:function(s){return s.p||s.h?'<div class="ab2'+(I(s.img)?"":" no")+'">'+(I(s.img)?pic(s):"")+"<div><h2>"+E(s.h)+"</h2><p>"+T(s.p)+"</p>"+btn(s)+"</div></div>":""},
gal:function(s){var l=items(s);return l.length?hd(s)+'<div class="gl">'+l.map(function(x){return"<figure>"+pic(x)+(x.h?"<figcaption>"+E(x.h)+"</figcaption>":"")+"</figure>"}).join("")+"</div>":""},
steps:function(s){var l=items(s);return l.length?hd(s)+'<ol class="sp">'+l.map(function(x){return"<li><h3>"+E(x.h)+"</h3><p>"+T(x.p)+"</p></li>"}).join("")+"</ol>":""},
time:function(s){var l=items(s);return l.length?hd(s)+'<ul class="tl">'+l.map(function(x){return"<li><time>"+E(x.d)+"</time><div><h3>"+E(x.h)+"</h3><p>"+T(x.p)+"</p></div></li>"}).join("")+"</ul>":""},
plist:function(s){var l=items(s);return l.length?hd(s)+'<div class="pl">'+l.map(function(x){return"<div><span><b>"+E(x.h)+"</b>"+(x.p?"<small>"+E(x.p)+"</small>":"")+"</span><i></i><strong>"+(num(x.pr)==null?E(x.pr):money(x.pr))+"</strong></div>"}).join("")+"</div>":""},
team:function(s){var l=items(s);return l.length?hd(s)+'<div class="tm">'+l.map(function(x){return"<div>"+(I(x.img)?pic(x):'<span class="ph">'+ic("user")+"</span>")+"<h3>"+E(x.h)+"</h3><p>"+E(x.p)+"</p></div>"}).join("")+"</div>":""},
rev:function(s){var l=items(s);return l.length?hd(s)+'<div class="rv">'+l.map(function(x){return"<blockquote><p>"+T(x.p)+"</p><cite>"+E(x.h)+"</cite></blockquote>"}).join("")+"</div>":""},
faq:function(s){var l=items(s);return l.length?hd(s)+'<div class="fq">'+l.map(function(x){return"<details><summary>"+E(x.h)+ic("plus")+"</summary><p>"+T(x.p)+"</p></details>"}).join("")+"</div>":""},
post:function(s){var l=posts(),n=+s.n||6;return l.length?hd(s)+'<div class="wg">'+l.slice(0,n).map(wcard).join("")+"</div>"+(l.length>n?'<p class="mr"><a class="bt ln2" href="#blog">كل المنشورات</a></p>':""):""},
links:function(s){var l=(s.items||[]).filter(function(x){return x&&x.h&&U(x.u)});return l.length?hd(s)+'<div class="lk">'+l.map(function(x){return'<a href="'+E(U(x.u))+'" target="_blank" rel="noopener nofollow ugc">'+ic(x.ic||"link-simple")+"<span>"+E(x.h)+(x.p?"<small>"+E(x.p)+"</small>":"")+"</span>"+ic("arrow-left","go")+"</a>"}).join("")+"</div>":""},
count:function(s){var t=Date.parse(s.dt||"");return t?hd(s)+'<div class="cn" data-t="'+t+'"><b></b><b></b><b></b><b></b></div>':""},
cta:function(s){return s.h?'<div class="ca">'+pat(D.data.th.pt,"big")+"<h2>"+E(s.h)+"</h2><p>"+T(s.p)+"</p>"+btn(s,"inv")+"</div>":""},
contact:function(s){var c=ct(),r=[];if(wa())r.push(["whatsapp-logo","واتساب",wa("مرحباً "+D.name),c.wa,1]);if(c.ph)r.push(["phone","اتصال","tel:"+c.ph.replace(/[^\d+]/g,""),c.ph]);if(c.em)r.push(["envelope","الإيميل","mailto:"+c.em.replace(/[^\w.@+\-]/g,""),c.em]);if(c.ad)r.push(["map-pin","العنوان",U(c.map),c.ad,1]);
 return'<div class="co">'+(s.h?hd(s):"")+'<div class="cg"><div class="cl">'+r.map(function(x){var i=ic(x[0])+"<span><small>"+x[1]+"</small><b>"+(x[0]==="map-pin"?E(x[3]):'<bdi dir="ltr">'+E(x[3])+"</bdi>")+"</b></span>";return x[2]?'<a href="'+E(x[2])+'"'+(x[4]?' target="_blank" rel="noopener"':"")+">"+i+"</a>":"<div>"+i+"</div>"}).join("")+(c.hrs?"<div>"+ic("clock")+"<span><small>أوقات الدوام</small><b>"+T(c.hrs)+"</b></span></div>":"")+soc()+"</div>"+(s.f===0?"":'<form class="fm" data-k="msg"><label>اسمك<input name="n" required minlength="2" maxlength="60" autocomplete="name"></label><label>رقم جوالك<input name="t" required inputmode="tel" dir="ltr" maxlength="20" autocomplete="tel"></label><label>رسالتك<textarea name="m" rows="4" required maxlength="1000"></textarea></label><button class="bt">ابعت الرسالة</button><p class="sy" role="status"></p></form>')+"</div></div>"}};
S.SEC=Object.keys(SEC);
var NAV={prod:["#shop","المنتجات"],post:["#blog","المنشورات"]};
function nav(){var o=[];(D.data.sec||[]).forEach(function(s,i){if(s.off||s.t==="hero"||s.t==="cta"||s.t==="count")return;var n=s.nv||(NAV[s.t]?NAV[s.t][1]:s.h);if(!n||n.length>18||(s.t==="prod"&&!list().length)||(s.t==="post"&&!posts().length))return;o.push('<a href="'+(NAV[s.t]?NAV[s.t][0]:s.t==="contact"?"#contact":"#s"+i)+'">'+E(n)+"</a>")});return o.slice(0,6).join("")}
function logo(){var u=I(D.data.logo);return'<a class="lg" href="#">'+(u?'<img src="'+E(u)+'" alt="">':"")+"<b>"+E(D.name)+"</b></a>"}
function head(){var shop=list().length&&D.data.shop!==0;if(D.data.th.nav==="none")return"";return'<header class="tp '+E(D.data.th.nav||"bar")+'"><div class="w">'+logo()+'<nav id="nv">'+nav()+"</nav>"+(shop?'<a class="ib" href="#cart" aria-label="السلة">'+ic("shopping-cart")+'<em id="cq" hidden></em></a>':"")+(nav()?'<button class="ib mb" type="button" aria-label="القائمة" aria-expanded="false">'+ic("list")+"</button>":"")+"</div></header>"}
function foot(){return'<footer class="fo"><div class="w"><b>'+E(D.name)+"</b>"+(D.data.tag?"<p>"+E(D.data.tag)+"</p>":"")+soc()+'<p class="cr">© <bdi>'+new Date().getFullYear()+"</bdi> "+E(D.name)+'. جميع الحقوق محفوظة لصاحب الموقع.</p></div><div class="by"><a href="/sites/?r=s"'+(O.edit?' tabindex="-1"':"")+'><img src="/assets/mark.webp" alt="" width="24" height="24">أُنشئ على منصة أبو إياد الرقمية</a><button type="button" id="fl">بلّغ عن الموقع</button></div></footer>'}
/* الصفحات */
function find(l,id){return l.filter(function(x){return String(x.id)===id})[0]}
function back(h,t){return'<a class="bk" href="'+h+'">'+ic("arrow-right")+t+"</a>"}
function home(){return(D.data.sec||[]).map(function(s,i){if(s.off||!SEC[s.t])return"";var h=SEC[s.t](s);if(!h)return O.edit?'<section class="s em" data-i="'+i+'"><p>'+ic("info")+"قسم فاضي. اضغط هون وعبّيه، وما بيظهر للزوار وهو فاضي.</p></section>":"";return'<section class="s s-'+s.t+(s.bg?" alt":"")+'" id="'+(s.t==="contact"?"contact":"s"+i)+'" data-i="'+i+'">'+(s.t==="hero"?h:'<div class="w">'+h+"</div>")+"</section>"}).join("")}
function shop(n){var c=cats(),k=n==null?null:c[n],l=list().filter(function(p){return!k||p.cat===k});return'<section class="s"><div class="w">'+back("#","الرئيسية")+'<h1 class="t1">'+E(k||"كل المنتجات")+"</h1>"+(c.length>1?'<nav class="ch"><a href="#shop"'+(k?"":' class="on"')+">الكل</a>"+c.map(function(x,i){return'<a href="#shop-'+i+'"'+(x===k?' class="on"':"")+">"+E(x)+"</a>"}).join("")+"</nav>":"")+'<input class="fs" type="search" placeholder="ابحث عن منتج" aria-label="ابحث عن منتج"><div id="pg">'+grid(l)+"</div></div></section>"}
function one(id){var p=find(list(),id);if(!p)return"";var o=(p.opt||"").split(/[,،\n]/).map(function(x){return x.trim()}).filter(Boolean),can=!p.out&&p.pr!==""&&p.pr!=null&&D.data.shop!==0,rel=list().filter(function(x){return x!==p&&x.cat===p.cat}).slice(0,4);
 return'<section class="s"><div class="w">'+back("#shop","كل المنتجات")+'<div class="od"><div class="im">'+pic(p,"",1)+'</div><div><h1 class="t1">'+E(p.h)+"</h1>"+price(p)+"<p>"+T(p.p)+'</p><form id="ad" data-id="'+E(p.id)+'">'+(o.length?'<fieldset><legend>'+E(p.on||"اختار النوع")+"</legend>"+o.map(function(x,i){return'<label class="op"><input type="radio" name="o" value="'+E(x)+'"'+(i?"":" checked")+"><span>"+E(x)+"</span></label>"}).join("")+"</fieldset>":"")+(can?'<div class="qt"><button type="button" data-q="-1" aria-label="أقل">'+ic("minus")+'</button><output>1</output><button type="button" data-q="1" aria-label="أكثر">'+ic("plus")+'</button></div><button class="bt">'+ic("shopping-cart")+"ضيف للسلة</button>":p.out?'<p class="nt">هالمنتج نفد حالياً.</p>':"")+(wa()?'<a class="bt ln2" target="_blank" rel="noopener" href="'+E(wa("مرحباً، بدي أسأل عن: "+p.h))+'">'+ic("whatsapp-logo")+"اسأل عنه بواتساب</a>":"")+"</form></div></div>"+(rel.length?'<h2 class="t2">منتجات مشابهة</h2>'+grid(rel):"")+"</div></section>"}
function blog(){return'<section class="s"><div class="w">'+back("#","الرئيسية")+'<h1 class="t1">المنشورات</h1><div class="wg">'+posts().map(wcard).join("")+"</div></div></section>"}
function read(id){var p=find(posts(),id);if(!p)return"";return'<section class="s"><article class="w ar">'+back("#blog","كل المنشورات")+'<h1 class="t1">'+E(p.h)+"</h1>"+(p.d?"<time>"+E(p.d)+"</time>":"")+(I(p.img)?pic(p,"",1):"")+'<div class="tx"><p>'+T(p.p)+"</p></div></article></section>"}
function sum(){return cart.reduce(function(n,x){var p=find(list(),x.i);return n+(p?num(p.pr)*x.q:0)},0)}
function ship(t){var s=D.data.ship||{},f=num(s.fee)||0,g=num(s.free);return g&&t>=g?0:f}
function bag(){cart=cart.filter(function(x){return find(list(),x.i)});if(!cart.length)return'<section class="s"><div class="w ctr">'+ic("shopping-cart","xl")+'<h1 class="t1">سلتك فاضية</h1><a class="bt" href="#shop">شوف المنتجات</a></div></section>';
 var t=sum(),f=ship(t),s=D.data.ship||{};return'<section class="s"><div class="w bag">'+back("#shop","كمّل تسوّق")+'<h1 class="t1">السلة</h1><ul>'+cart.map(function(x,i){var p=find(list(),x.i);return"<li>"+pic(p)+"<span><b>"+E(p.h)+"</b>"+(x.o?"<small>"+E(x.o)+"</small>":"")+money(num(p.pr)*x.q)+'</span><div class="qt"><button type="button" data-c="'+i+'" data-q="-1" aria-label="أقل">'+ic(x.q>1?"minus":"trash")+"</button><output>"+x.q+'</output><button type="button" data-c="'+i+'" data-q="1" aria-label="أكثر">'+ic("plus")+"</button></div></li>"}).join("")+'</ul><dl><div><dt>المنتجات</dt><dd>'+money(t)+"</dd></div>"+(s.fee?"<div><dt>التوصيل</dt><dd>"+(f?money(f):"مجاني")+"</dd></div>":"")+'<div class="tt"><dt>المجموع</dt><dd>'+money(t+f)+"</dd></div></dl>"+(s.note?'<p class="nt">'+T(s.note)+"</p>":"")+'<form class="fm" data-k="order"><h2 class="t2">بيانات الطلب</h2><label>اسمك<input name="n" required minlength="2" maxlength="60" autocomplete="name"></label><label>رقم جوالك<input name="t" required inputmode="tel" dir="ltr" maxlength="20" autocomplete="tel"></label><label>العنوان وملاحظاتك<textarea name="m" rows="3" required maxlength="1000"></textarea></label><button class="bt">أكّد الطلب</button><p class="sm">الدفع والتوصيل بينك وبين صاحب الموقع مباشرة. لا تدفع لأي حساب قبل ما تتأكد منه.</p><p class="sy" role="status"></p></form></div></section>'}
function keep(){try{localStorage.setItem(CK,JSON.stringify(cart))}catch(e){}badge()}
function badge(){var q=R.querySelector("#cq"),n=cart.reduce(function(a,x){return a+x.q},0);if(q){q.hidden=!n;q.textContent=n}}
function rpc(n,b){return fetch(B.u+"/rest/v1/rpc/"+n,{method:"POST",headers:{apikey:B.k,"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.text().then(function(t){var j=t?JSON.parse(t):null;if(!r.ok)throw new Error(j&&j.message||"net");return j})})}
S.rpc=rpc;
var last=null;
function draw(){var h=location.hash.slice(1);if(O.edit)h=O.at||"";try{h=decodeURIComponent(h)}catch(e){}var m=/^(p|w)-(.+)$/.exec(h),x="",sc=/^shop(?:-(\d+))?$/.exec(h),pg=1;
 if(m)x=m[1]==="p"?one(m[2]):read(m[2]);else if(sc)x=shop(sc[1]==null?null:+sc[1]);else if(h==="blog")x=blog();else if(h==="cart")x=bag();if(!x){x=home();pg=0}
 var key=pg?h:"home",mn=R.querySelector("main"),same=last===key&&mn;if(!same||O.edit||h==="cart"){R.querySelector("main").innerHTML=x;last=key}
 var tp=R.querySelector(".tp");if(tp)tp.classList.remove("op");badge();tick();
 if(!O.edit){if(pg){if(!same)scrollTo(0,0)}else if(h){var el=d.getElementById(h);if(el)el.scrollIntoView()}else if(same===false)scrollTo(0,0)}}
var iv;function tick(){clearInterval(iv);var c=R.querySelector(".cn");if(!c)return;function f(){var s=Math.max(0,Math.floor((+c.dataset.t-Date.now())/1e3)),v=[[Math.floor(s/86400),"يوم"],[Math.floor(s/3600)%24,"ساعة"],[Math.floor(s/60)%60,"دقيقة"],[s%60,"ثانية"]];[].forEach.call(c.children,function(b,i){b.innerHTML=v[i][0]+"<small>"+v[i][1]+"</small>"})}f();iv=setInterval(f,1e3)}
S.show=function(root,site,opt){R=root;D=site;O=opt||{};D.data=D.data||{};D.data.th=D.data.th||{};K=(window.KITS||{})[D.kind]||{};CK="cart:"+(D.slug||"demo");if(!O.edit)try{cart=JSON.parse(localStorage.getItem(CK))||[]}catch(e){cart=[]}
 var y=root.scrollTop||scrollY;R.className="st k-"+(/^[a-z]+$/.test(D.kind)?D.kind:"x")+(D.data.th.nav==="none"?" nn":"");R.setAttribute("style",S.theme(D.data.th));last=null;
 R.innerHTML=head()+"<main></main>"+foot();draw();if(O.edit)scrollTo(0,y);
 if(R._on)return;R._on=1;
 R.addEventListener("click",click);R.addEventListener("submit",send);R.addEventListener("input",function(e){if(e.target.className!=="fs")return;var q=e.target.value.trim();R.querySelector("#pg").innerHTML=grid(list().filter(function(p){return(p.h+" "+(p.cat||"")).indexOf(q)>-1}))||""});
 if(!O.edit)addEventListener("hashchange",draw)};
function click(e){var t=e.target,b;
 if(O.edit){var a=t.closest("a,button");if(a||t.closest("input,textarea"))e.preventDefault();var s=t.closest("[data-i]");var pc=t.closest('a[href^="#p-"],a[href^="#w-"]');if(O.pick)O.pick(pc?{id:pc.getAttribute("href").slice(1)}:s?{i:+s.dataset.i}:t.closest(".tp,.fo")?{i:"set"}:null);return}
 if(b=t.closest(".mb")){var o=R.querySelector(".tp").classList.toggle("op");b.setAttribute("aria-expanded",o);return}
 if(t.closest("#nv a"))R.querySelector(".tp").classList.remove("op");
 if(t.closest('a[href="#"]')){e.preventDefault();if(location.hash){history.pushState(null,"",location.pathname+location.search);draw()}scrollTo(0,0);return}
 if(b=t.closest("[data-q]")){var q=+b.dataset.q;if(b.dataset.c!=null){var i=+b.dataset.c;cart[i].q=Math.min(99,cart[i].q+q);if(cart[i].q<1)cart.splice(i,1);keep();draw()}else{var out=b.parentNode.querySelector("output");out.textContent=Math.max(1,Math.min(99,+out.textContent+q))}return}
 if(t.closest("#fl"))flag()}
function send(e){if(e.target.getAttribute("method")==="dialog")return;e.preventDefault();if(O.edit)return;var f=e.target;
 if(f.id==="ad"){var o=f.querySelector("[name=o]:checked"),q=+f.querySelector("output").textContent,id=f.dataset.id;o=o?o.value:"";var x=cart.filter(function(c){return c.i===id&&c.o===o})[0];x?x.q=Math.min(99,x.q+q):cart.push({i:id,o:o,q:q});keep();location.hash="cart";return}
 var k=f.dataset.k;if(!k)return;var y=f.querySelector(".sy"),bt=f.querySelector("button"),n=f.n.value.trim(),p=dig(f.t.value),m=f.m.value.trim();if(!/^\d{7,15}$/.test(p)){y.textContent="رقم الجوال مش صحيح.";f.t.focus();return}
 var it=k==="order"?cart.map(function(c){var p=find(list(),c.i);return{h:p.h,o:c.o,q:c.q,p:String(p.pr)}}):[],tot=k==="order"?sum()+ship(sum()):0;
 bt.disabled=true;y.textContent="لحظة...";
 (O.demo?Promise.resolve(0):rpc("site_send",{p_slug:D.slug,p_kind:k,p_name:n,p_phone:p,p_body:m,p_items:it})).then(function(no){
  var msg=k==="order"?"طلب جديد"+(no?" رقم "+no:"")+"\n"+it.map(function(x){return"- "+x.h+(x.o?" ("+x.o+")":"")+" × "+x.q}).join("\n")+"\nالمجموع: "+tot+" "+cur()+"\nالاسم: "+n+"\nالجوال: "+p+"\n"+m:"",w=k==="order"?wa(msg):"";
  if(k==="order"){cart=[];keep()}
  f.innerHTML='<div class="ok">'+ic("check-circle","xl")+"<h2>"+(O.demo?"هاي تجربة. الطلب ما انبعت لحدا.":k==="order"?"وصل طلبك"+(no?" رقم "+E(no):""):"وصلت رسالتك")+"</h2><p>"+(k==="order"?"رح يتواصلوا معك على رقمك لتأكيد الطلب.":"رح يردوا عليك على رقمك.")+"</p>"+(w&&!O.demo?'<a class="bt" target="_blank" rel="noopener" href="'+E(w)+'">'+ic("whatsapp-logo")+"ابعت نسخة بواتساب</a>":"")+"</div>";
  var u=R.querySelector(".bag ul");if(k==="order"&&u){[].forEach.call(R.querySelectorAll(".bag ul,.bag dl,.bag .nt"),function(z){z.remove()})}
 }).catch(function(er){bt.disabled=false;y.textContent=er.message==="slow_down"?"في رسائل كثيرة هلأ. استنى شوي وجرّب.":er.message==="bad_text"?"تأكد من الاسم والرقم والرسالة.":"ما انبعت. تأكد من الإنترنت وجرّب كمان مرة."})}
function flag(){if(O.demo||!D.slug)return;var g=d.createElement("dialog");g.className="fd";g.innerHTML='<form method="dialog"><h2>بلّغ عن الموقع</h2><label>السبب<select name="r"><option value="scam">نصب أو احتيال</option><option value="copy">سرقة اسم أو محتوى</option><option value="bad">محتوى مسيء</option><option value="other">سبب ثاني</option></select></label><label>التفاصيل<textarea name="n" rows="3" maxlength="500"></textarea></label><button class="bt" value="ok">ابعت البلاغ</button><button class="bt ln2" value="">إلغاء</button></form>';R.appendChild(g);g.showModal();
 g.onclose=function(){var f=g.querySelector("form");if(g.returnValue==="ok")rpc("site_flag",{p_slug:D.slug,p_reason:f.r.value,p_note:f.n.value}).then(function(){alert("وصل بلاغك لإدارة المنصة، شكراً إلك.")},function(){alert("ما انبعت البلاغ. جرّب كمان مرة.")});g.remove()}}
window.SITE=S})();
