/* الدخول والاتصال بالخادم، مشترك بين لوحة التحكم وصفحة الحساب والمنشورات */
(function(){"use strict";
var C=window.SB,K="ab-ses",A={};
A.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt()+";"})};
var MSG={login:"سجّل دخولك أول",blocked:"حسابك موقوف. تواصل مع المسؤول",forbidden:"ما عندك صلاحية لهالخطوة",slow_down:"عملت محاولات كثيرة. استنى شوي وجرّب كمان مرة",bad_text:"النص قصير أو طويل زيادة. تأكد من الخانات",bad_name:"الاسم لازم يكون من حرفين لـ40 حرف",too_many:"وصلت الحد الأقصى من المحفوظات",need_title:"اكتب عنوان للمنشور",need_body:"اكتب نص المنشور",bad_section:"اختار القسم",bad_image:"الصورة ما زبطت. جرّب صورة JPG أو PNG",too_many_images:"أكثر إشي 8 صور بالمنشور",too_long:"في خانة أطول من المسموح",bad_url:"في رابط مش صحيح. لازم يبدأ بـ https://",bad_date:"في تاريخ مش صحيح",bad_phone:"رقم الواتساب أرقام بس، مع رمز الدولة",bad_email:"الإيميل مش صحيح",changed:"حدا عدّل هالمنشور قبلك. افتحه من جديد عشان ما يضيع تعديله",missing:"المنشور مش موجود. ممكن انحذف",github_token:"مفتاح النشر منتهي أو ناقص. لازم المسؤول يجدده",github:"خدمة النشر مش متاحة هلأ. جرّب بعد دقيقة",unconfirmed:"هالحساب لسا ما أكّد إيميله، فما بينفع يصير أدمن",invalid_credentials:"الإيميل أو كلمة السر غلط",email_not_confirmed:"أكّد إيميلك أول من الرسالة اللي وصلتك",user_already_exists:"في حساب بهالإيميل. سجّل دخول",weak_password:"كلمة السر ضعيفة. خليها 8 حروف أو أكثر",same_password:"هاي نفس كلمة السر القديمة",over_email_send_rate_limit:"انبعتت رسائل كثيرة. جرّب بعد ساعة",email_address_invalid:"الإيميل مش صحيح",email_address_not_authorized:"التسجيل بالإيميل مش مفعّل لسا",validation_failed:"تأكد من الإيميل وكلمة السر",signup_disabled:"التسجيل مغلق حالياً",tg_token:"مفتاح البوت مش صحيح. انسخه كمان مرة من BotFather",tg_net:"تيليجرام ما رد. جرّب بعد دقيقة",tg_busy:"البوت مستخدم بمكان ثاني. اعمل بوت جديد للموقع",tg_rights:"البوت ما معه صلاحية يبعت هون. خليه مشرف",site_missing:"الموقع مش موجود",site_data:"في خطأ ببيانات الموقع",site_big:"الموقع صار كبير زيادة. قلل النصوص أو العناصر",site_name:"اسم الموقع من حرفين لـ60 حرف",site_confirm:"أكّد إيميلك أول من الرسالة اللي وصلتك",site_limit:"وصلت عدد المواقع المجانية المسموح",site_changed:"انفتح الموقع وتعدّل من جهاز ثاني. حدّث الصفحة",site_stopped:"إدارة المنصة أوقفت هالموقع. تواصل معنا",inv_need:"اكتب الاسم وحدد اليوم والساعة قبل النشر",site_contact:"حط رقم واتساب أو جوال أو إيميل بالإعدادات قبل النشر",site_words:"الموقع بيطلب كلمة سر أو رمز تحقق أو رقم بطاقة. هاد ممنوع",site_name_reserved:"هالاسم تابع لجهة رسمية أو شركة. إذا بتمثلها، تواصل معنا",bad_slug:"الرابط من 3 لـ30 حرف: إنجليزي صغير وأرقام وشرطة بالنص",slug_reserved:"هالرابط محجوز. اختار غيره",slug_taken:"هالرابط مأخوذ. اختار غيره",bad_table:"الباركود قديم. امسح باركود المحل كمان مرة",bad_coupon:"كود الخصم مش صحيح",tg_off:"بوت تيليجرام مش جاهز هلأ. جرّب بعد دقيقتين",tg_full:"وصلت أكثر عدد جهات: 5",bad_whole:"رمز التاجر مش صحيح أو توقف",whole_min:"الطلب أقل من الحد الأدنى للجملة",spin_phone:"هالكود مربوط برقم ثاني. اكتب نفس الرقم اللي لفّيت فيه الدولاب",img_big:"الصورة كبيرة أو وصلت الحد المسموح من الصور",net:"ما في اتصال. تأكد من الإنترنت وجرّب كمان مرة"};
A.msg=function(e){var c=String(e&&e.message||e);return MSG[c]||MSG[c.split(":")[0]]||"صار خطأ. جرّب كمان مرة"};
function get(){try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}}
function put(s){try{s?localStorage.setItem(K,JSON.stringify(s)):localStorage.removeItem(K)}catch(e){}}
function keep(j){var s={a:j.access_token,r:j.refresh_token,e:Date.now()+(j.expires_in||3600)*1e3};put(s);return s}
function call(path,o){o=o||{};var h={apikey:C.k,"Content-Type":"application/json"};if(o.t)h.Authorization="Bearer "+o.t;
 return fetch(C.u+path,{method:o.m||"POST",headers:h,body:o.b===undefined?undefined:JSON.stringify(o.b)}).catch(function(){throw new Error("net")}).then(function(r){return r.text().then(function(x){var j=null;try{j=x?JSON.parse(x):null}catch(e){}
  if(!r.ok){var er=new Error(j&&(j.error_code||j.error||(j.code==="P0001"&&j.message))||(r.status===401?"login":"server"));er.status=r.status;throw er}return j})})}
var fl=null;
A.ses=get;
function fresh(){var s=get();if(!s)return Promise.reject(new Error("login"));if(s.e-Date.now()>6e4)return Promise.resolve(s.a);
 return call("/auth/v1/token?grant_type=refresh_token",{b:{refresh_token:s.r}}).then(function(j){return keep(j).a},function(e){if(e.message!=="net"&&e.status<500){put(null);throw new Error("login")}throw e})}
A.tok=function(){if(!fl){fl=(navigator.locks?navigator.locks.request("ab-tok",fresh):fresh());fl.then(function(){fl=null},function(){fl=null})}return fl};
A.rpc=function(n,b,open){return(open?Promise.resolve(null):A.tok()).then(function(t){return call("/rest/v1/rpc/"+n,{t:t,b:b||{}})})};
A.fn=function(a,b){return A.tok().then(function(t){return call("/functions/v1/publish",{t:t,b:Object.assign({action:a},b)})})};
A.tg=function(a,b){return A.tok().then(function(t){return call("/functions/v1/tg",{t:t,b:Object.assign({action:a},b)})})};
A.up=function(blob){return A.tok().then(function(t){var id=JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub,n=id+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+(blob.type==="image/webp"?".webp":".jpg");
 return fetch(C.u+"/storage/v1/object/sites/"+n,{method:"POST",headers:{apikey:C.k,Authorization:"Bearer "+t,"Content-Type":blob.type,"cache-control":"31536000"},body:blob}).catch(function(){throw new Error("net")}).then(function(r){if(!r.ok)throw new Error("img_big");return C.u+"/storage/v1/object/public/sites/"+n})})};
function me(t){return JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub}
A.imgs=function(){return A.tok().then(function(t){var m=me(t);return call("/storage/v1/object/list/sites",{t:t,b:{prefix:m+"/",limit:1000}}).then(function(l){return l.map(function(x){return m+"/"+x.name})})})};
A.imgdel=function(l){return A.tok().then(function(t){return call("/storage/v1/object/sites",{m:"DELETE",t:t,b:{prefixes:l}})})};
A.login=function(e,p){return call("/auth/v1/token?grant_type=password",{b:{email:e,password:p}}).then(keep)};
A.signup=function(e,p,n){return call("/auth/v1/signup?redirect_to="+encodeURIComponent(C.b+"/account/"),{b:{email:e,password:p,data:{name:n}}}).then(function(j){if(j&&j.access_token){keep(j);return true}return false})};
A.recover=function(e){return call("/auth/v1/recover?redirect_to="+encodeURIComponent(C.b+"/account/"),{b:{email:e}})};
A.newpw=function(p,t){return(t?Promise.resolve(t):A.tok()).then(function(t){return call("/auth/v1/user",{m:"PUT",t:t,b:{password:p}})})};
A.out=function(){var s=get();put(null);return s?call("/auth/v1/logout?scope=local",{t:s.a}).catch(function(){}):Promise.resolve()};
function b64(u){return btoa(String.fromCharCode.apply(null,u)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
A.google=function(next){var v=b64(crypto.getRandomValues(new Uint8Array(48)));sessionStorage.setItem("ab-pk",v);sessionStorage.setItem("ab-nx",next||"");
 return crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)).then(function(h){location.href=C.u+"/auth/v1/authorize?provider=google&redirect_to="+encodeURIComponent(C.b+"/account/")+"&code_challenge="+b64(new Uint8Array(h))+"&code_challenge_method=s256"})};
/* زر قوقل من عنوان الموقع نفسه. إذا ما تحمّل، بيضل الزر العادي */
var gs=null;
function gload(){return gs||(gs=new Promise(function(ok,no){var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client?hl=ar";s.async=true;s.onload=ok;s.onerror=function(){gs=null;no(new Error("net"))};document.head.appendChild(s)}).then(function(){var raw=b64(crypto.getRandomValues(new Uint8Array(32)));
 return crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw)).then(function(h){var hex=[].map.call(new Uint8Array(h),function(x){return("0"+x.toString(16)).slice(-2)}).join("");
  google.accounts.id.initialize({client_id:C.gc,nonce:hex,ux_mode:"popup",auto_select:false,callback:function(r){A.gcb&&A.gcb(call("/auth/v1/token?grant_type=id_token",{b:{provider:"google",id_token:r.credential,nonce:raw}}).then(keep))}})})}))}
A.gbtn=function(el,cb){if(!C.gc||!window.crypto||!crypto.subtle)return Promise.reject(new Error("net"));return gload().then(function(){if(!el.isConnected)return;A.gcb=cb;google.accounts.id.renderButton(el,{type:"standard",theme:"outline",size:"large",text:"signin_with",shape:"rectangular",locale:"ar",width:Math.min(400,Math.max(200,el.clientWidth||320))})})};
/* الرجوع من قوقل أو من رسالة الإيميل */
A.back=function(){var q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),code=q.get("code"),v=sessionStorage.getItem("ab-pk");
 if(!(code||h.get("access_token")||h.get("error")||q.get("error")))return Promise.resolve(null);
 history.replaceState(null,"",location.pathname);
 if(code&&v){sessionStorage.removeItem("ab-pk");return call("/auth/v1/token?grant_type=pkce",{b:{auth_code:code,code_verifier:v}}).then(function(j){keep(j);return{ok:"in",next:sessionStorage.getItem("ab-nx")}})}
 if(h.get("type")==="recovery")return Promise.resolve({ok:"pw",t:h.get("access_token")});
 if(h.get("error")||q.get("error")){sessionStorage.removeItem("ab-pk");var no=(q.get("error")||h.get("error"))==="access_denied";return Promise.resolve({ok:v?(no?"cancel":"google"):"bad"})}
 return Promise.resolve({ok:"confirmed"})};
A.when=function(x){var m=(Date.now()-new Date(x))/6e4;if(m<1)return"هلأ";if(m<60)return"قبل "+Math.round(m)+" دقيقة";if(m<1440)return"قبل "+Math.round(m/60)+" ساعة";return new Date(x).toLocaleDateString("ar-u-nu-latn",{day:"numeric",month:"numeric",year:"numeric"})};
A.safe=function(u){return/^(https?:\/\/|\/(?!\/))/i.test(u||"")?u:"#"};
window.AB=A})();
