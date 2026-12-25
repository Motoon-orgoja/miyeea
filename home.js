/* ---------- the day across every book ----------
   home.html loads data/index.js and progress.js (tools/build-index.js): each text's keys, poems (n = verses) and chapter unit ids, no text. Nothing here writes progress: it reads each page's
   saved state, works out what that page will ask for today (the same rules the engines apply), and links to it. */
const PAGE={ruya:'ruya.html',atima:'atima.html',istidhan:'istidhan.html',raqaq:'raqaq.html',fadailquran:'fadailquran.html',muthaqqib:'muthaqqib.html',saqt:'saqt.html',muwatta:'muwatta.html',asha:'asha.html',zaynabiyya:'zaynabiyya.html',hassan:'hassan.html',ibnzaydun:'ibnzaydun.html',buhturi:'buhturi.html',adabmufrad:'adabmufrad.html',duaa:'duaa.html',tiwal:'tiwal.html',hisn:'hisn.html',qudsi40:'qudsi40.html',shamail:'shamail.html',mutammima:'mutammima.html',sanusiyya:'sanusiyya.html',kawkab:'kawkab.html',alfiyyasuyuti:'alfiyyasuyuti.html',khazrajiyya:'khazrajiyya.html',tuhfatullab:'tuhfatullab.html',alfiyyasira:'alfiyyasira.html',nazimatuzzahr:'nazimatuzzahr.html',humma:'humma.html',ibnrumi:'ibnrumi.html',tihami:'tihami.html',barada:'barada.html',umariyya:'umariyya.html',shabbi:'shabbi.html',urwa:'urwa.html',quss:'quss.html',afwah:'afwah.html',laqit:'laqit.html',abid:'abid.html',nabigha:'nabigha.html',jamsahihayn:'jamsahihayn.html',muharrar:'muharrar.html',lulu:'lulu.html',mundhiri:'mundhiri.html',tajrid:'tajrid.html',awam:'awam.html',shabrawi:'shabrawi.html',kalim:'kalim.html',likullimri:'likullimri.html',muallim:'muallim.html',lughatuna:'lughatuna.html',hamasa:'hamasa.html',taiyyaqadar:'taiyyaqadar.html',sayrsaadi:'sayrsaadi.html',muthallath:'muthallath.html',maqsura:'maqsura.html',thana:'thana.html',khansa:'khansa.html',abudhuayb:'abudhuayb.html',ibnzurayq:'ibnzurayq.html',maarri:'maarri.html',farazdaq:'farazdaq.html',mimiyya:'mimiyya.html',kalwadhaniyya:'kalwadhaniyya.html',sakhawiyya:'sakhawiyya.html',khaqaniyya:'khaqaniyya.html',madaih:'madaih.html',waharraqalbah:'waharraqalbah.html',munfarija:'munfarija.html',malikrayb:'malikrayb.html',abufiras:'abufiras.html',ammuriyya:'ammuriyya.html',samawal:'samawal.html',ibnabb:'ibnabb.html',mustarshidin:'mustarshidin.html',ayyuhalwalad:'ayyuhalwalad.html',banatsuad:'banatsuad.html',bidaya:'bidaya.html',shafiidiwan:'shafiidiwan.html',mutanabbihikam:'mutanabbihikam.html',zuhdabulatahiya:'zuhdabulatahiya.html',rundiyya:'rundiyya.html',bustiyya:'bustiyya.html',lamiyyatajam:'lamiyyatajam.html',wasiyyasughra:'wasiyyasughra.html',ilbiri:'ilbiri.html',lamiyyatarab:'lamiyyatarab.html',labid:'labid.html',zuhayr:'zuhayr.html',tarafa:'tarafa.html',imru:'imru.html',harith:'harith.html',antara:'antara.html',amr:'amr.html',maqsud:'maqsud.html',qawaidirab:'qawaidirab.html',durarlawami:'durarlawami.html',miatmaani:'miatmaani.html',isaghuji:'isaghuji.html',sullamwusul:'sullamwusul.html',lamiyyataymiyya:'lamiyyataymiyya.html',rajab:'rajab.html',aqila:'aqila.html',sharhsunna:'sharhsunna.html',usulsunna:'usulsunna.html',kashf:'kashf.html',usulsitta:'usulsitta.html',shurut:'shurut.html',nawaqid:'nawaqid.html',shudhur:'shudhur.html',qahtaniyya:'qahtaniyya.html',dalil:'dalil.html',umdasalik:'umdasalik.html',bina:'bina.html',jawharmaknun:'jawharmaknun.html',qurra:'qurra.html',durrabahiyya:'durrabahiyya.html',adab:'adab.html',usultafsir:'usultafsir.html',lumaa:'lumaa.html',hairiyya:'hairiyya.html',wasitiyya:'wasitiyya.html',tawhid:'tawhid.html',iraqi:'iraqi.html',safariniyya:'safariniyya.html',qawaidarba:'qawaidarba.html',thalatha:'thalatha.html',maraqi:'maraqi.html',hadramiyya:'hadramiyya.html',kanz:'kanz.html',tuhfamuluk:'tuhfamuluk.html',safina:'safina.html',zad:'zad.html',risala:'risala.html',siraji:'siraji.html',akhsar:'akhsar.html',qawaidusul:'qawaidusul.html',ashmawiyya:'ashmawiyya.html',umdafiqh:'umdafiqh.html',ibnashir:'ibnashir.html',nukhba:'nukhba.html',tayyiba:'tayyiba.html',wardiyya:'wardiyya.html',qawaid:'qawaid.html',bulugh:'bulugh.html',nuridah:'nuridah.html',abushuja:'abushuja.html',imriti:'imriti.html',waraqat:'waraqat.html',mulha:'mulha.html',amali:'amali.html',jawhara:'jawhara.html',tahawiyya:'tahawiyya.html',gharami:'gharami.html',kharida:'kharida.html',zamzami:'zamzami.html',akhdari:'akhdari.html',qatr:'qatr.html',lamiyya:'lamiyya.html',sullam:'sullam.html',alfiyya:'alfiyya.html',durra:'durra.html',rahabiyya:'rahabiyya.html',umda:'umda.html',usul:'usul.html',zubad:'zubad.html',ajurrumiyya:'ajurrumiyya.html',nawawi:'nawawi.html',bayquniyya:'bayquniyya.html',tuhfa:'tuhfa.html',miyeea:'index.html',munajat:'munajat.html',shatibiyya:'shatibiyya.html',jazariyya:'jazariyya.html',riyad:'riyad.html',qudouri:'qudouri.html'};
// a text the reader took off the list counts as not begun; one put aside for later stays out of this page
const stOf=k=>window.UI&&UI.status?UI.status(k):'on';
const started=R.filter(r=>r.started&&!['dropped','later'].includes(stOf(r.b.key))), rest=R.filter(r=>!r.started||stOf(r.b.key)==='dropped');
// the daily ward shows only the texts the reader is working on now; paused ones wait below
const paused=k=>window.UI&&UI.isPaused(k), active=started.filter(r=>!paused(r.b.key)), held=started.filter(r=>paused(r.b.key));

/* one plan for the day across every text: each open task has a rough time; within the reader's daily minutes the
   reviews come first (old, then recent and the weekly recitation), new memorisation last — so when time is short,
   what is already memorised is kept and only the new waits. Tasks past the budget show «إذا ضل وقت». */
const BUDGET=(window.UI&&UI.prefs().dayMin)||0, ORDER_K={old:0,recent:1,test:2,new:3};
const mins=m=>ar(Math.max(1,Math.round(m)));
const pending=active.flatMap(r=>r.tasks.filter(x=>!x.done).map(x=>({r,x}))).sort((a,b)=>ORDER_K[a.x.k]-ORDER_K[b.x.k]);
const totalMin=pending.reduce((n,{x})=>n+(x.min||0),0);
if(BUDGET){let used=0; pending.forEach(({x})=>{used+=x.min||0; x.over=used>BUDGET+2})}

/* today: one quiet row per text (and the tafsir ward); a row opens to its tasks */
$('dayLbl').textContent=dayName(T);
const list=$('todayList'); let open=0, allT=0;
const KIND={new:'جديد',recent:'قريب',old:'قديم',test:'تسميع'};
// cover, name over its state, then what to do: «كمّل» opens the text at once (filled for the first one only), a tap elsewhere unfolds the tasks
let first=true;
const row=(key,title,state,done,href)=>{const s=el('summary'),t=el('span','tt');t.append(el('b','',title),el('small','',state));s.append(UI.cover(key),t);
  if(done){const i=el('i','tdot');i.append(UI.icon('check'));s.append(i)}
  else{const g=el(href?'a':'span','tgo'+(first?' on':''),'كمّل');if(href)g.href=href;first=false;s.append(g)}return s};
// the tafsir ward, when the reader has a plan
const TFS=get('mutoon_tafsir_v1');
if(TFS&&TFS.set!==false){const done=TFS.day===T&&TFS.done, a=el('a','trow');a.href='tafsir.html';
  a.append(row('tafsir','ورد التفسير',done?'قرأته':TFS.day===T&&TFS.lbl?TFS.lbl:'بانتظارك',done));list.append(a);allT++;if(!done)open++}
// a text with nothing asked of it today stays out of the list (it is still counted in the statistics)
active.filter(r=>r.tasks.length).forEach(r=>{
  const pend=r.tasks.filter(x=>!x.done), m=pend.reduce((n,x)=>n+(x.min||0),0); open+=pend.length; allT+=r.tasks.length;
  const d=el('details','trow'+(pend.length?'':' done'));
  d.append(row(r.b.key,r.b.title,pend.length?(pend.length===1?pend[0].t.replace(/^ورد اليوم: /,''):'باقي '+ar(pend.length))+(m?' · '+mins(m)+' د':''):r.tasks.length?'خلصت':'ما في شي اليوم',!pend.length,PAGE[r.b.key]));
  const ul=el('ul','tasks');
  r.tasks.forEach(x=>{const li=el('li',x.done?'done':x.over?'over':'');if(x.k)li.append(el('em','k-'+x.k,KIND[x.k]));li.append(el('span','',x.t));
    const sub=[x.sub,!x.done&&x.min?(x.over?'إذا ضل وقت · ':'')+'⏱ '+mins(x.min)+' د':''].filter(Boolean).join(' · ');if(sub)li.append(el('small','',sub));ul.append(li)});
  const go=el('a','btn'+(pend.length?' primary':''),pend.length?'افتح وكمّل':'افتحه'); go.href=PAGE[r.b.key];
  d.append(ul,go); list.append(d);
});
const sum=$('todaySum');
sum.textContent=!started.length&&!list.children.length?'اختار أول متن تحفظه':!active.length&&!list.children.length?'كل متونك موقوفة.':open?`باقي عليك ${ar(open)} ${open===1?'مهمة':'مهام'}`+(totalMin?` · تقريبًا ${mins(totalMin)} دقيقة`:''):'ما شاء الله، خلصت ورد اليوم 🤍';
sum.classList.toggle('ok',!open&&list.children.length>0);
if(allT){const b=$('todayBar');b.hidden=false;b.firstElementChild.style.width=(allT-open)/allT*100+'%'}
// nothing begun yet: a few short, well-known texts to start from, and the way to the library
if(!started.length&&!list.children.length){
  sum.classList.add('first'); const g=el('div','starters');
  [['nawawi','أشهر أحاديث الدين، حديث كل يوم'],['tuhfa','أول منظومة بالتجويد'],['ajurrumiyya','مفتاح النحو'],['miyeea','السيرة النبوية بمئة بيت']].forEach(([k,why])=>{const x=UI.BOOKS.find(z=>z.key===k);if(!x)return;
    const a=el('a','starter');a.href=PAGE[k];const t=el('span','tt');t.append(el('b','',x.t),el('small','',why));a.append(UI.cover(k),t,UI.icon('go'));g.append(a)});
  const all=el('a','btn','شوف كل المتون');all.href='library.html'; list.append(g,all)}
// the daily time: a small button, its choices in a sheet; a word only when today asks for more than that
if(active.length){
  const tb=el('button','tbtn',BUDGET?'⏱ '+ar(BUDGET)+' د':'⏱ وقتي');tb.type='button';
  tb.onclick=()=>{const b=UI.sheet('وقتي اليومي للحفظ');b.append(el('p','note','إذا حددت وقت، بنقدّم المراجعة على الجديد، وبنعلّم اللي ما بيلحق بـ«إذا ضل وقت».'));
    const r=el('div','dayopts');[[0,'مفتوح'],[15,'١٥ د'],[30,'٣٠ د'],[45,'٤٥ د'],[60,'ساعة'],[90,'ساعة ونص']].forEach(([v,t])=>{const c=el('button','chip'+(BUDGET===v?' on':''),t);c.type='button';
      c.onclick=()=>{UI.setPref('dayMin',v);location.reload()};r.append(c)});b.append(r)};
  $('todayHead').append(tb);
  if(BUDGET&&totalMin>BUDGET+2)sum.after(el('div','note tover',`ورد اليوم أطول من وقتك، فابدأ بالمراجعة وأجّل الجديد إذا ما ضل وقت.`));
}

/* paused texts: folded; one tap brings each back to the ward */
if(held.length){const box=el('details','held');box.append(el('summary','','متون موقوفة · '+ar(held.length)));
  held.forEach(r=>{const row=el('div','ui-book paused');const a=el('a','ui-book-link');a.href=PAGE[r.b.key];a.append(el('b','',r.b.title),el('small','',ar(r.done)+' من '+ar(r.total)));
    const t=el('button','ui-switch','فعّله');t.type='button';t.onclick=()=>{UI.setPaused(r.b.key,false);location.reload()};
    const m=el('button','ui-switch','⋯');m.type='button';m.style.minWidth='44px';m.title='غيّر وضع المتن';m.onclick=()=>UI.openStatus(r.b.key,()=>location.reload());row.append(a,t,m);box.append(row)});
  list.after(box)}

/* today's challenge: one row, for someone who has memorised something */
if(started.some(r=>r.done>0)){
  const pl=get('mutoon_play_v1')||{}, dn=pl.day===T, a=$('jCard'), t=el('span','tt'); a.hidden=false;
  t.append(el('b','','تحدّي اليوم'),el('small','',dn?'خلصته · '+ar(pl.score)+' من ٧':'٧ أسئلة من محفوظك'));a.append(UI.icon(dn?'check':'spark'),t,UI.icon('go'));
}

/* statistics: three numbers; the rest (per-book progress, twelve weeks) folded */
const days=new Set(); started.forEach(r=>r.days.forEach(d=>days.add(d)));
let streak=0, d=days.has(T)?T:addDays(T,-1); while(days.has(d)){streak++;d=addDays(d,-1)}
let last30=0; for(let i=0;i<30;i++)if(days.has(addDays(T,-i)))last30++;
const verses=R.filter(r=>r.b.poems).reduce((n,r)=>n+r.done,0), units=R.filter(r=>!r.b.poems).reduce((n,r)=>n+r.done,0);
$('statCard').hidden=!started.length;
[[streak,'🔥 أيام ورا بعض'],[verses,'بيت محفوظ'],[units,'حديث وفقرة']].forEach(([n,l])=>{
  const t=el('div'); t.append(el('b','',ar(n)),el('small','',l)); $('tiles').append(t)});
$('d30').textContent=ar(last30)+' يوم نشاط من آخر ٣٠ يوم';
started.forEach(r=>{
  const row=el('div','pg'), top=el('div','pgh');
  top.append(el('span','',r.b.title),el('small','',`${ar(r.done)} من ${ar(r.total)} ${r.b.poems?'بيت':r.unit}`+(r.chapters>1?` · ختمت ${ar(r.finished)} باب من ${ar(r.chapters)}`:'')));
  const bar=el('div','bar'), i=el('i'); i.style.width=Math.max(r.done?1.5:0,r.done/r.total*100)+'%'; bar.append(i);
  row.append(top,bar); $('progList').append(row);
  // a finished text gets its certificate; the first time it is noticed, a toast offers it too
  if(r.total&&r.done>=r.total&&window.UI&&UI.certificate){
    const s=get(r.b.lsk), tk=r.b.tracks&&(s&&s.track||r.b.track),track=tk&&tk!=='full'?' · '+(Array.isArray(r.b.tracks)?(r.b.tracks.find(x=>x.k===tk)||{}).l:({matn:'متن الأحاديث',first:'حديث من كل باب'})[tk]||''):'';
    const what=r.b.poems?'عدد الأبيات: '+ar(r.total):(/^الحديث/.test(r.b.chapters[0].title)?'عدد الأحاديث: ':'عدد الأبواب: ')+ar(r.chapters)+track;
    const open=()=>UI.certificate({title:r.b.title,what,key:r.b.key});
    const c=el('button','btn gold','🎓 شهادة الختم'); c.type='button'; c.onclick=open; row.append(c);
    const k='ui_cert_'+r.b.key; if(!localStorage.getItem(k)){try{localStorage.setItem(k,'1')}catch(e){} setTimeout(()=>UI.toast('ما شاء الله، ختمت «'+r.b.title+'» 🤍',{label:'شهادة الختم',fn:open}),900)}
  }
});
if(!started.length)$('progList').append(el('div','empty','بيظهر هون تقدمك بكل متن.'));
// the grid runs oldest to newest, a column per week; RTL puts the newest week on the left
/* circles: my status for friends to see, and the card listing my circles */
if(window.CIRCLES&&CIRCLES.available){
  CIRCLES.setStatus(circleStatus());
  // a newcomer is not asked for notifications before beginning a text (moving over from Safari still shows)
  const pb=$('pushBar'); CIRCLES.banner(pb); if(!started.length&&!pb.querySelector('input'))pb.hidden=true;
  // the circles have their own page; the home page shows the card only to someone who is in one
  if((get('mutoon_circles')||[]).length){const cc=$('circleCard'); cc.hidden=false; CIRCLES.card(cc)} CIRCLES.fromHash(); addEventListener('hashchange',CIRCLES.fromHash);
}
const grid=$('heat'), start=addDays(T,-7*11-((new Date(T+'T12:00:00Z').getUTCDay()+1)%7));
for(let day=start;day<=T;day=addDays(day,1)){const c=el('i',(days.has(day)?'on':'')+(day===T?' now':''));c.title=dayName(day);grid.append(c)}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
