// word-level collation of the cleaned base against al-Fahl ed. (shamela 10483) or Shakir ed. (shamela 1768); verses aligned by sequence (best match within the next 6). usage: node compare.js fahl|shakir
// usage: node compare.js fahl|shakir > diffs-<x>.txt
const norm=require('./norm'),clean=require('./clean');const {V}=require('./base');
const c=s=>norm(clean(s.replace(/\([٠-٩0-9]+\)/g,'')).replace(/(^|\s)-(\s|$)/g,' '));
function lcs(a,b){const n=a.length,m=b.length,d=Array.from({length:n+1},()=>new Int16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=a[i]===b[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
 const out=[];let i=0,j=0,da=[],db=[];const flush=()=>{if(da.length||db.length)out.push([da.join(' '),db.join(' ')]);da=[];db=[]};
 while(i<n||j<m){if(i<n&&j<m&&a[i]===b[j]){flush();i++;j++}else if(j>=m||(i<n&&d[i+1][j]>=d[i][j+1]))da.push(a[i++]);else db.push(b[j++]);}flush();return out;}
const sim=(a,b)=>{const x=a.split(' '),y=b.split(' ');let s=0;const d=lcs(x,y);const diffw=d.reduce((k,p)=>k+(p[0]?p[0].split(' ').length:0),0);return 1-diffw/x.length;};
const mode=process.argv[2];let cnt=0;const rep=(n,A,B,raw)=>{const d=lcs(A.split(' '),B.split(' ')).filter(x=>x[0].replace(/ /g,'')!==x[1].replace(/ /g,''));if(d.length){cnt++;console.log(n+'\t'+d.map(x=>x[0]+' ≠ '+x[1]).join(' ; ')+'\t|| '+raw)}};
{const S=require(mode==='fahl'?'./p10483.json':'./p1768.json').V.map(s=>({...s,k:c(s.raw)}));let j=0;
 for(const v of V){const k=norm(v.a+' '+v.b);let best=-1,bs=0;
  for(let t=j;t<Math.min(S.length,j+6);t++){const s=sim(k,S[t].k);if(s>bs+0.001){bs=s;best=t}}
  if(bs<0.5){console.log(v.n+'\tNO MATCH in '+mode+'\t|| '+v.a+' | '+v.b);continue}
  for(let t=j;t<best;t++)console.log(v.n+'\tEXTRA in '+mode+' before this verse\t|| '+S[t].raw);
  rep(v.n,k,S[best].k,S[best].raw);j=best+1;}
 for(let t=j;t<S.length;t++)console.log('END\tEXTRA in '+mode+'\t|| '+S[t].raw);}
console.error(mode,'verses with diffs',cnt);
