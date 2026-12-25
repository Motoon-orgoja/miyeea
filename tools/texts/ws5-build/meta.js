const fs=require('fs');const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const common='أُكمل الشكل باليد كاملًا على الإعراب والوزن، وفُحص وزن كل شطر وقوبل اللفظ بسكربت بنص ويكي مصدر. لم يراجعها متخصص بعد.';
const P={
buhturi:['سينية البحتري','البحتري (ت ٢٨٤هـ)','أبو عبادة الوليد بن عبيد البحتري','ت ٢٨٤هـ','الخفيف','صنت نفسي عما يدنس نفسي','قصيدة البحتري في وصف إيوان كسرى «صنت نفسي عما يدنس نفسي». ',null,'al-Buhturi’s Siniyya'],
ibnzaydun:['نونية ابن زيدون','ابن زيدون (ت ٤٦٣هـ)','أبو الوليد أحمد بن عبد الله بن زيدون','ت ٤٦٣هـ','البسيط','أضحى التنائي بديلا عن تدانينا','قصيدة ابن زيدون «أضحى التنائي بديلًا من تدانينا»، برواية ويكي مصدر «عن تدانينا»، وعُورضت بنسخة ثانية فيها. ',null,'Ibn Zaydun’s Nuniyya'],
hassan:['همزية حسان بن ثابت','حسان بن ثابت رضي الله عنه (ت ٥٤هـ)','حسان بن ثابت الأنصاري رضي الله عنه','ت ٥٤هـ','الوافر','عفت ذات الأصابع فالجواء','قصيدة حسان رضي الله عنه في الذب عن النبي ﷺ قبل فتح مكة «عفت ذات الأصابع فالجواء»، ومنها أبيات في صحيح مسلم بألفاظ قريبة. حُذف سطر مكرر في ويكي مصدر ملفّق من صدر بيت وعجز آخر. ','muslim','Hassan ibn Thabit’s Hamziyya'],
zaynabiyya:['القصيدة الزينبية','تُنسب لصالح بن عبد القدوس (ت نحو ١٦٠هـ)','تُنسب لصالح بن عبد القدوس، وتُنسب لعلي رضي الله عنه','ت نحو ١٦٠هـ','الكامل','صرمت حبالك بعد وصلك زينب','قصيدة الحِكم المشهورة «صرمت حبالك بعد وصلك زينب»، مختلف في نسبتها: لصالح بن عبد القدوس، وتُنسب لعلي رضي الله عنه. في موضعين صُحّح ظاهر الخطأ («يلقاه» إلى «يلقاك»، و«الكذب» إلى «الكذوب»). ',null,'The Zaynabiyya'],
asha:['معلقة الأعشى','الأعشى (ت ٧هـ)','ميمون بن قيس، الأعشى الكبير','ت ٧هـ','البسيط','معلقة الأعشى','لامية الأعشى «ودع هريرة إن الركب مرتحل»، من القصائد العشر، قوبلت بنسختي ويكي مصدر. حُذفت منها ثلاثة أبيات في الوصف الحسي (٧ و٨ و١١) كما حُذف مثلها من معلقة امرئ القيس. ',null,'Mu\'allaqa of al-A\'sha']};
const ex='../i18n/extra.json';let e=fs.readFileSync(ex,'utf8');const add=[];
for(const k in P){const [title,s,nazim,death,meter,page,note,,en]=P[k];
 const n=fs.readFileSync(k+'.txt','utf8').split('\n').filter(l=>l.includes(' | ')).length;
 const url='https://ar.wikisource.org/wiki/'+encodeURIComponent(page.replace(/ /g,'_'));
 const d='الشعر العربي · '+ar(n)+' بيتًا';
 fs.writeFileSync(k+'.meta.json',JSON.stringify({title,sub:'الشعر العربي · '+s,nazim,death,meter,c:'الشعر العربي',d,source:'ويكي مصدر',srcUrl:url,note:note+common},null,1));
 fs.writeFileSync(k+'-sources.md',`# تقرير المصادر: ${title}\n\n- الأساس: ويكي مصدر ${url} (الخام: raw/ws5/${k}.txt)\n- ${ar(n)} بيتًا، بحر ${meter}.\n- ${note}${common}\n- الفحص: \`node ws5-build/chk.js ${k} <البحر>\`\n`);
 for(const [a,b] of [[title,en],['حفظ '+title,'Memorise '+en]]) if(!e.includes(`"${a}":`)) add.push(`${JSON.stringify(a)}:${JSON.stringify({fus:a,en:b})},`);
}
const i=e.indexOf('\n"معلقة امرئ القيس":')+1;e=e.slice(0,i)+add.join('\n')+'\n'+e.slice(i);JSON.parse(e);fs.writeFileSync(ex,e);console.log(add.length);
