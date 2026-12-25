// every hadith of the vocalized copy against two Shamela copies: words missing from it, words only in it
const fs=require('fs');const {bare}=require('./lib.js');const D=__dirname+'/../raw/hj/shamail2/';
const rd=f=>fs.readFileSync(D+f,'utf8').split('#META#Header#End#')[1].replace(/PageV\d+P\d+/g,' ').replace(/ms\d+/g,' ').replace(/\[ص: \d+\]/g,' ').replace(/[«(]\s*\d+\s*[»)]/g,' ').replace(/\n~~/g,' ').replace(/^#+( \|+)?/gm,' ');
// notes at the foot of 0023647 are kept out by comparing with 0013037 first
const C=['Shamela0013037-ara1.txt','Shamela0023647-ara1.txt'].map(f=>bare(rd(f)));
const out=require(process.argv[2]||'./shamail-split.js');const F=process.argv[3]?process.argv[3].split(',').map(Number):null;
const eq=(a,b)=>a===b||a.replace(/ا/g,'')===b.replace(/ا/g,'')&&a.length>2;
// local alignment window: find where the hadith sits, then LCS diff
const locate=(W,k,from)=>{let best=[0,0];const S=new Set(k);let n=0;const L=k.length;const has=W.map(w=>S.has(w)?1:0);for(let i=0;i<W.length;i++){n+=has[i];if(i>=L)n-=has[i-L];const pen=Math.abs(i-L-from)/W.length*.15*L;if(n-pen>best[0])best=[n-pen,i-L+1]}return best};
const pos=[0,0];const rep=[];
for(const h of out){const k=bare(h.matn);if(k.length<4)continue;let line='';C.forEach((W,ci)=>{const [n,at]=locate(W,k,pos[ci]);if(n<k.length*.5){line+=` [${ci}: not found]`;return}pos[ci]=at;const pad=Math.min(60,Math.ceil(k.length*.6)+12);const w=W.slice(Math.max(0,at-pad),at+k.length+pad);
  const m=k.length,q=w.length,T=Array.from({length:m+1},()=>new Uint16Array(q+1));for(let i=m-1;i>=0;i--)for(let j=q-1;j>=0;j--)T[i][j]=eq(k[i],w[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  let i=0,j=0,mine=[],their=[],ops=[],started=0;while(i<m&&j<q){if(eq(k[i],w[j])&&T[i][j]===T[i+1][j+1]+1){if((mine.length||their.length)&&started)ops.push(mine.join(' ')+'→'+their.join(' '));mine=[];their=[];started=1;i++;j++}else if(T[i+1][j]>=T[i][j+1])mine.push(k[i++]);else their.push(w[j++])}
  while(i<m)mine.push(k[i++]);if(mine.length)ops.push(mine.join(' ')+'→∎');
  line+=` [${ci}] `+ops.filter(o=>!/^→(قال|و|صلي الله عليه وسلم|رضي الله عنه)$/.test(o)).join(' | ')});
 rep.push([h.n,line])}
if(process.argv[4]!=="common")for(const [n,l] of rep){if(F&&!F.includes(n))continue;const a=l.split(' [1]')[0],big=/→([^|∎]+)/g;let t=0,m;while(m=big.exec(a))t=Math.max(t,m[1].trim().split(' ').length);const mineBig=(a.match(/([^|\]]+)→/g)||[]).some(x=>x.trim().split(' ').length>=4);if(F||t>=3||mineBig||/not found/.test(l))console.log('#'+n+l.slice(0,900))}
if(process.argv[4]==='common'){for(const [n,l] of rep){const [a,b]=l.replace(/^ \[0\] /,'').split(' [1] ').map(x=>new Set((x||'').split(' | ')));if(!b)continue;const c=[...a].filter(x=>b.has(x)&&!/^→(حدثنا|حدثني|سمعت|سوره|باب)/.test(x));const s=c.filter(x=>x.split(' ').length<9&&!/^(رضي الله|صلي الله|الله عليه|و )/.test(x));if(s.length)console.log(n,s.join(' | '))}}
