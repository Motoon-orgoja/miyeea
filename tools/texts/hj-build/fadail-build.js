// «فضائل القرآن من سنن الدارمي»: Shamela 21795 (pages 4610–4843), compared with sunnah.com's text of the same book.
// node hj-build/fadail-build.js  → fadailquran.json
const fs=require('fs');const {bare}=require('./lib.js'),D=__dirname+'/../raw/hj/';
// a second argument picks another book of the Sunan: key, pages file, sunnah.com chapter
const [KEY,PAGES,CH,BOOK]={atima:['atima','atima',8,'كتاب الأطعمة'],ruya:['ruya','ruya',10,'كتاب الرؤيا'],raqaq:['raqaq','raqaq',20,'كتاب الرقاق'],istidhan:['istidhan','istidhan',19,'كتاب الاستئذان']}[process.argv[2]]||['fadailquran','pages',23,'كتاب فضائل القرآن'];
const P=JSON.parse(fs.readFileSync(D+'darimi/'+PAGES+'.json'));
const N=s=>+s.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));const F=fs.existsSync(__dirname+'/fadail-fix.js')?require('./fadail-fix.js'):{};
const clean=s=>s.replace(/([َ-ِْ])\1/g,'$1').replace(/<[^>]+>/g,'').replace(/&[a-z]+;/g,' ').replace(/⦗[^⦘]*⦘/g,' ').replace(/\[[^\]:]*:\s*[٠-٩\s،-]+\]/g,' ').replace(/\{\s*/g,'﴿').replace(/\s*\}/g,'﴾').replace(/\s+/g,' ').replace(/\s+([،.؛:؟!»])/g,'$1').replace(/([:،])\s*"\s*/g,'$1 ').replace(/\s*"\s*/g,' ').trim();
const chapters=[];let cur=null,h=null;
for(const p of Object.keys(P).map(Number).sort((a,b)=>a-b)){for(const par of P[p].h.match(/<p>[\s\S]*?<\/p>/g)||[]){
  if(/تعليق المحقق/.test(par)){const t=clean(par).replace('[تعليق المحقق]','').trim();if(h)h.takh=(h.takh?h.takh+' ':'')+t;continue}
  const t=clean(par);if(!t)continue;
  if(/^بَ?ابُ?\s*:|^بَابُ?/.test(t)&&!/^[٠-٩]/.test(t)){cur={title:t.replace(/^(بَابُ?|باب)\s*:?\s*/,'بَاب ').replace(/\s*:\s*/,' '),hadiths:[]};chapters.push(cur);h=null;continue}
  const m=t.match(/^([٠-٩]+)\s*-\s*/);
  if(m){h={n:N(m[1])};let raw=par.replace(/<a [\s\S]*$/,'');const i=raw.search(/<span class="c[12]">/);
    h.rawi=i<0?'':clean(raw.slice(0,i)).replace(/^[٠-٩]+\s*-\s*/,'');h.matn=i<0?t.slice(m[0].length):clean(raw.slice(i));cur.hadiths.push(h)}
  else if(h){if(/^[ء-ي]/.test(t))h.matn+=' '+t;console.log('MORE',p,t.slice(0,140))}else console.log('??',p,t.slice(0,100))}}
// entries that are a chain alone, repeating the one before them
for(const c of chapters){c.title=c.title.replace(/\s+/g,' ').trim();c.hadiths=c.hadiths.filter(x=>!(F.DROP||[]).includes(x.n))}
let all=chapters.flatMap(c=>c.hadiths);
for(const x of all){x.matn=x.matn.replace(/^«([^«»]*)»\.?$/,'$1').trim();for(const [a,b] of F[x.n]||[]){for(const k of ['rawi','matn','takh'])if(x[k]&&x[k].includes(a)){x[k]=x[k].replace(a,b);break}}}
for(const x of all){for(const k of ['rawi','matn'])x[k]=x[k].replace(/مُحَمَّد:/g,'مُحَمَّدٍ:').replace(/\s+([،.؛:؟!»])/g,'$1');if(!x.rawi){const m=x.matn.match(/^(.*?،)\s*((?:فَذَكَرَ )?(?:مِثْلَهُ|مِثْلَ ذَلِكَ|بِمِثْلِ|بِنَحْوِهِ).*)$/);if(m){x.rawi=m[1];x.matn=m[2]}}}
for(const x of all){const k=(F.SPLIT||{})[x.n];if(k&&!x.rawi){const i=x.matn.indexOf(k);if(i<1)throw x.n;x.rawi=x.matn.slice(0,i).trim();x.matn=x.matn.slice(i)}}
module.exports={chapters};
if(require.main===module){
 let nv=0;for(const x of all)for(const w of (x.rawi+' '+x.matn).split(/\s+/))if(/[ء-ي]{3}/.test(w.replace(/[ً-ْٰ]/g,''))&&!/[ً-ْ]/.test(w)){nv++;console.log('NV',x.n,w)}
 console.log('hadiths',all.length,'chapters',chapters.length,'numbers',all[0].n,all[all.length-1].n,'no matn span',all.filter(x=>!x.rawi).map(x=>x.n).join(' '));
 const J=JSON.parse(fs.readFileSync(D+'darimi.json')).hadiths.filter(h=>h.chapterId===CH).map(h=>bare(h.arabic.replace(/L\d+|سورة [^#]*آية [\d\s-]*/g,' ')));let same=0;const d=[];
 for(const x of all){const b=bare(x.matn);if(J.some(t=>t.join('').includes(b.join(''))))same++;else{const S=new Set(b);let best=null,bs=0;for(const t of J){const s=new Set(t.filter(w=>S.has(w))).size/S.size;if(s>bs){bs=s;best=t}}d.push([x.n,bs.toFixed(2),b.filter(w=>!best||!best.includes(w)).join(' ')+' <> '+(bs>.6?best.join(' ').slice(-b.join(' ').length-10):'')])}}
 console.log('same as sunnah.com',same,'differ',d.length);d.forEach(x=>console.log(x.join(' | ')));
 fs.writeFileSync(__dirname+'/../'+KEY+'.json',JSON.stringify({source:'سنن الدارمي (مسند الدارمي، ت حسين سليم أسد)، '+BOOK+'، من المكتبة الشاملة 21795',check:'سنن الدارمي على sunnah.com',chapters:chapters.map(c=>({title:c.title.replace(/[ً-ْٰ]/g,''),hadiths:c.hadiths.map(x=>({n:x.n,rawi:x.rawi,matn:x.matn,...(x.takh?{takh:x.takh}:{})}))})).filter(c=>c.hadiths.length)}));
 console.log(chapters.map(c=>c.title.replace(/[ً-ْٰ]/g,'')+' '+c.hadiths.length).join(' | '));console.log('long takh',all.filter(x=>(x.takh||'').length>250).map(x=>x.n+':'+x.takh.length).join(' '))}
