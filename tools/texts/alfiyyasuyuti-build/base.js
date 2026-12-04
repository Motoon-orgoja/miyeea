// cleaned base verses from p1089.json (al-Qasim ed.), with the two page/line-split verses repaired
const clean=require('./clean');const {V,H}=require('./p1089.json');
const c=s=>clean(s).replace(/(^|\s)-(\s|$)/g,' ').replace(/\s+/g,' ').trim();
const out=V.map(v=>({n:v.n,a:c(v.a),b:c(v.b)}));
// 693: second hemistich continues on the next page, parsed as a heading before 694
out[692].b=c('مِصْرَ (٨) '+H.find(h=>h.n===694).t.filter(x=>x!=='• • •')[0]);
// 819: second hemistich printed on its own line «- … وَمَا فِي …», parsed as a heading before 820
out[818].a=c(V[818].raw);out[818].b=c(H.find(h=>h.n===820).t[0].replace(/^-\s*…\s*/,''));
// 474: the letter «حَ ا» is printed as two parts; it is recited «حَا» (needed by the rajaz)
out[473].a=out[473].a.replace('حَ ا','حَا');
// corrections (see alfiyyasuyuti-sources.md): [verse, hemistich, from, to]
const CORR=[[619,'a','الدَّالُ','الدَّالُّ'],[56,'a','أَعَلَى','أَعْلَى'],[693,'b','الْأَكْوَعِ','الَاكْوَعِ'],[914,'b','فَابُنُ','فَابْنُ'],[854,'b','وَابنُ','وَابْنُ'],[919,'a','كَالآمُلِي','كَالْآمُلِي']];
// the base writes shadda before the vowel; write the correction strings the same way
const so=t=>t.replace(/([َُِ])ّ/g,'ّ$1');
for(let [n,k,x,y] of CORR){if(!out[n-1][k].includes(x)){x=so(x);y=so(y);}if(!out[n-1][k].includes(x))throw new Error('corr '+n+' '+x);out[n-1][k]=out[n-1][k].replace(x,y);}
const heads={};for(const h of H){if(h.n===1||h.n===694||h.n===820)continue;heads[h.n]=c(h.t.filter(x=>x!=='• • •').join(' '));}
heads[1]='مُقَدِّمَةٌ';
heads[764]=heads[764].replace('صلى الله عليه وسلم','صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ');
module.exports={V:out,heads};
if(require.main===module){out.slice(690,695).concat(out.slice(816,820)).forEach(v=>console.log(v.n,v.a,'|',v.b));
 const bad=new Set();out.forEach(v=>[...v.a+v.b].forEach(ch=>{if(!/[ء-يً-ْٰ ]/.test(ch))bad.add(ch)}));console.log('odd chars',[...bad]);
 console.log(Object.keys(heads).length,heads[764]);}
