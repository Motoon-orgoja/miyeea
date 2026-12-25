// cuts the chain of narrators before the companion (the last one named before the hadith); output for review
const fs=require('fs');const {load,clean}=require('./lib.js');
const n=s=>s.replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();
const T='(حدثنا|حدثناه|حدثني|حدثتنا|اخبرنا|اخبرني|انبانا|انباه|نا|ثنا|عن|سمعت|سمع|انه سمع|عمن سمع|قالا|قالوا)';
const CH=new RegExp('^(حوحدثنا|ح وحدثنا|و?(قال و?)?'+T+')( |$)'), PUR=/^(و?قال|قالت|يقول|انه قال|قالا|قالوا|انه سمعه|تحدث)$/, REL=/(^| )(ابيه|جده|جدته|جدتيه|عمه|عمته|عمتي|عمها|امه)( |$)/;
const PROPH=/رسول الله|النبي|نبي الله/;
const out=load('shamail_muhammadiyah').map(h=>{const t=clean(h.arabic);const seg=t.match(/[^،:]+[،:]?\s*/g)||[t];const x=seg.map(s=>n(s).replace(/[،:.()]/g,'').trim());let k=0;const links=[];
  while(k<seg.length){
    if(CH.test(x[k])&&!(/^(عن|سمعت) /.test(x[k])&&PROPH.test(x[k])&&links.length)){links.push(k);k++;continue}
    if(PUR.test(x[k])||/^(يعني|وهو|هو|ابن|واللفظ|المعني واحد|والمعني واحد|نحوه|ام المؤمنين|زوج النبي|تيم الرباب|امراه|امراة|رجل من|مولي|اراه عن|او عن)/.test(x[k])&&!(x[k].startsWith('هو ')&&!links.length)){if(/^(اراه عن|او عن)/.test(x[k]))links.push(k);k++;continue}
    // a second narrator («وعلي بن حجر») or a remark, when the chain goes on right after it
    let on=0;for(let q=k+1;q<Math.min(seg.length,k+4);q++){if(CH.test(x[q])&&!PROPH.test(seg.slice(k,q).map(n).join(' '))){on=q;break}}
    if(on&&!PROPH.test(x[k])&&(/^و/.test(x[k])||/^(رجل|من |يكني|او )/.test(x[k]))){k=on;continue}
    break}
  let last=links.length-1;while(last>=0&&/^و?(قال و?)?(قالا|قالوا)$/.test(x[links[last]]))last--;
  let a=last<0?0:links[last];while(last>0&&(REL.test(x[links[last]])||/^و/.test(x[links[last]]))){last--;a=links[last]}
  return {n:h.idInBook,ch:h.chapterId,rawi:seg.slice(a,k).join('').trim(),matn:seg.slice(k).join('').trim(),isn:seg.slice(0,a).join('').trim()}});
module.exports=out;
if(require.main===module)for(const o of out){const r=n(o.rawi),m=n(o.matn);
  const odd=!/^(عن|سمعت|انه سمع|سمع) \S+/.test(r)||/^(و|عن |حدث|ابن|من |نحو|او|رجل|واحد)/.test(m)||r.length>75||/حدثنا|اخبرنا/.test(m)||REL.test(r)||!m;
  if(odd)console.log(o.n+'§'+r.slice(0,140)+'§'+m.slice(0,110))}
