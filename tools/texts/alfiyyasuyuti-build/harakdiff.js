// for verses aligned with another edition, list words with the same letters but different harakat (base vs other)
// usage: node harakdiff.js fahl|shakir > harakat-vs-<x>.tsv
const norm=require('./norm'),clean=require('./clean');const {V}=require('./base');
const mode=process.argv[2];const S=require(mode==='fahl'?'./p10483.json':'./p1768.json').V;
const sk=w=>w.replace(/[ًٌٍَُِّْٰـ]/g,'');
const hv=w=>w.replace(/ـ/g,'').replace(/ّ([َُِ])/g,'$1ّ').replace(/اً/g,'ًا');
const toks=s=>clean(s.replace(/\([٠-٩0-9]+\)/g,'')).replace(/(^|\s)-(\s|$)/g,' ').split(/\s+/).filter(Boolean);
let j=0,n=0;
for(const v of V){const k=norm(v.a+' '+v.b);
 let best=-1,bs=0;for(let t=j;t<Math.min(S.length,j+6);t++){const o=new Set(norm(S[t].raw.replace(/\([٠-٩0-9]+\)/g,'')).split(' '));const w=k.split(' ');const s=w.filter(x=>o.has(x)).length/w.length;if(s>bs){bs=s;best=t}}
 if(bs<0.5)continue;j=best+1;
 const B=toks(v.a+' '+v.b),O=toks(S[best].raw);const om=new Map();O.forEach(w=>{const key=sk(w);if(!om.has(key))om.set(key,[]);om.get(key).push(w)});
 for(const w of B){const c=om.get(sk(w));if(!c)continue;const o=c[0];
  // only report when the other edition is fully vocalized on that word and differs
  if(hv(o)!==hv(w)&&[...sk(o)].length<=[...o.replace(/[^ًٌٍَُِّْ]/g,'')].length+1){n++;console.log(v.n+'\t'+w+'\t'+o)}}}
console.error('harakat differences',n);
