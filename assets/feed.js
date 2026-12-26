/* الفيد: منشور بملء الشاشة، سحب لفوق */
(function(){
var F=window.FEED,d=document,sc=d.getElementById("fsc"),tb=d.getElementById("ftb"),fd=d.getElementById("fd"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;if(!F||!sc)return;
function E(s){return String(s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt()+";"})}
function ic(k){return'<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">'+F.ic[k]+"</svg>"}
var saved=[];try{saved=JSON.parse(localStorage.getItem("saved"))||[]}catch(e){}
var by={};F.p.forEach(function(p){(by[p.s]=by[p.s]||[]).push(p)});
var cur=new URLSearchParams(location.search).get("s")||"",want=location.hash.slice(1);if(cur!=="saved"&&!by[cur])cur="";
function mix(){var o=[],q=["books","aid","nursing","grants","sims","news","edu","orgs","wallets","topup","unis","ai"].map(function(k){return by[k]||[]}),m=Math.max.apply(0,q.map(function(a){return a.length}));for(var i=0;i<m;i++)q.forEach(function(a){if(a[i])o.push(a[i])});return o}
function list(){return cur==="saved"?F.p.filter(function(p){return saved.indexOf(p.i)>-1}):cur?by[cur]:mix()}
function card(p,i){var c=p.c?2:i%5,sv=saved.indexOf(p.i)>-1,u="../"+p.i+"/",wa="https://wa.me/"+F.w+"?text="+encodeURIComponent("مرحباً، أريد الاشتراك في: "+p.t+"\n"+F.b+"/"+p.i+"/");
 return'<article class="fa f'+c+'" data-i="'+p.i+'"><div class="art">'+(p.c?'<img class="full" src="../'+E(p.g)+'" alt=""><i class="shd"></i>':ic(p.s)+'<div class="tile">'+(p.g?'<img src="../'+E(p.g)+'" alt="" loading="lazy">':ic(p.s))+"</div>")+'</div><div class="cap"><small>'+E(F.n[p.s])+(p.d?"، "+E(p.d):"")+"</small><h2>"+E(p.t)+"</h2>"+(p.p?'<div class="fpr">'+E(p.p)+(/^\d/.test(p.p)?" <span>شيكل</span>":"")+"</div>":p.m?"<p>"+E(p.m)+"</p>":"")+'<div class="fgo">'+(p.p&&F.w?'<a class="g1" href="'+wa+'" target="_blank" rel="noopener">اطلبها واتساب</a><a class="g2" href="'+u+'">التفاصيل</a>':'<a class="g1" href="'+u+'">اقرأ المنشور</a>')+'</div></div><div class="fs"><button type="button" data-sv aria-pressed="'+sv+'">'+ic("save")+"<span>"+(sv?"محفوظ":"احفظ")+'</span></button><button type="button" data-sh>'+ic("share")+"<span>شارك</span></button></div></article>"}
function paint(){var h=sc.clientHeight||1,y=sc.scrollTop/h,k=sc.children;for(var i=Math.max(0,Math.floor(y)-1);i<Math.min(k.length,y+2);i++)k[i].style.setProperty("--y",(i-y).toFixed(3));var a=k[Math.round(y)];fd.classList.toggle("lt",!!a&&/f[14]/.test(a.className));return a}
var tm;sc.addEventListener("scroll",function(){requestAnimationFrame(paint);clearTimeout(tm);tm=setTimeout(function(){var a=paint();if(a&&a.dataset.i)history.replaceState(null,"",(cur?"?s="+cur:location.pathname)+"#"+a.dataset.i)},180)},{passive:true});
function show(k,id){cur=k;var l=list();sc.innerHTML=l.map(card).join("")||'<article class="fa f2"><div class="cap"><h2>ما حفظت إشي لسا</h2><p>اضغط "احفظ" على أي منشور وبتلاقيه هون.</p></div></article>';var n=l.findIndex(function(p){return p.i===id});
 if(id&&n<0&&k){show("",id);return}sc.scrollTop=n>0?n*sc.clientHeight:0;[].forEach.call(tb.children,function(b){var on=b.dataset.f===k;b.setAttribute("aria-pressed",on);if(on){var r=b.getBoundingClientRect();tb.scrollBy({left:r.left+r.width/2-innerWidth/2,behavior:calm?"auto":"smooth"})}});paint()}
tb.innerHTML=[["","لك"],["saved","المحفوظ"]].concat(["aid","news","nursing","edu","grants","unis","orgs","wallets","books","sims","topup","ai"].filter(function(k){return by[k]}).map(function(k){return[k,F.n[k]]})).map(function(t){return'<button type="button" data-f="'+t[0]+'">'+E(t[1])+"</button>"}).join("");
tb.onclick=function(e){var b=e.target.closest("button");if(!b)return;show(b.dataset.f);history.replaceState(null,"",cur?"?s="+cur:location.pathname);if(!calm&&sc.animate)sc.animate([{opacity:0,transform:"scale(1.06)"},{opacity:1,transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.8,.2,1)"})};
sc.onclick=function(e){var a=e.target.closest(".fa"),b=e.target.closest("button"),l=e.target.closest('a[href^="../"]');if(l){var t=a.querySelector(".tile");if(t)t.style.viewTransitionName="cover";return}if(!b)return;var id=a.dataset.i,s=b.querySelector("span");
 if("sv"in b.dataset){var n=saved.indexOf(id);if(n<0)saved.unshift(id);else saved.splice(n,1);try{localStorage.setItem("saved",JSON.stringify(saved))}catch(x){}b.setAttribute("aria-pressed",n<0);s.textContent=n<0?"محفوظ":"احفظ";return}
 var u=F.b+"/"+id+"/",ti=a.querySelector("h2").textContent;if(navigator.share)navigator.share({title:ti,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){s.textContent="انتسخ";setTimeout(function(){s.textContent="شارك"},1600)},function(){})};
addEventListener("pageshow",function(){[].forEach.call(d.querySelectorAll(".tile"),function(t){t.style.viewTransitionName=""})});
var ow=sc.clientHeight;addEventListener("resize",function(){var i=Math.round(sc.scrollTop/ow);ow=sc.clientHeight;sc.scrollTop=i*ow;paint()});
show(cur,want);
})();
