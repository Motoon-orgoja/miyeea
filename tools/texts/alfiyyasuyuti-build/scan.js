// meter check (rajaz) of every hemistich of the cleaned base + list of letters with no haraka
const scan=require('./meter');const {V}=require('./base');
let bad=0;for(const v of V)for(const [k,h] of [['a',v.a],['b',v.b]]){const r=scan(h.replace(/اً/g,'ًا').replace(/ىً/g,'ًى'));if(!r.ok){bad++;console.log('METER',v.n+k,r.pat,'|',h)}}
console.log('hemistichs off-meter',bad);
// bare letters
const H=/[ً-ْٰ]/;let n=0;
for(const v of V)for(const w of (v.a+' '+v.b).split(' ')){const ch=[...w];for(let i=0;i<ch.length;i++){const c=ch[i];if(!/[ء-ي]/.test(c))continue;
 if(H.test(ch[i+1]||''))continue; if('اىآة'.includes(c))continue; if(c==='ل'&&/[تثدذرزسشصضطظلن]/.test(ch[i+1]||'')&&ch[i+2]==='ّ')continue;
 if((c==='و'||c==='ي')&&i>0&&/[ُِ]/.test(ch[i-1]))continue;
 if(c==='و'&&ch[i+1]==='ا'&&i===ch.length-2)continue;
 if(c==='ل'&&ch[i-1]==='ا'&&/[تثدذرزسشصضطظلن]/.test(ch[i+1]||'')&&ch[i+2]==='ّ')continue;
 if(ch[i+1]==='ا'&&ch[i+2]==='ً')continue; if(ch[i+1]==='ى'&&ch[i+2]==='ً')continue; if(ch[i+1]==='ً')continue;
 if(c==='و'&&/عَمْرو$/.test(w))continue;
 n++;console.log('BARE',v.n,w);break;}}
console.log('bare words',n);
