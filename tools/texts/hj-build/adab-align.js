// which Shamela number each sunnah.com number answers to (the two countings drift apart by a few)
const {bare}=require('./lib.js');
module.exports=(S,SH)=>{const st=x=>new Set(bare(x).filter(w=>w.length>2));const N=Object.keys(SH).map(Number).sort((a,b)=>a-b),T=N.map(n=>st(SH[n]));const map={};let pos=0;
 for(const h of S){const a=st(h.isn+' '+h.rawi+' '+h.matn);let best=-1,bs=0;for(let i=Math.max(0,pos-12);i<Math.min(N.length,pos+14);i++){let c=0;for(const w of a)if(T[i].has(w))c++;const s=2*c/(a.size+T[i].size)-Math.abs(i-pos)*.002;if(s>bs){bs=s;best=i}}
  if(bs>.6){map[h.n]=N[best];pos=best+1}else{map[h.n]=null;pos++}}return map};
