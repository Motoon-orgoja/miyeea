const {bare,load,clean}=require('./lib.js');const B=['bukhari','muslim','tirmidhi'].flatMap(b=>load(b).map(h=>({b,n:h.idInBook,t:h.arabic,s:bare(h.arabic)})));
for(const h of load('qudsi40').filter(h=>h.idInBook>=26)){const w=bare(h.arabic.split(/\n+/).slice(1).join(' ')),W=new Set(w);let best=[];for(const x of B){if(x.s.length>w.length*3+60)continue;const S=new Set(x.s);let c=0;for(const y of W)if(S.has(y))c++;best.push([c/W.size,x])}best.sort((a,b)=>b[0]-a[0]);
 for(const [r,x] of best.slice(0,h.idInBook===30?3:1))console.log('#'+h.idInBook,x.b,x.n,r.toFixed(2),clean(x.t))}
