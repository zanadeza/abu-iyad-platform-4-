/* الطقس: البيانات من معهد الأرصاد النرويجي MET Norway (CC BY 4.0) */
(function(){
var I={"sun": "<path d=\"M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z\" opacity=\"0.2\"/><path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"/>", "moon-stars": "<path d=\"M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z\" opacity=\"0.2\"/><path d=\"M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z\"/>", "cloud": "<path d=\"M240,128a80,80,0,0,1-80,80H72A56,56,0,1,1,85.92,97.74l0,.1A80,80,0,0,1,240,128Z\" opacity=\"0.2\"/><path d=\"M160,40A88.09,88.09,0,0,0,81.29,88.67,64,64,0,1,0,72,216h88a88,88,0,0,0,0-176Zm0,160H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.11A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,72,72Z\"/>", "cloud-sun": "<path d=\"M139.84,84.41v0a68.22,68.22,0,0,0-41.65,46v-.11a44.08,44.08,0,0,0-38.54,5h0a48,48,0,1,1,80.19-50.94Z\" opacity=\"0.2\"/><path d=\"M164,72a76.2,76.2,0,0,0-20.26,2.73,55.63,55.63,0,0,0-9.41-11.54l9.51-13.57a8,8,0,1,0-13.11-9.18L121.22,54A55.9,55.9,0,0,0,96,48c-.58,0-1.16,0-1.74,0L91.37,31.71a8,8,0,1,0-15.75,2.77L78.5,50.82A56.1,56.1,0,0,0,55.23,65.67L41.61,56.14a8,8,0,1,0-9.17,13.11L46,78.77A55.55,55.55,0,0,0,40,104c0,.57,0,1.15,0,1.72L23.71,108.6a8,8,0,0,0,1.38,15.88,8.24,8.24,0,0,0,1.39-.12l16.32-2.88a55.74,55.74,0,0,0,5.86,12.42A52,52,0,0,0,84,224h80a76,76,0,0,0,0-152ZM56,104a40,40,0,0,1,72.54-23.24,76.26,76.26,0,0,0-35.62,40,52.14,52.14,0,0,0-31,4.17A40,40,0,0,1,56,104ZM164,208H84a36,36,0,1,1,4.78-71.69c-.37,2.37-.63,4.79-.77,7.23a8,8,0,0,0,16,.92,58.91,58.91,0,0,1,1.88-11.81c0-.16.09-.32.12-.48A60.06,60.06,0,1,1,164,208Z\"/>", "cloud-moon": "<path d=\"M106.31,130.38ZM102.38,17.62h0A64.06,64.06,0,0,1,25.62,94.38h0A64.12,64.12,0,0,0,63,138.93h0a44.08,44.08,0,0,1,43.33-8.54,68.13,68.13,0,0,1,45.47-47.32l.15,0c0-1,.07-2,.07-3A64,64,0,0,0,102.38,17.62Z\" opacity=\"0.2\"/><path d=\"M172,72a76.45,76.45,0,0,0-12.36,1A71.93,71.93,0,0,0,104.17,9.83a8,8,0,0,0-9.59,9.58A56.05,56.05,0,0,1,40,88a56.45,56.45,0,0,1-12.59-1.42,8,8,0,0,0-9.59,9.59,72.22,72.22,0,0,0,32.29,45.06A52,52,0,0,0,92,224h80a76,76,0,0,0,0-152ZM37.37,104c.87,0,1.75,0,2.63,0a72.08,72.08,0,0,0,72-72c0-.89,0-1.78,0-2.67a55.63,55.63,0,0,1,32,48,76.28,76.28,0,0,0-43,43.4A52,52,0,0,0,62,129.59,56.22,56.22,0,0,1,37.37,104ZM172,208H92a36,36,0,1,1,4.78-71.69c-.37,2.37-.63,4.79-.77,7.23a8,8,0,0,0,16,.92,58.91,58.91,0,0,1,1.88-11.81c0-.16.09-.32.12-.48A60.06,60.06,0,1,1,172,208Z\"/>", "cloud-rain": "<path d=\"M224,92a68,68,0,0,1-68,68H76A44,44,0,1,1,90.2,74.34v.11A68.06,68.06,0,0,1,224,92Z\" opacity=\"0.2\"/><path d=\"M158.66,196.44l-32,48a8,8,0,1,1-13.32-8.88l32-48a8,8,0,0,1,13.32,8.88ZM232,92a76.08,76.08,0,0,1-76,76H132.28l-29.62,44.44a8,8,0,1,1-13.32-8.88L113.05,168H76A52,52,0,0,1,76,64a53.26,53.26,0,0,1,8.92.76A76.08,76.08,0,0,1,232,92Zm-16,0A60.06,60.06,0,0,0,96,88.46a8,8,0,0,1-16-.92q.21-3.66.77-7.23A38.11,38.11,0,0,0,76,80a36,36,0,0,0,0,72h80A60.07,60.07,0,0,0,216,92Z\"/>", "cloud-lightning": "<path d=\"M224,92a68,68,0,0,1-68,68H76A44,44,0,1,1,90.2,74.34v.11A68.06,68.06,0,0,1,224,92Z\" opacity=\"0.2\"/><path d=\"M156,16A76.2,76.2,0,0,0,84.92,64.76,53.26,53.26,0,0,0,76,64a52,52,0,0,0,0,104h37.87L97.14,195.88A8,8,0,0,0,104,208h25.87l-16.73,27.88a8,8,0,0,0,13.72,8.24l24-40A8,8,0,0,0,144,192H118.13l14.4-24H156a76,76,0,0,0,0-152Zm0,136H76a36,36,0,0,1,0-72,38.11,38.11,0,0,1,4.78.31q-.56,3.57-.77,7.23a8,8,0,0,0,16,.92A60.06,60.06,0,1,1,156,152Z\"/>", "cloud-snow": "<path d=\"M224,92a68,68,0,0,1-68,68H76A44,44,0,1,1,90.2,74.34v.11A68.06,68.06,0,0,1,224,92Z\" opacity=\"0.2\"/><path d=\"M88,196a12,12,0,1,1-12-12A12,12,0,0,1,88,196Zm28,4a12,12,0,1,0,12,12A12,12,0,0,0,116,200Zm48-16a12,12,0,1,0,12,12A12,12,0,0,0,164,184ZM68,224a12,12,0,1,0,12,12A12,12,0,0,0,68,224Zm88,0a12,12,0,1,0,12,12A12,12,0,0,0,156,224ZM232,92a76.08,76.08,0,0,1-76,76H76A52,52,0,0,1,76,64a53.26,53.26,0,0,1,8.92.76A76.08,76.08,0,0,1,232,92Zm-16,0A60.06,60.06,0,0,0,96,88.46a8,8,0,0,1-16-.92q.21-3.66.77-7.23A38.11,38.11,0,0,0,76,80a36,36,0,0,0,0,72h80A60.07,60.07,0,0,0,216,92Z\"/>", "cloud-fog": "<path d=\"M224,100a68,68,0,0,1-68,68H76A44,44,0,1,1,90.2,82.34v.11A68.06,68.06,0,0,1,224,100Z\" opacity=\"0.2\"/><path d=\"M120,208H72a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm64-16H160a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Zm-24,32H104a8,8,0,0,0,0,16h56a8,8,0,0,0,0-16Zm72-124a76.08,76.08,0,0,1-76,76H76A52,52,0,0,1,76,72a53.26,53.26,0,0,1,8.92.76A76.08,76.08,0,0,1,232,100Zm-16,0A60.06,60.06,0,0,0,96,96.46a8,8,0,0,1-16-.92q.21-3.66.77-7.23A38.11,38.11,0,0,0,76,88a36,36,0,0,0,0,72h80A60.07,60.07,0,0,0,216,100Z\"/>", "wind": "<path d=\"M120,96a24,24,0,1,1,24-24A24,24,0,0,1,120,96Zm88-16a24,24,0,1,0,24,24A24,24,0,0,0,208,80Zm-56,80a24,24,0,1,0,24,24A24,24,0,0,0,152,160Z\" opacity=\"0.2\"/><path d=\"M184,184a32,32,0,0,1-32,32c-13.7,0-26.95-8.93-31.5-21.22a8,8,0,0,1,15-5.56C137.74,195.27,145,200,152,200a16,16,0,0,0,0-32H40a8,8,0,0,1,0-16H152A32,32,0,0,1,184,184Zm-64-80a32,32,0,0,0,0-64c-13.7,0-26.95,8.93-31.5,21.22a8,8,0,0,0,15,5.56C105.74,60.73,113,56,120,56a16,16,0,0,1,0,32H24a8,8,0,0,0,0,16Zm88-32c-13.7,0-26.95,8.93-31.5,21.22a8,8,0,0,0,15,5.56C193.74,92.73,201,88,208,88a16,16,0,0,1,0,32H32a8,8,0,0,0,0,16H208a32,32,0,0,0,0-64Z\"/>", "umbrella": "<path d=\"M128,32S88,64,88,136H32a8,8,0,0,1-8-8.71A104.21,104.21,0,0,1,128,32Zm104,95.29A104.21,104.21,0,0,0,128,32s40,32,40,104h56A8,8,0,0,0,232,127.29Z\" opacity=\"0.2\"/><path d=\"M240,126.63A112.44,112.44,0,0,0,51.75,53.75a111.56,111.56,0,0,0-35.7,72.88A16,16,0,0,0,32,144h88v56a32,32,0,0,0,64,0,8,8,0,0,0-16,0,16,16,0,0,1-32,0V144h88a16,16,0,0,0,16-17.37ZM32,128l0,0a96.15,96.15,0,0,1,76.2-85.89C96.48,58,81.85,86.11,80.17,128Zm64.15,0c1.39-30.77,10.53-52.81,18.3-66.24A106.44,106.44,0,0,1,128,43.16a106.31,106.31,0,0,1,13.52,18.6C154.8,84.7,159,109.28,159.82,128Zm79.65,0c-1.68-41.89-16.31-70-28-85.94A96.07,96.07,0,0,1,224,128Z\"/>", "snowflake": "<path d=\"M220,128a92,92,0,1,1-92-92A92.1,92.1,0,0,1,220,128Z\" opacity=\"0.2\"/><path d=\"M223.77,150.09a8,8,0,0,1-5.86,9.68l-24.64,6,6.46,24.11a8,8,0,0,1-5.66,9.8A8.25,8.25,0,0,1,192,200a8,8,0,0,1-7.72-5.93l-7.72-28.8L136,141.86v46.83l21.66,21.65a8,8,0,0,1-11.32,11.32L128,203.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L120,188.69V141.86L79.45,165.27l-7.72,28.8A8,8,0,0,1,64,200a8.25,8.25,0,0,1-2.08-.27,8,8,0,0,1-5.66-9.8l6.46-24.11-24.64-6a8,8,0,0,1,3.82-15.54l29.45,7.23L112,128,71.36,104.54l-29.45,7.23A7.85,7.85,0,0,1,40,112a8,8,0,0,1-1.91-15.77l24.64-6L56.27,66.07a8,8,0,0,1,15.46-4.14l7.72,28.8L120,114.14V67.31L98.34,45.66a8,8,0,0,1,11.32-11.32L128,52.69l18.34-18.35a8,8,0,0,1,11.32,11.32L136,67.31v46.83l40.55-23.41,7.72-28.8a8,8,0,0,1,15.46,4.14l-6.46,24.11,24.64,6A8,8,0,0,1,216,112a7.85,7.85,0,0,1-1.91-.23l-29.45-7.23L144,128l40.64,23.46,29.45-7.23A8,8,0,0,1,223.77,150.09Z\"/>"},d=document,G={n:"غزة",c:"PS",cn:"فلسطين",la:31.5,lo:34.47,z:"Asia/Gaza"},W=window.WX;
function $(s){return d.querySelector(s)}
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){try{Object.keys(localStorage).forEach(function(x){if(x.indexOf("wx:")===0)localStorage.removeItem(x)})}catch(z){}}}
function ic(n){return'<svg class="ic wi-'+n+'" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">'+(I[n]||I.cloud)+"</svg>"}
function deg(x){return'<bdi dir="ltr">'+(Math.round(x)||0)+"°</bdi>"}
function kmh(x){return Math.round(x*3.6)}
/* رمز الحالة إلى كلام وأيقونة */
function sky(s){
 var n=/_night/.test(s),b=String(s||"").replace(/_.*/,"");
 if(b==="clearsky")return n?["moon-stars","سماء صافية"]:["sun","مشمس"];
 if(b==="fair")return n?["cloud-moon","صافٍ غالباً"]:["cloud-sun","مشمس غالباً"];
 if(b==="partlycloudy")return[n?"cloud-moon":"cloud-sun","غائم جزئياً"];
 if(b==="cloudy")return["cloud","غائم"];
 if(b==="fog")return["cloud-fog","ضباب"];
 if(/thunder/.test(b))return["cloud-lightning","عواصف رعدية"];
 var l=/^light/.test(b)?" خفيف":/^heavy/.test(b)?" غزير":"";
 if(/sleet/.test(b))return["cloud-snow","مطر وثلج"];
 if(/snow/.test(b))return["cloud-snow","ثلج"+l];
 if(/rain/.test(b))return["cloud-rain",(/showers/.test(b)?"زخات مطر"+(l===" خفيف"?" خفيفة":l?" غزيرة":""):"مطر"+l)];
 return["cloud","غير محدد"]}
function parts(t,z){var o={};new Intl.DateTimeFormat("en-CA",{timeZone:z,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date(t)).forEach(function(p){o[p.type]=p.value});return{d:o.year+"-"+o.month+"-"+o.day,h:+o.hour}}
function dayName(k,today){var a=Date.parse(k+"T12:00Z"),n=Math.round((a-Date.parse(today+"T12:00Z"))/864e5);return n===0?"اليوم":n===1?"بكرا":new Intl.DateTimeFormat("ar",{weekday:"long",timeZone:"UTC"}).format(a)}
function hour(h){return(h%12||12)+(h<12?" ص":" م")}
/* تحميل مع حفظ على الجهاز: ما بنطلب نفس المكان مرتين قبل ما تتحدث البيانات */
function load(p,cb){
 var la=(+p.la).toFixed(2),lo=(+p.lo).toFixed(2),k="wx:"+la+","+lo,c=get(k),now=Date.now();
 if(c&&c.x>now){cb(c);return}
 var ok=false,ab=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ab)ab.abort()},20000);
 fetch("https://api.met.no/weatherapi/locationforecast/2.0/complete?lat="+la+"&lon="+lo,ab?{signal:ab.signal}:{}).then(function(r){
  if(!r.ok)throw new Error(r.status);var x=Date.parse(r.headers.get("expires")||"");
  return r.json().then(function(j){
   var e=j.properties.timeseries.map(function(t){var i=t.data.instant.details,a=t.data.next_1_hours,b=t.data.next_6_hours,f=b&&b.details||{};
    return[Date.parse(t.time),i.air_temperature,i.apparent_air_temperature,i.wind_speed,i.relative_humidity,i.ultraviolet_index_clear_sky,a?a.summary.symbol_code:"",a?a.details.precipitation_amount||0:null,b?b.summary.symbol_code:"",b?f.precipitation_amount||0:null,f.air_temperature_max,f.air_temperature_min]});
   var o={x:Math.max(isNaN(x)?0:x,now+6e5),u:Date.parse(j.properties.meta.updated_at),e:e};if(o.x>now+216e5)o.x=now+216e5;
   try{var ks=Object.keys(localStorage).filter(function(q){return q.indexOf("wx:")===0&&q!==k});if(ks.length>7)ks.forEach(function(q){var v=get(q);if(!v||v.x<now)localStorage.removeItem(q)})}catch(z){}
   set(k,o);ok=true;cb(o)})
 }).catch(function(e){if(ok)return;if(c&&c.e&&c.e[c.e.length-1][0]>now){c.old=1;cb(c)}else cb(null,/429/.test(e.message)?"في ضغط على خدمة الطقس. جرّب بعد دقيقة.":"ما قدرنا نجيب الطقس. تأكد من الإنترنت وجرّب مرة ثانية.")}).then(function(){clearTimeout(tm)})}
function calc(o,z){
 var now=Date.now(),e=o.e,i=0;while(i<e.length-1&&Math.abs(e[i+1][0]-now)<=Math.abs(e[i][0]-now))i++;
 var td=parts(now,z).d,D=[],M={};
 e.forEach(function(t,n){if(n<i)return;var p=parts(t[0],z),q=M[p.d];if(!q){q=M[p.d]={k:p.d,lo:99,hi:-99,r:0,w:0,s:"",b:99,n:0};D.push(q)}
  q.n++;q.lo=Math.min(q.lo,t[1]);q.hi=Math.max(q.hi,t[1]);q.w=Math.max(q.w,t[3]);
  q.r+=t[7]!=null?t[7]:t[9]||0;
  if(t[7]==null&&t[10]!=null&&p.h>=5&&p.h<=17){q.hi=Math.max(q.hi,t[10])}
  if(t[7]==null&&t[11]!=null&&p.h<=6)q.lo=Math.min(q.lo,t[11]);
  var g=Math.abs(p.h-11),s=t[8]||t[6];if(s&&g<q.b){q.b=g;q.s=s}
  if(/thunder/.test(t[6]+t[8]))q.t=1});
 D=D.filter(function(q){return q.k===td||q.n>=3});
 D.forEach(function(q){if(q.r>=2&&!/rain|snow|sleet|thunder/.test(q.s))q.s=q.lo<0?"snow":"rainshowers_day"});
 return{i:i,c:e[i],td:td,D:D}}
function sig(n){return n<10?Math.round(n*10)/10:Math.round(n)}
/* تنبيهات بسيطة لليومين الجايين */
function tips(D,td,p){
 var N=D.slice(0,3),g=p.c==="PS",o=[],m=function(f){return N.reduce(function(a,b){return f(b)>f(a)?b:a})};if(!N.length)return o;
 var w=m(function(q){return q.w}),r=m(function(q){return q.r}),c=m(function(q){return-q.lo}),h=m(function(q){return q.hi});
 if(kmh(w.w)>=40)o.push(["wind","ريح قوية "+dayName(w.k,td)+"، حتى "+kmh(w.w)+" كم/س",g?"شدّ حبال الخيمة وثبّت الشوادر، وابعد الأولاد عن الجدران المتصدّعة.":"ثبّت الأشياء على الشرفة والسطح، وانتبه أثناء القيادة."]);
 if(r.r>=8)o.push(["umbrella","مطر "+dayName(r.k,td)+"، نحو "+sig(r.r)+" ملم",g?"ارفع الفراش والأكل والأوراق عن الأرض، وافتح مجرى للماء حول الخيمة.":"خد معك شمسية، وانتبه من الطرق الزلقة."]);
 if(N.some(function(q){return q.t}))o.push(["cloud-lightning","احتمال عواصف رعدية","ادخل مكاناً مسقوفاً، وابعد عن الأعمدة والأسلاك والأماكن المفتوحة."]);
 if(c.lo<=6)o.push(["snowflake","برد "+dayName(c.k,td)+"، حتى "+Math.round(c.lo)+" درجات","لا تشعل فحماً أو ناراً داخل خيمة أو غرفة مغلقة، لأن الغاز الناتج يخنق بدون رائحة."]);
 if(h.hi>=36)o.push(["sun","حر شديد "+dayName(h.k,td)+"، حتى "+Math.round(h.hi)+" درجة","اشرب ماء كثيراً، وابعد عن الشمس وقت الظهر، وانتبه للأطفال وكبار السن."]);
 return o}
/* الصفحة الرئيسية */
var H=$("#wxh");
if(H){var P=get("wxp")||G;if(!P.la)P=G;var go=function(){load(P,function(o){if(!o)return;var a=calc(o,P.z),k=sky(a.c[6]||a.c[8]),b=a.D[1],T=tips(a.D,a.td,P)[0];
 H.innerHTML=ic(k[0])+'<span><b>'+E(P.n)+" الآن "+deg(a.c[1])+"، "+k[1]+"</b><small>"+(T?E(T[1]):b?"بكرا "+sky(b.s)[1]+" "+deg(b.hi)+" / "+deg(b.lo):"")+"</small></span>";if(T)H.className+=" hot"})};
 window.requestIdleCallback?requestIdleCallback(go,{timeout:2500}):setTimeout(go,900)}
/* صفحة الطقس */
var R=$("#wx");if(!R||!W)return;
var L=[],Q=$("#wxq"),S=$("#wxs"),more=null,seq=0;
W.c.forEach(function(c){c[3].forEach(function(x,i){L.push({n:x[0],c:c[0],cn:c[1],la:x[1],lo:x[2],z:W.z[x[3]],i:i})})});
function nz(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/^ال|(\s)ال/g,"$1").trim()}
function show(p,keep){
 var my=++seq;R.setAttribute("aria-busy","true");R.innerHTML='<div class="wx-now wx-ld"><p>بنجيب طقس '+E(p.n)+"...</p></div>";
 if(p.i!=null&&!keep)history.replaceState(null,"","#"+p.c+(p.i?"-"+p.i:""));else if(p.i==null&&!keep)history.replaceState(null,"",location.pathname);
 if(p.i!=null)set("wxp",{n:p.n,c:p.c,cn:p.cn,la:p.la,lo:p.lo,z:p.z});
 d.querySelectorAll(".wx-chips a").forEach(function(a){a.setAttribute("aria-current",a.getAttribute("href")==="#"+p.c+(p.i?"-"+p.i:"")?"true":"false")});
 load(p,function(o,er){
  if(my!==seq)return;R.setAttribute("aria-busy","false");
  if(!o){R.innerHTML='<div class="wx-now wx-ld"><p>'+E(er)+'</p><button type="button" class="btn alt" id="wxr">جرّب مرة ثانية</button></div>';$("#wxr").onclick=function(){show(p,1)};return}
  var a=calc(o,p.z),c=a.c,k=sky(c[6]||c[8]),t0=a.D[0]||{hi:c[1],lo:c[1],r:0},nt=/_night/.test(c[6]||c[8]),wet=/rain|snow|sleet|thunder/.test(c[6]||c[8]);
  var hs=o.e.slice(a.i,a.i+25).filter(function(t){return t[6]&&t[0]-c[0]<=864e5}).map(function(t,n){var y=sky(t[6]),h=parts(t[0],p.z).h;return'<li><span>'+(n?hour(h):"الآن")+"</span>"+ic(y[0])+"<b>"+deg(t[1])+"</b><small>"+(t[7]>=.1?sig(t[7])+" ملم":"&nbsp;")+"</small></li>"}).join("");
  var mn=Math.min.apply(0,a.D.map(function(q){return q.lo})),mx=Math.max.apply(0,a.D.map(function(q){return q.hi})),sp=Math.max(1,mx-mn);
  var ds=a.D.map(function(q){var y=sky(q.s.replace("_night","_day"));return'<li><b class="wd">'+dayName(q.k,a.td)+'</b><span class="ws">'+ic(y[0])+"<span>"+y[1]+(q.r>=.5?"، "+sig(q.r)+" ملم":"")+'</span></span><span class="wr"><i>'+deg(q.lo)+'</i><u><s style="inset-inline-start:'+((q.lo-mn)/sp*100).toFixed(1)+"%;inset-inline-end:"+((mx-q.hi)/sp*100).toFixed(1)+'%"></s></u><b>'+deg(q.hi)+"</b></span></li>"}).join("");
  var tp=tips(a.D,a.td,p).map(function(x){return'<li>'+ic(x[0])+"<span><b>"+E(x[1])+"</b>"+E(x[2])+"</span></li>"}).join("");
  R.innerHTML='<div class="wx-now'+(nt?" nt":wet?" wet":"")+'"><p class="wx-pl"><b>'+E(p.n)+"</b>"+(p.cn&&p.cn!==p.n?"<span>"+E(p.cn)+"</span>":"")+'</p><div class="wx-t">'+ic(k[0])+"<strong>"+deg(c[1])+'</strong></div><p class="wx-k">'+k[1]+"، والعظمى "+deg(t0.hi)+" والصغرى "+deg(t0.lo)+'</p><dl><div><dt>المحسوسة</dt><dd>'+deg(c[2]!=null?c[2]:c[1])+"</dd></div><div><dt>الريح</dt><dd>"+kmh(c[3])+" كم/س</dd></div><div><dt>الرطوبة</dt><dd>"+Math.round(c[4])+"%</dd></div><div><dt>مطر اليوم</dt><dd>"+(t0.r>=.1?sig(t0.r)+" ملم":"لا")+"</dd></div></dl></div>"
   +(tp?'<ul class="wx-tips">'+tp+"</ul>"+(p.c==="PS"?'<p class="wx-more"><a href="../27274/">الخيام الغارقة: شو تعمل قبل المطر وبعده</a></p>':""):"")
   +(hs?'<h2 class="h">الساعات الجاية</h2><ul class="wx-hs" tabindex="0">'+hs+"</ul>":"")
   +'<h2 class="h">الأيام الجاية</h2><ul class="wx-ds">'+ds+"</ul>"
   +'<p class="wx-src">'+(o.old?"ما في إنترنت، فهاي آخر بيانات محفوظة عندك. ":"")+"تحديث التوقعات: "+new Intl.DateTimeFormat("ar-u-nu-latn",{timeZone:p.z,weekday:"long",hour:"numeric",minute:"2-digit"}).format(o.u)+" بتوقيت "+E(p.n)+". البيانات من <a href=\"https://www.met.no/en\" target=\"_blank\" rel=\"noopener\">معهد الأرصاد النرويجي MET Norway</a> برخصة <a href=\"https://creativecommons.org/licenses/by/4.0/deed.ar\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a>، والترتيب والتنبيهات من الموقع.</p>";
  d.title="الطقس في "+p.n+" الآن | منصة أبو إياد"})}
function fromHash(){var m=/^#([A-Z]{2})(?:-(\d+))?$/.exec(location.hash);return m&&L.filter(function(x){return x.c===m[1]&&x.i===+(m[2]||0)})[0]}
function pick(p){S.hidden=true;Q.value="";Q.blur();show(p);var y=R.getBoundingClientRect().top+scrollY-120;scrollTo({top:Math.max(0,y),behavior:"smooth"})}
var F=[];
function find(){var q=nz(Q.value);if(q.length<2){S.hidden=true;return}
 var a=L.map(function(x){var n=nz(x.n),c=nz(x.cn);return[n===q?0:n.indexOf(q)===0?1:c.indexOf(q)===0?2:n.indexOf(q)>0?3:9,x]}).filter(function(x){return x[0]<9}).sort(function(x,y){return x[0]-y[0]}).map(function(x){return x[1]});
 if(more&&/[a-z]/.test(q)){var cn={};W.c.forEach(function(c){cn[c[0]]=c[1]});more.forEach(function(x){if(a.length<30&&nz(x[0]).indexOf(q)===0)a.push({n:x[0],c:x[1],cn:cn[x[1]]||"",la:x[2],lo:x[3],z:W.z[x[4]]})})}
 F=a.slice(0,12);S.innerHTML=F.length?F.map(function(x,i){return'<button type="button" data-n="'+i+'"><b>'+E(x.n)+"</b><span>"+E(x.cn)+"</span></button>"}).join(""):"<p>ما لقينا المدينة. جرّب اسمها بالإنجليزي، أو اختار الدولة من القائمة.</p>";S.hidden=false}
Q.addEventListener("focus",function(){if(more===null){more=[];fetch("../assets/weather-cities.json").then(function(r){return r.json()}).then(function(j){more=j;if(Q.value)find()}).catch(function(){more=null})}});
Q.addEventListener("input",find);Q.addEventListener("keydown",function(e){if(e.key==="Enter"&&F[0]&&!S.hidden){e.preventDefault();pick(F[0])}if(e.key==="Escape")S.hidden=true});
S.addEventListener("click",function(e){var b=e.target.closest("button");if(b)pick(F[+b.dataset.n])});
d.addEventListener("click",function(e){if(!e.target.closest(".wx-find"))S.hidden=true;var a=e.target.closest('a[href^="#"]');if(!a||!/^#[A-Z]{2}(-\d+)?$/.test(a.getAttribute("href")))return;e.preventDefault();var m=a.getAttribute("href").slice(1).split("-"),p=L.filter(function(x){return x.c===m[0]&&x.i===+(m[1]||0)})[0];if(p)pick(p)});
var B=$("#wxg");if(!navigator.geolocation)B.hidden=true;
B.onclick=function(){var t=B.lastChild;t.textContent="لحظة...";navigator.geolocation.getCurrentPosition(function(g){t.textContent="موقعي";pick({n:"موقعي",c:"",cn:"",la:g.coords.latitude,lo:g.coords.longitude,z:Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Gaza"})},function(){t.textContent="ما قدرنا نحدد موقعك"},{maximumAge:6e5,timeout:12000})};
addEventListener("hashchange",function(){var p=fromHash();if(p)show(p,1)});
var s0=get("wxp"),s1=s0&&L.filter(function(x){return x.c===s0.c&&x.n===s0.n})[0];
show(fromHash()||s1||L[0],1);
})();
