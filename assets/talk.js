/* تحت كل منشور: حفظ، بلاغ، تعليقات */
(function(){"use strict";var A=window.AB,r=document.getElementById("talk");if(!A||!r)return;var id=+r.dataset.p,E=A.esc,$=function(s){return r.querySelector(s)},root=document.body.dataset.root||"",say=$(".tk-say"),gone=false;
function msg(t,bad){say.textContent=t;say.className="tk-say"+(bad?" bad":"")}
function need(){if(A.ses())return true;location.href=root+"account/?next="+id;return false}
function busy(b,p){b.disabled=true;return p.catch(function(e){if(e.message==="login"){location.href=root+"account/?next="+id;return}msg(A.msg(e),true);throw e}).then(function(x){b.disabled=false;return x},function(){b.disabled=false;return Promise.reject()})}
var sv=$("[data-save]"),SS="ab-sv";function mine(){try{return JSON.parse(localStorage.getItem(SS))||[]}catch(e){return[]}}
function mark(on){sv.setAttribute("aria-pressed",on);sv.querySelector("span").textContent=on?"محفوظ بحسابك":"احفظ بحسابي"}
mark(!!A.ses()&&mine().indexOf(id)>-1);
sv.onclick=function(){if(need())busy(sv,A.rpc("toggle_save",{p_post:id})).then(function(on){var m=mine().filter(function(x){return x!==id});if(on)m.push(id);try{localStorage.setItem(SS,JSON.stringify(m))}catch(e){}mark(on);msg(on?"انحفظ. بتلاقيه بصفحة حسابي":"انشال من المحفوظات")},function(){})};
var rf=$(".tk-rep");$("[data-rep]").onclick=function(){if(need()){rf.hidden=!rf.hidden;if(!rf.hidden)rf.querySelector("select").focus()}};
rf.onsubmit=function(e){e.preventDefault();busy(rf.querySelector("button"),A.rpc("report",{p_post:id,p_reason:rf.reason.value,p_note:rf.note.value})).then(function(){rf.hidden=true;rf.reset();msg("وصل بلاغك، شكراً إلك")},function(){})};
var cf=$(".tk-new"),ta=cf.querySelector("textarea");ta.onfocus=function(){if(!A.ses()){ta.blur();need()}};
cf.onsubmit=function(e){e.preventDefault();if(!need())return;busy(cf.querySelector("button"),A.rpc("add_comment",{p_post:id,p_body:ta.value})).then(function(){ta.value="";msg("انبعت تعليقك. بيظهر بعد موافقة المسؤول");load()},function(){})};
function load(){A.rpc("comments_for",{p_post:id},true).then(function(l){$(".tk-n").textContent=l.length?"("+l.length+")":"";$(".tk-l").innerHTML=l.map(function(c){return'<li><b>'+E(c.name)+"</b>"+(c.staff?'<i>فريق المنصة</i>':"")+"<time>"+A.when(c.at)+"</time><p>"+E(c.body).replace(/\n/g,"<br>")+"</p></li>"}).join("")||'<li class="no">ما في تعليقات لسا. ابدأ إنت.</li>'}).catch(function(){$(".tk-l").innerHTML='<li class="no">التعليقات مش متاحة هلأ.</li>'})}
if(window.IntersectionObserver)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();if(!gone){gone=true;load()}}},{rootMargin:"300px"}).observe(r);else load();
})();
