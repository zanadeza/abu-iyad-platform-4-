/* صفحة حسابي: دخول، تسجيل، محفوظات، تعليقات، اقتراحات */
(function(){"use strict";var A=window.AB,d=document,box=d.getElementById("acc"),E=A.esc,root=d.body.dataset.root||"",D=null,q0=new URLSearchParams(location.search).get("next")||"",next=/^\d+$/.test(q0)||q0==="panel"?q0:"",rec=null;
var ST={pending:"بانتظار الموافقة",approved:"منشور",rejected:"مرفوض",done:"تمت المعالجة"};
function note(t,bad){var n=d.getElementById("say");if(n){n.textContent=t||"";n.className="say"+(bad?" bad":"")}}
function go(b,p){b.disabled=true;note("");return p.then(function(x){b.disabled=false;return x},function(e){b.disabled=false;note(A.msg(e),true);return Promise.reject(e)})}
function fld(n,l,t,x){return'<label class="fl"><span>'+l+'</span><input name="'+n+'" type="'+t+'" '+(x||"")+"></label>"}
var GB=window.SB.g?'<button type="button" class="btn gb" id="gg"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.3 0 11.6-2.1 15.8-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.1 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>الدخول بحساب Google</button><p class="or">أو بالإيميل</p>':"";
function door(m,t){var up=m==="up";
 box.innerHTML='<h1>'+(up?"إنشاء حساب":m==="lost"?"نسيت كلمة السر":m==="pw"?"كلمة سر جديدة":"تسجيل الدخول")+"</h1>"+(m==="in"||up?'<p class="sub">احفظ المنشورات، وعلّق، واقترح روابط جديدة.</p>'+GB:"")+'<form id="f" class="frm">'+(up?fld("n","اسمك (بيظهر مع تعليقاتك)","text",'required minlength="2" maxlength="40" autocomplete="name"'):"")+(m!=="pw"?fld("e","الإيميل","email",'required dir="ltr" autocomplete="email"'):"")+(m!=="lost"?fld("p",m==="in"?"كلمة السر":"كلمة السر (8 حروف أو أكثر)","password",'required dir="ltr" minlength="'+(m==="in"?1:8)+'" autocomplete="'+(m==="in"?"current-password":"new-password")+'"'):"")+'<button class="btn">'+(up?"أنشئ الحساب":m==="lost"?"ابعت رابط التغيير":m==="pw"?"احفظ كلمة السر":"ادخل")+'</button></form><p id="say" class="say" role="status"></p><div class="alt">'+(m==="in"?'<button type="button" class="btn alt2 up2" data-m="up">إنشاء حساب جديد</button><button type="button" data-m="lost">نسيت كلمة السر</button>':m!=="pw"?'<button type="button" data-m="in">عندي حساب، بدي أدخل</button>':"")+"</div>"+(up?'<p class="sm">بإنشاء الحساب بتوافق على <a href="'+root+'terms/">سياسة الاستخدام</a> و<a href="'+root+'privacy/">سياسة الخصوصية</a>.</p>':"");
 if(t)note(t);
 var g=d.getElementById("gg");if(g)g.onclick=function(){A.google(next)};
 d.getElementById("f").onsubmit=function(ev){ev.preventDefault();var f=ev.target,b=f.querySelector(".btn");
  if(m==="in")go(b,A.login(f.e.value.trim(),f.p.value)).then(function(){start()},function(){});
  else if(up)go(b,A.signup(f.e.value.trim(),f.p.value,f.n.value.trim())).then(function(ok){ok?start():door("in","بعتنالك رسالة على إيميلك. افتحها واضغط رابط التأكيد، وبعدها ادخل من هون. إذا ما لقيتها، شوف البريد غير المرغوب.")},function(){});
  else if(m==="lost")go(b,A.recover(f.e.value.trim())).then(function(){note("إذا الإيميل مسجّل عنا، وصلك رابط تغيير كلمة السر.")},function(){});
  else go(b,A.newpw(f.p.value,rec)).then(function(){rec=null;door("in","تغيّرت كلمة السر. ادخل فيها.")},function(){})};
 [].forEach.call(box.querySelectorAll("[data-m]"),function(x){x.onclick=function(){door(x.dataset.m)}})}
function posts(){return D?Promise.resolve(D):fetch(root+"assets/panel.json").then(function(r){return r.json()}).then(function(j){D={};j.posts.forEach(function(p){D[p.i]=p});return D})}
function start(){A.rpc("me").then(function(u){
 if(!u)throw new Error("login");if(u.blocked){box.innerHTML='<h1>حسابك موقوف</h1><p class="sub">تواصل معنا إذا بتعتقد إنه في خطأ.</p><div class="alt"><button type="button" id="out">خروج</button></div>';return bye()}
 if(next){var n=next;next="";if(n!=="panel"||u.role!=="user"){location.href=root+n+"/";return}}
 return Promise.all([A.rpc("my_stuff"),posts()]).then(function(r){draw(u,r[0])})}).catch(function(e){e.message==="login"?door("in"):(door("in"),note(A.msg(e),true))})}
function bye(){d.getElementById("out").onclick=function(){try{localStorage.removeItem("ab-sv")}catch(e){}A.out().then(function(){door("in")})}}
function li(p,x){var t=D[p];return'<li><a href="'+root+p+'/">'+E(t?t.t:"منشور "+p)+"</a>"+(x||"")+"</li>"}
function draw(u,s){try{localStorage.setItem("ab-sv",JSON.stringify(s.saves))}catch(e){}
 box.innerHTML='<h1>أهلاً '+E(u.name)+"</h1>"+(u.role!=="user"?'<a class="btn" href="'+root+'panel/">افتح لوحة التحكم</a>':"")+'<p id="say" class="say" role="status"></p>'+
 '<h2>المحفوظات ('+s.saves.length+')</h2><ul class="ls">'+(s.saves.map(function(p){return li(p,'<button type="button" data-un="'+p+'">شيلها</button>')}).join("")||'<li class="no">ما حفظت إشي لسا. افتح أي منشور واضغط "احفظ بحسابي".</li>')+"</ul>"+
 '<h2>اقترح منشور أو رابط</h2><form id="sg" class="frm">'+fld("t","شو الموضوع؟","text",'required minlength="3" maxlength="160"')+fld("u","الرابط (إذا في)","url",'dir="ltr" placeholder="https://" maxlength="500"')+'<label class="fl"><span>تفاصيل بتساعدنا</span><textarea name="n" rows="3" maxlength="1000"></textarea></label><button class="btn">ابعت الاقتراح</button></form>'+
 (s.suggestions.length?'<h2>اقتراحاتي</h2><ul class="ls">'+s.suggestions.map(function(x){return"<li><span>"+E(x.title)+"</span><em>"+ST[x.status]+"</em></li>"}).join("")+"</ul>":"")+
 (s.comments.length?'<h2>تعليقاتي</h2><ul class="ls">'+s.comments.map(function(x){return li(x.post,"<p>"+E(x.body)+"</p><em>"+ST[x.status]+'</em><button type="button" data-dc="'+x.id+'">احذف</button>')}).join("")+"</ul>":"")+
 (s.reports.length?'<h2>بلاغاتي</h2><ul class="ls">'+s.reports.map(function(x){return li(x.post,"<em>"+ST[x.status]+"</em>")}).join("")+"</ul>":"")+
 '<h2>إعدادات الحساب</h2><form id="nm" class="frm">'+fld("n","اسمك","text",'required minlength="2" maxlength="40" value="'+E(u.name)+'"')+'<button class="btn alt2">احفظ الاسم</button></form><div class="alt"><button type="button" id="out">خروج</button>'+(u.role!=="owner"?'<button type="button" id="del" class="red">احذف حسابي</button>':"")+"</div>";
 bye();
 [].forEach.call(box.querySelectorAll("[data-un]"),function(b){b.onclick=function(){go(b,A.rpc("toggle_save",{p_post:+b.dataset.un})).then(start,function(){})}});
 [].forEach.call(box.querySelectorAll("[data-dc]"),function(b){b.onclick=function(){go(b,A.rpc("del_my_comment",{p_id:+b.dataset.dc})).then(start,function(){})}});
 d.getElementById("sg").onsubmit=function(e){e.preventDefault();var f=e.target;go(f.querySelector(".btn"),A.rpc("suggest",{p_title:f.t.value,p_url:f.u.value,p_note:f.n.value})).then(function(){start();setTimeout(function(){note("وصل اقتراحك، شكراً إلك")},700)},function(){})};
 d.getElementById("nm").onsubmit=function(e){e.preventDefault();var f=e.target;go(f.querySelector(".btn"),A.rpc("set_name",{p_name:f.n.value})).then(start,function(){})};
 var x=d.getElementById("del");if(x)x.onclick=function(){if(x.dataset.ok){go(x,A.fn("bye")).then(function(){A.out();door("in","انحذف حسابك وكل بياناته.")},function(){})}else{x.dataset.ok=1;x.textContent="متأكد؟ اضغط كمان مرة للحذف النهائي"}}}
A.back().then(function(r){if(r&&r.next)next=/^\d+$|^panel$/.test(r.next)?r.next:"";if(r&&r.ok==="pw"){rec=r.t;door("pw")}else if(r&&r.ok==="confirmed")door("in","تأكد إيميلك. ادخل هلأ.");else if(r&&/bad|google|cancel/.test(r.ok)){door("in");note(r.ok==="google"?"الدخول بحساب Google مش زابط هلأ. ادخل بالإيميل، أو جرّب بعد شوي.":r.ok==="cancel"?"انلغى الدخول بحساب Google.":"الرابط انتهت صلاحيته. اطلب رابط جديد.",true)}else A.ses()?start():door("in")}).catch(function(e){door("in");note(A.msg(e),true)});
})();
