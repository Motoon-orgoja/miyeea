// موطأ مالك رواية يحيى الليثي: vocalised text of sunnah.com with its chains, bab titles of Shamela 1699 (Abd al-Baqi)
const fs=require('fs');const {load,clean,bare,R}=require('./lib.js');const {joinV}=require('./shamail-build.js');
const SA='صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ';let FIX={F:{}};try{FIX=require('./muwatta-fix.js')}catch(e){}
const raw=fs.readFileSync(R+'muwatta/s1699.txt','utf8').split('#META#Header#End#')[1].replace(/\r?\n~~/g,' ').replace(/# \[ص: *\d+\]/g,'').replace(/PageV\d+P\d+|ms\d+/g,'').split(/\r?\n/);
const SH={},BAB={},KIT={};let bab='',kit=0,i=0,open=0;for(let l of raw){l=l.trim();let m;if(m=l.match(/^### \| (\d+) - /)){kit=+m[1];bab=''}else if(m=l.match(/^### \|\|+ (.*)$/))bab=m[1].replace(/^هذا\s+(?=باب)/,'').replace(/\s+/g,' ').trim();else if(/^# \d+ *-/.test(l)){i++;SH[i]=l.replace(/^# \d+ *-/,'');BAB[i]=bab;KIT[i]=kit;open=1}else if(/^# و?حدثني/.test(l)&&!(open&&!SH[i].trim())||/^# \S/.test(l)&&kit&&(BAB[i]!==bab||KIT[i]!==kit)){i++;SH[i]=l.slice(2);BAB[i]=bab;KIT[i]=kit}else if(i&&/^# /.test(l)&&BAB[i]===bab&&KIT[i]===kit)SH[i]+=' '+l.slice(2)}
const t=s=>clean(s.normalize('NFC')).replace(/ﷺ/g,'صلى الله عليه وسلم').replace(/صلى الله عليه وسلم/g,SA).replace(/رضى/g,'رضي').replace(/رضي الله تعالى عنها/g,'رَضِيَ اللَّهُ تَعَالَى عَنْهَا').replace(/رض[َِ]*ي[َ]* الل[َّ]*ه[ُ]* عنه(ما|م|ا)?(?=[\s،.]|$)/g,(a,b)=>'رَضِيَ اللَّهُ '+({ما:'عَنْهُمَا',م:'عَنْهُمْ',ا:'عَنْهَا'}[b]||'عَنْهُ')).replace(/\[[^\]\[]*:\s*\[?\d+\]?/g,'').replace(/\(\d+\)/g,'').replace(/[«»()*]/g,' ').replace(/\{\s*/g,'﴿').replace(/\s*\}/g,'﴾').replace(/(^|\s)-\s*|\s*-(?=\s|$)/g,' ').replace(/ىْ(?=[\s،.:؟]|$)/g,'يْ').replace(/ى([َُِّ]+)(?=[\s،.:؟]|$)/g,'ي$1').replace(/\s+([،.:؟])/g,'$1').replace(/،\s*،/g,'،').replace(/(\.\s*){2,}/g,'. ').replace(/^[\s.،]+/,'').replace(/الإ(?=[ء-ي])/g,'الإِ').replace(/الأ(?=[ء-ي]ْ)/g,'الأَ').replace(/(^|\s)([وب][َِ]) (?=[ء-ي])/g,'$1$2').replace(/\s+/g,' ').trim();
// the chain stands apart from the text (nothing is left out): up to the word that opens what was said or done
const OPEN=/\s(?=(?:أَنَّ|أَنَّهُ|أَنَّهَا|أَنَّهُمَا|أَنَّهُمْ|قَالَ|قَالَتْ|سَمِعْتُ|سَمِعَ|أَنِ|أَنْ|كَانَ|مِثْلَ|بِمِثْلِ|كُنَّ|كُنْتُ|كَانَتْ|سُئِلَ|سَأَلَ|فِي)[\s:،])/;
const S=[],out=[];const cnt={};for(const h of load('malik')){const k=h.chapterId;cnt[k]=(cnt[k]||0)+1;if(bare(h.arabic).length<4||/^\s*باب [^.]*$/.test(h.arabic)&&!/حدثن/.test(bare(h.arabic).join(' ')))continue;let a=h.arabic;let x=joinV(t(FIX.W&&FIX.W[h.idInBook]||a));
 x=x.replace(/^باب .*?(?=(وَ)?حَدَّثَ)/,'').replace(/\s*باب [^.]*\.?$/,'').trim();
 for(const [p,q] of FIX.F[h.idInBook]||[]){const P=p.normalize('NFC');if(x.includes(P))x=x.replace(P,q.normalize('NFC'));else console.log('FIX not used',h.idInBook,p)}
 if((FIX.END||{})[h.idInBook])x=x.replace(/( (?:صلى|صَلَّى)( اللَّهُ| الله)?( عَلَيْهِ| عليه)?)?[\s.،]*$/,'')+' '+joinV(FIX.END[h.idInBook].normalize('NFC'));
 if((FIX.SAL||[]).includes(h.idInBook))x=x.replace(/((?:^|\s)(\S+) رَسُول[َُِ] اللَّهِ)(?=[\s.]|$)(?! صَلَّى)/g,(a,b,c)=>/يَا$/.test(c)?a:(console.log('SAL',h.idInBook,b),b+' '+SA));
 let rawi='',matn=x;if(/^(قَالَ )?(و[َ]?)?حَدَّثَن/.test(x)){const m=x.match(OPEN);if(m&&m.index<x.length-15){rawi=x.slice(0,m.index).replace(/،$/,'');matn=x.slice(m.index+1)}}
 // sunnah.com puts a comma after a name in the middle of a sentence: only those of the chains stay
 if(!/^(478|494|1347)$/.test(h.idInBook))matn=matn.replace(/،(?=\s(?!عَن|أَنَّ|مِنْ? ))/g,'');
 matn=matn.replace(/[\s،.]+$/,'');matn+=/[؟﴾]$/.test(matn)?'':'.';
 if(matn.length<4){console.log('EMPTY',h.idInBook);continue}
 S.push({n:h.idInBook,isn:'',rawi,matn});out.push({n:h.idInBook,k,num:cnt[k],rawi,matn})}
const MAP=require('./adab-align.js')(S,SH);
// what the paired walk leaves out (a report sunnah.com cuts in two, a change of order): the kitab's number that holds nearly all its words
{const ws=x=>new Set(bare(x).filter(w=>w.length>2)),T={};for(const j in SH)T[j]=ws(SH[j]);for(const h of out)if(!MAP[h.n]){const a=ws(h.rawi+' '+h.matn);let b=0,bs=0;for(const j in SH)if(KIT[j]===h.k){let c=0;for(const w of a)if(T[j].has(w))c++;const s=c/a.size;if(s>bs){bs=s;b=+j}}if(bs>.7){MAP[h.n]=b;h.part=1}else h.lost=+bs.toFixed(2)}}
const KN={};for(const c of JSON.parse(fs.readFileSync(R+'malik.json')).chapters)KN[c.id]=c.arabic.replace(/[ً-ْ]/g,'').replace(/ى(?=\s|$)/g,(a,o,s)=>/(ف|النب)$/.test(s.slice(0,o))?'ي':a).replace(/\s+/g,' ').trim();
const chapters=[];let lk=0,lb='';for(const h of out){let b=MAP[h.n]&&KIT[MAP[h.n]]===h.k?BAB[MAP[h.n]]:(h.k===lk?lb:'');b=b||KN[h.k];if(h.k!==lk||b!==lb){chapters.push({group:KN[h.k],title:b,hadiths:[]});lk=h.k;lb=b}chapters[chapters.length-1].hadiths.push({n:h.num,rawi:h.rawi,matn:h.matn})}
module.exports={out,SH,MAP,chapters};
if(require.main===module){fs.writeFileSync(__dirname+'/../muwatta.json',JSON.stringify({source:'موطأ الإمام مالك برواية يحيى بن يحيى الليثي، النص المشكول على sunnah.com، نقلاً عن قاعدة AhmedBaset/hadith-json، وعناوين الأبواب من المكتبة الشاملة 1699',check:'نسخة المكتبة الشاملة 1699 (ت عبد الباقي، OpenITI)',chapters},null,1));
 console.log('hadiths',out.length,'chapters',chapters.length,'shamela',i,'unmapped',S.filter(h=>!MAP[h.n]).length,'kitab mismatch',out.filter(h=>MAP[h.n]&&KIT[MAP[h.n]]!==h.k).map(h=>h.n+':'+h.k+'/'+KIT[MAP[h.n]]).join(' '));
 const un=[],sg={};for(const h of out)for(const w of (h.rawi+' '+h.matn).split(' ')){if(w.replace(/[^ء-ي]/g,'').length>1&&!/[ً-ْ]/.test(w))un.push(h.n+':'+w);const x=w.match(/[^ء-ْ،.:؟!؛ٰ﴿﴾]/g);if(x)x.forEach(c=>(sg[c]=sg[c]||[]).push(h.n))}
 console.log('still unmapped',out.filter(h=>h.lost).map(h=>h.n+':'+h.lost).join(' '));console.log('BARE',un.length,un.join(' '));for(const c in sg)console.log('SIGN',JSON.stringify(c),sg[c].join(' '));
 const norawi=out.filter(h=>!h.rawi);console.log('no chain',norawi.length,norawi.slice(0,25).map(h=>h.n+' '+h.matn.slice(0,60)).join(' | '));
 console.log('long chain',out.filter(h=>h.rawi.split(' ').length>28).map(h=>h.n).join(' '));
 const seen={};console.log('repeated titles',chapters.filter(c=>{const k=c.group+c.title;if(seen[k])return 1;seen[k]=1}).map(c=>c.group+'/'+c.title).join(' | '));console.log(chapters.slice(0,14).map(c=>c.title+' ['+c.hadiths.length+']').join(' | '));
 for(const n of [277,466,1042,1100,1412,1323,1983])console.log('#',n,JSON.stringify(out.find(h=>h.n===n)||0).slice(0,1100));
 console.log(Object.values(KN).join('|'))}
