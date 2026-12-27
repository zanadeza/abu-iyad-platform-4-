const fs=require('fs');const {E,A}=require('./lib.js');let ok=0,n=0,bad=[];
for(const L of fs.readFileSync(__dirname+'/questions.txt','utf8').split('\n')){if(!L.includes('=>'))continue;const [q,ex]=L.split(' => ');n++;
 const a=E.answer(q,{})||{};const all=[a.h,a.t,a.warn,a.n,a.s&&a.s.join(' '),...(a.l||[]).map(i=>i.t+' '+i.s),...(a.b||[]).map(b=>b.t+(b.w?' واتساب':''))].filter(Boolean).join(' ');
 const ids=[a.doc,...(a.l||[]).map(i=>(A.d.find(d=>d.u===i.u)||{}).id),...(a.b||[]).map(i=>(A.d.find(d=>d.u===i.u)||{}).id)].filter(Boolean);
 const m=ex.match(/\/(.*)\//),rx=m&&new RegExp(m[1]),ii=ex.replace(/\/.*\//,'').split('|').filter(Boolean);
 if(rx&&rx.test(all)||ii.some(i=>ids.includes(i)))ok++;else bad.push(q+'  →  '+(a.h||a.t||'').slice(0,70)+'  ['+ex+']')}
console.log('صح',ok,'من',n,Math.round(ok/n*100)+'%');bad.forEach(b=>console.log(b))
