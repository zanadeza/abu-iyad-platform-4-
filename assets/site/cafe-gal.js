/* معرض قوالب المنيو */
(function(){"use strict";var d=document,f=d.getElementById("evn"),o=d.getElementById("evo"),l=[].slice.call(d.querySelectorAll("#evs .ev"));
function sv(){try{sessionStorage.setItem("cf-n",f.a.value.trim())}catch(e){}}
try{f.a.value=sessionStorage.getItem("cf-n")||""}catch(e){}
f.a.addEventListener("input",sv);f.addEventListener("submit",function(e){e.preventDefault();sv();d.getElementById("all").scrollIntoView({behavior:"smooth"})});
o.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;[].forEach.call(o.children,function(x){x.setAttribute("aria-pressed",x===b)});l.forEach(function(x){x.hidden=!!b.dataset.o&&x.dataset.oc!==b.dataset.o})});
var h=d.getElementById(location.hash.slice(1));if(h&&h.className==="ev")setTimeout(function(){h.scrollIntoView({block:"center"})},300)})();
