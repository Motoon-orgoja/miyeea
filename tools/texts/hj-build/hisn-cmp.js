// two copies of حصن المسلم against each other, and its ayat against the Mushaf
const fs=require('fs'),R=__dirname+'/../raw/hisn/';const J=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\ufeff/,''));
const I=Object.values(J(R+'husn_ar.json'))[0];const G=J(R+'gh.json');
const N=s=>s.normalize('NFC').replace(/[ً-ٰٟـۖ-ۭ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^ء-ي ]/g,' ').replace(/\s+/g,' ').trim();
const A=I.map(c=>({id:c.ID,t:c.TITLE,it:Object.values(J(R+'ch/'+c.ID+'.json'))[0]}));
let diff=0,cnt=0;const gall=G.flatMap(c=>c.array.map(a=>N(a.text)));const gs=new Set(gall);
for(const c of A)for(const a of c.it){cnt++;const k=N(a.ARABIC_TEXT);if(!gs.has(k)){diff++;const g=G.find(x=>x.id===c.id);const near=gall.map(x=>[x,x.split(' ').filter(w=>k.split(' ').includes(w)).length/Math.max(x.split(' ').length,k.split(' ').length)]).sort((p,q)=>q[1]-p[1])[0];const kw=k.split(' '),nw=near[0].split(' ');console.log(c.id,a.ID,near[1].toFixed(2),'A-only:',kw.filter(w=>!nw.includes(w)).join(' ').slice(0,120),'| G-only:',nw.filter(w=>!kw.includes(w)).join(' ').slice(0,120))}}
console.log('chapters',A.length,'items',cnt,'differ',diff,'titles',A.filter((c,i)=>N(c.t)!==N(G[i].category)).map(c=>c.t).join(' | '));
// ayat
const q=J(__dirname+'/../raw/tafsir/quran.json').verses;const S=q.map(v=>N(v.text_uthmani.replace(/ٰ/g,'ا')));
const all=A.flatMap(c=>c.it.flatMap(a=>(a.ARABIC_TEXT.match(/﴿[^﴾]+﴾/g)||[]).map(x=>[c.id,a.ID,x])));console.log('ayat quotes',all.length);all.forEach(x=>console.log(x[0],x[1],x[2].slice(0,90)));
const nb=A.flatMap(c=>c.it.filter(a=>/[{}<>&]|\d/.test(a.ARABIC_TEXT)).map(a=>c.id+'/'+a.ID+' '+a.ARABIC_TEXT.slice(0,120)));console.log(nb.join('\n'));
