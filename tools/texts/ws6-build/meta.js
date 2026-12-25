const fs=require('fs');const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const common='أُكمل الشكل باليد كاملًا على الإعراب والوزن، وفُحص وزن كل شطر وقوبل اللفظ بسكربت بنص ويكي مصدر. لم يراجعها متخصص بعد.';
const P={
saqt:["لامية المعري","أبو العلاء المعري (ت ٤٤٩هـ)","أبو العلاء أحمد بن عبد الله المعري","ت ٤٤٩هـ","الطويل","ألا في سبيل المجد ما أنا فاعل","قصيدة المعري في الفخر من سقط الزند «ألا في سبيل المجد ما أنا فاعل». ",null,"al-Ma'arri’s Lamiyya"],
muthaqqib:["نونية المثقب العبدي","المثقب العبدي (جاهلي)","العائذ بن محصن، المثقب العبدي","جاهلي","الوافر","أفاطم! قبل بينك متعينى","قصيدة المثقب العبدي «أفاطم قبل بينك متعيني»، وهي من المفضليات. صُحّح ظاهر خطأ الطباعة في عشرة أشطر من صفحة ويكي مصدر (منها: «يحين» إلى «بحين»، و«الفطين» إلى «القطين»، و«بذات لوث» إلى «عنك بذات لوث»، و«تنقس» إلى «تنفس»، و«المئون» إلى «المتون»، و«وتسع» إلى «وتسمع»، و«لعادنها» إلى «لعادتها»، و«الوجنين» إلى «الوجين»، و«بقينى» إلى «يقيني»). ",null,"al-Muthaqqib al-Abdi’s Nuniyya"]};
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
