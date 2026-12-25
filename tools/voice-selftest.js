// Does the recitation check stay quiet on a text that is recited right, and does it notice a word left out?
// node tools/voice-selftest.js [key…]   (no key: every text)   Works from the text itself, without audio.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':el(),apply:()=>el(),set:()=>true});
global.window=global;global.document={querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},createElement:()=>el(),documentElement:el(),head:el(),body:el()};
if(!global.localStorage)global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};global.addEventListener=global.addEventListener||(()=>{});
(0,eval)(fs.readFileSync(path.join(root,'voice.js'),'utf8'));const V=global.VOICE;
let keys=process.argv.slice(2);if(!keys.length)keys=[...fs.readFileSync(path.join(root,'ui.js'),'utf8').matchAll(/\{key:'([a-z0-9]+)'/g)].map(m=>m[1]);
const heard=w=>V.norm(w).replace(/ٰ/g,'');let A=[0,0,0,0];
for(const k of keys){const f=path.join(root,'data',k+'.js');if(!fs.existsSync(f))continue;global.BOOK=null;try{(0,eval)(fs.readFileSync(f,'utf8'))}catch(e){continue}const B=global.BOOK;if(!B||!B.chapters)continue;
 let units=[];for(const c of B.chapters)for(const u of c.units||c.verses||[]){const t=u.segs?u.segs.filter(s=>s[0]==='matn').map(s=>s[1]).join(' '):null;if(t)units.push(t)}
 const step=Math.max(1,Math.ceil(units.length/400));units=units.filter((_,i)=>i%step===0);let n=0,bad=0,drop=0,got=0;const ex=[];
 for(const t of units){const exp=t.split(/\s+/).filter(w=>V.norm(w)).map(w=>({n:V.norm(w)}));if(exp.length<4)continue;const say=exp.map(e=>heard(e.n));
  const r=V.align(say,exp,null,0);n+=exp.length;exp.forEach((e,i)=>{if(r.st[i]!==1){bad++;if(ex.length<4)ex.push(e.n)}});
  const j=Math.floor(exp.length/2);if(exp[j].n.length<3||exp[j].n===exp[j-1].n||exp[j].n===(exp[j+1]||{}).n)continue;drop++;const q=V.align(say.filter((_,i)=>i!==j),exp,null,0);if(q.st[j]!==1)got++}
 if(!n)continue;A[0]+=n;A[1]+=bad;A[2]+=drop;A[3]+=got;if(process.argv.length>2||bad)console.log(k,'words',n,'false marks',bad,ex.join(' '),'| left out',drop,'noticed',got)}
console.log('ALL words',A[0],'false marks',A[1],'| left out',A[2],'noticed',A[3],(100*A[3]/A[2]).toFixed(1)+'%');
