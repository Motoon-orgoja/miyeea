// الأدب المفرد للبخاري: vocalised text of sunnah.com, bab titles of Shamela 12991, chains cut to the last narrator
const fs=require('fs');const {load,clean,bare}=require('./lib.js');const {joinV}=require('./shamail-build.js');const S=require('./adab-split.js');
const SA='صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ';
// Shamela: numbered hadiths under their bab
const raw=fs.readFileSync(__dirname+'/../raw/hj/adab/Shamela0012991-ara1.txt','utf8').split('#META#Header#End#')[1].replace(/\n~~/g,' ').replace(/PageV\d+P\d+|ms\d+/g,'').split('\n');
const SH={},BAB={};let bab='',cur=0,skip=0;for(let l of raw){l=l.trim();let m;if(m=l.match(/^### \|+ (.*)$/)){const t=m[1].trim();const d=t.match(/^(\d+)\s*-/);if(d){cur=+d[1];skip=0;SH[cur]='';BAB[cur]=bab}else if(/الألبان/.test(t)){skip=1}else{if(!/^\[ص/.test(t))bab=t.replace(/\s*:\s*$/,'').replace(/\s*\[ص[^\]]*\]/g,'').replace(/\s*\[[^\]:]*:\s*[٠-٩\d\- ،]+\]/g,'');cur=0;skip=0}}
  else if(!skip&&cur&&/^# /.test(l))SH[cur]+=' '+l.slice(2);else if(!skip&&!cur&&/^# \S/.test(l)&&bab&&!/^# +$/.test(l)&&l.length<120)bab+=' '+l.slice(2).trim()}
const MAP=require('./adab-align.js')(S,SH);
const FIX=require('./adab-fix.js');
const t=s=>clean(s.normalize('NFC')).replace(/ﷺ/g,'صلى الله عليه وسلم').replace(/ ?صلى الله عليه وسلم/g,' '+SA).replace(/رض[يى] الله عنهما/g,'رَضِيَ اللَّهُ عَنْهُمَا').replace(/رض[يى] الله عنهم/g,'رَضِيَ اللَّهُ عَنْهُمْ').replace(/رض[يى] الله عنها/g,'رَضِيَ اللَّهُ عَنْهَا').replace(/رض[يى] الله عنه/g,'رَضِيَ اللَّهُ عَنْهُ').replace(/\{\s*/g,'﴿').replace(/\s*\}/g,'﴾').replace(/ىْ(?=[\s،.]|$)/g,'يْ').replace(/ى([َُِّ]+)(?=[\s،.:؟]|$)/g,'ي$1').replace(/ئة(?=[\s،.]|$)/g,'ئة').replace(/،\s*،/g,'،').replace(/\.\s*\./g,'.').replace(/\s+/g,' ').trim();
const out=[];const used={};for(const h of S){let r=h.rawi,m=h.matn;if(FIX.W[h.n])[r,m]=FIX.W[h.n];if(FIX.CUT[h.n]){const i=clean(m.normalize('NFC')).indexOf(FIX.CUT[h.n].normalize('NFC'));if(i<0)console.log('CUT not used',h.n);else m=clean(m.normalize('NFC')).slice(0,i)}r=t(r);m=t(m).replace(/^[،.\s]+/,'').replace(/[\s،.]+$/,'');m+=/[؟﴾]$/.test(m)?'':'.';
  r=joinV(r);m=joinV(m);for(const [a,b] of FIX.F[h.n]||[]){const A=a.normalize('NFC'),B=b.normalize('NFC');if(r.includes(A))r=r.replace(A,B);else if(m.includes(A))m=m.replace(A,B);else console.log('FIX not used',h.n,a)}
  for(const [a,b] of FIX.ALL){r=r.split(a.normalize('NFC')).join(b.normalize('NFC'));m=m.split(a.normalize('NFC')).join(b.normalize('NFC'))}
  const HMZ=s=>s.replace(/الإ(?=[ء-ي])/g,'الإِ').replace(/الأ(?=[ء-ي]ْ)/g,'الأَ');r=HMZ(r);m=HMZ(m);
  const cont=!r||/^قَالَ:?$/.test(r);if(cont&&out.length){const p=out[out.length-1];p.matn=p.matn+' '+(r?r+' ':'')+m;p.to=h.n;continue}
  out.push({n:h.n,rawi:r,matn:m})}
// the 57 books sunnah.com sorts the hadiths into, as foldable groups (two badly worded names put right)
const GR={3:'الموالي',7:'الكرم واليتيم',20:'الرحمة',48:'الجلوس والاستلقاء'};const GROUPS=Object.fromEntries(JSON.parse(fs.readFileSync(__dirname+'/../raw/hj/aladab_almufrad.json')).chapters.map(c=>[c.id,'كتاب '+(GR[c.id]||c.arabic.replace(/[ً-ْ‏]/g,'').replace(/^كتاب\s+/,'').replace(/\s+/g,' ').trim())]));const GOF=Object.fromEntries(S.map(h=>[h.n,GROUPS[h.ch]]));
const chapters=[];let last=null;for(const h of out){const b=(BAB[MAP[h.n]]||last||'').replace(/[{]\s*/g,'﴿').replace(/\s*[}]/g,'﴾').replace(/<[^>]*>|\s*حدثنا\s*$/g,'').replace(/\s+/g,' ').trim();if(b==='باب'&&chapters.length){chapters[chapters.length-1].hadiths.push(h.to?{n:h.n,rawi:h.rawi,matn:h.matn}:h);continue}if(!chapters.length||b!==last)chapters.push({group:GOF[h.n],title:b,hadiths:[]});last=b;chapters[chapters.length-1].hadiths.push(h.to?{n:h.n,rawi:h.rawi,matn:h.matn}:h)}
module.exports={MAP,out,SH,BAB,chapters};
if(require.main===module){fs.writeFileSync(__dirname+'/../adabmufrad.json',JSON.stringify({source:'الأدب المفرد للبخاري، النص المشكول على sunnah.com، نقلاً عن قاعدة AhmedBaset/hadith-json، وعناوين الأبواب من المكتبة الشاملة 12991',check:'نسخة المكتبة الشاملة 12991 (OpenITI)',chapters},null,1));
 console.log('hadiths',out.length,'chapters',chapters.length,'shamela',Object.keys(SH).length);
 const key=w=>w.replace(/[^ء-ي]/g,'');const un=[],sg={};for(const h of out)for(const w of (h.rawi+' '+h.matn).split(' ')){if(key(w).length>2&&!/[ً-ْ]/.test(w))un.push(h.n+':'+w);const x=w.match(/[^ء-ْ،.:؟!؛ٰ﴿﴾]/g);if(x)x.forEach(c=>(sg[c]=sg[c]||[]).push(h.n))}
 console.log('BARE',un.length,un.join(' '));for(const c in sg)console.log('SIGN',JSON.stringify(c),sg[c].length,sg[c].slice(0,30).join(' '));
 console.log(chapters.map(c=>c.title.length>110?'LONG '+c.title:0).filter(Boolean).join('\n'));console.log(chapters.slice(0,12).map(c=>c.title+' ['+c.hadiths.map(h=>h.n)+']').join(' | '));console.log('empty titles',chapters.filter(c=>!c.title).map(c=>c.hadiths[0].n))}
