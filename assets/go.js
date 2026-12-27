/* صفحة الرابط: نفس محتوى الصفحة الأصلية مع زر الرابط ظاهر. الرابط يُقرأ من صفحتنا نفسها، فلا يمكن تمرير رابط غريب بالعنوان */
(function(){
var d=document,q=new URLSearchParams(location.search),s=q.get("s")||"",n=q.get("n")||"",pg=d.getElementById("gopg"),h=d.getElementById("goh");
function bad(){h.textContent="ما قدرنا نجيب الرابط";var p=d.createElement("p"),a=d.createElement("a");a.className="btn";a.textContent="ارجع للصفحة وجرّب مرة ثانية";a.href=/^\/(?!\/)[^\\]*$/.test(s)?s:"../";p.appendChild(a);h.after(p);d.getElementById("gomore").hidden=false}
if(!/^\/(?!\/)[\w\-%.\/]*$/.test(s)||!/^\d{1,3}$/.test(n))return bad();
fetch(s).then(function(r){return r.ok&&new URL(r.url).origin===location.origin?r.text():Promise.reject()}).then(function(t){
 var o=new DOMParser().parseFromString(t,"text/html"),l=o.querySelector('a[data-w="'+n+'"]');if(!l||!/^https?:\/\//.test(l.getAttribute("href")))return bad();
 var u=l.getAttribute("href"),host=new URL(u).hostname.replace(/^www\./,""),art=o.querySelector("article.article"),lab=(l.textContent||"").trim();
 var bx=d.createElement("section");bx.className="gobx";
 bx.innerHTML='<p><b>الرابط جاهز</b></p><a class="btn" target="_blank" rel="noopener nofollow"></a><small>بيفتح موقع <bdi dir="ltr"></bdi></small>';
 var a=bx.querySelector("a");a.href=u;a.textContent=lab||"افتح الرابط";bx.querySelector("bdi").textContent=host;
 if(art&&art.querySelector(".body")){
  [].forEach.call(art.querySelectorAll("script,.ad,.talk,.share,.go,#talk"),function(x){x.remove()});
  [].forEach.call(art.querySelectorAll("[id]"),function(x){x.removeAttribute("id")});
  [].forEach.call(art.querySelectorAll("a[data-w]"),function(x){x.removeAttribute("data-w")});
  var b=art.querySelector(".body");(art.querySelector(".meta")||art.querySelector("h1")).after(bx);b.after(bx.cloneNode(true));
  [].forEach.call(art.querySelectorAll("img"),function(x){x.removeAttribute("loading")});
  pg.replaceChildren(d.adoptNode(art));d.title=o.title;
 }else{h.textContent=lab||"الرابط جاهز";h.after(bx);d.getElementById("gomore").hidden=false}
}).catch(bad);
})();
