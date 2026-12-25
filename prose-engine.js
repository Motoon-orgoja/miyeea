/* ---------- content: a data/*.js file sets window.BOOK before this script ----------
   BOOK.chapters: [{id, title, units:[{id, label, segs:[[kind, text]], gloss?}]}]. Each chapter is learned unit by unit,
   then reviewed as one block. Unit ids are unique across the book. */
const BOOK=window.BOOK, CH=BOOK.chapters, CHI=Object.fromEntries(CH.map(c=>[c.id,c])), MULTI=CH.length>1;
const UI=Object.fromEntries(CH.flatMap(c=>c.units.map(u=>[u.id,u]))), UI_=UI;
let CUR=CH[0].id, U=CH[0].units; // the chapter being learned and its units
document.title=BOOK.title+' · حفظ المتون';
document.querySelector('header h1').textContent=BOOK.title; document.querySelector('header p').textContent=BOOK.sub;
document.querySelectorAll('.books a').forEach(a=>{if(a.dataset.book===BOOK.key)a.setAttribute('aria-current','page')});

/* ---------- explanations ----------
   Verbatim passages from classical commentaries (Dalil al-Falihin, Sharh Muslim, Fath al-Bari, tafsir), loaded per chapter from BOOK.sharhDir
   which tools/assemble-sharh.js builds. Shown under each hadith in the chapter tab; 701's three parts share one entry on the last part */
const SHARH=window.SHARH||{};
// a big book keeps its commentary in one file per chapter (BOOK.sharhDir/<chapter id>.json), fetched the first time the chapter is shown
const SHLOAD={};
function loadSharh(cid){
  const dir=BOOK.sharhDir||'data/'+BOOK.key+'-sharh/'; if(SHLOAD[cid]||BOOK.sharh===false)return; SHLOAD[cid]=1;
  fetch(dir+cid+'.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;Object.assign(SHARH,j);if(CUR===cid&&typeof renderAll==='function')renderAll()}).catch(()=>{SHLOAD[cid]=0});
}
// the commentaries put the text being explained in (…); show it bold so it stands out from the explanation
function richText(p,txt){
  txt.split(/(\([^()]{1,400}\))/).forEach(part=>{
    if(/^\(.*\)$/.test(part)){const b=document.createElement('b');b.textContent=part;p.append(b)}else p.append(part)});
}
function sharhEl(id){
  const s=SHARH[id]; if(!s)return null;
  const d=document.createElement('details'); d.className='sharh';
  const sm=document.createElement('summary'); sm.textContent=s.title; d.append(sm);
  s.secs.forEach(sec=>{
    const h=document.createElement('h4'); h.textContent=sec.src; d.append(h);
    if(sec.url){const r=document.createElement('a'); r.className='ref'; r.href=sec.url; r.target='_blank'; r.rel='noopener'; r.textContent=sec.ref+' ↗'; d.append(r)}else if(sec.ref){const r=document.createElement('p'); r.className='src'; r.textContent=sec.ref; d.append(r)}
    sec.text.split(/\n\n+/).forEach(par=>{const p=document.createElement('p');richText(p,par);d.append(p)});
  });
  if(s.note){const n=document.createElement('p');n.className='src';n.textContent=s.note;d.append(n)}
  // a book's own footnotes need no note on where the texts come from
  const foot=s.foot!==undefined?s.foot:'النصوص منقولة بلفظها من المكتبة الشاملة وموقع quran.com، مع تصحيح أخطاء طباعية ظاهرة، وإعادة «ﷺ» حيث سقطت.';
  if(foot){const f=document.createElement('p'); f.className='src'; f.textContent=foot; d.append(f)}
  return d;
}

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const toAscii=s=>String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const numIn=v=>parseInt(toAscii(v),10);
const today=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dayDiff=(a,b)=>Math.round((new Date(a+'T12:00:00Z')-new Date(b+'T12:00:00Z'))/864e5);
const dayName=d=>{try{return new Intl.DateTimeFormat(window.LANG==='en'?'en-GB':'ar-JO',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return d}};
const when=d=>{const n=dayDiff(d,today());return n<=0?'اليوم':n===1?'بكرة':n===2?'بعد بكرة':`بعد ${ar(n)} ${n<=10?'أيام':'يوم'}`};

/* ---------- learning, linking, block review ----------
   Units of the current chapter are learned in order (or as picked). Each day after the new unit, everything learned so far
   in that chapter is recited once together ("ربط"). A finished chapter becomes one block, reviewed on spaced steps:
   blocks[chapter] is one FSRS card (srs.js): {s, d, last, due, lap, reps}. */
const inDays=n=>n<=1?'بكرة':n===2?'بعد يومين':`بعد ${ar(n)} ${n<=10?'أيام':'يوم'}`;
const LSK=BOOK.lsk;
// extra: today's added allowance of new units; pick: units chosen to learn next; blockAhead/link: per chapter, the day a review was pulled forward / the linking was done
let S={per:1,goal:BOOK.study==='qa'?3:10,read:{},cards:{},newDay:'',newCount:0,reps:{},log:{},mistW:{},extra:{d:'',n:0},pick:[],blocks:{},blockAhead:{},link:{},cur:''};
function save(){try{localStorage.setItem(LSK,JSON.stringify(S))}catch(e){}}
function load(){try{const v=localStorage.getItem(LSK);return v?JSON.parse(v):null}catch(e){return null}}
// progress saved before chapters existed had a single block and plain-string dates for the first chapter
function migrate(o){const c0=CH[0].id;
  if(o.block){o.blocks={[c0]:o.block};delete o.block}
  if(typeof o.link==='string')o.link=o.link?{[c0]:o.link}:{};
  if(typeof o.blockAhead==='string')o.blockAhead=o.blockAhead?{[c0]:o.blockAhead}:{};
  delete o.ahead; return o}
function rollNew(){if(S.newDay!==today()){S.newDay=today();S.newCount=0}}
function logToday(k){const t=today();S.log[t]=S.log[t]||{n:0,r:0};S.log[t][k]++}
/* tracks (books with BOOK.tracks, i.e. Riyad as-Salihin): how much of the book is memorised.
   full: every verse and hadith with its narrator line and takhrij; matn: the hadiths only, the narrator line and the takhrij
   shown for reading but not memorised; first: like matn, each chapter's first hadith only (all its parts), to go through the
   whole book once. Progress is kept per unit, so switching tracks loses nothing. */
// BOOK.tracks is true for Riyad, or a list [{k, l, note, kinds}] where kinds are the unit kinds memorised in that track
// (other units are left out); BOOK.track is the default
const TDEF=Array.isArray(BOOK.tracks)?BOOK.tracks:BOOK.tracks?[{k:'full',l:'كامل',note:'الآيات والأحاديث كاملة بالراوي والتخريج.'},{k:'matn',l:'متن الأحاديث',note:'الأحاديث بس: الراوي والتخريج بيضلّوا ظاهرين للقراءة، وما بتنحفظ الآيات.'},{k:'first',l:'حديث من كل باب',note:'أول حديث من كل باب (متن)، عشان تمرّ على الكتاب كله مرة، وبعدين بتكمّل الباقي.'}]:null;
const TRACKS=TDEF&&TDEF.map(t=>[t.k,t.l]);
const track=()=>TRACKS&&(S.track||BOOK.track)||'full';
const hnum=u=>parseInt(u.id,10);
function inTrack(c,t){if(t==='full')return c.units; const td=TDEF.find(x=>x.k===t); if(td&&td.kinds)return c.units.filter(u=>td.kinds.includes(u.kind)); const h=c.units.filter(u=>u.kind==='hadith'); if(t!=='first')return h; return h.filter(u=>hnum(u)===hnum(h[0]))}
const TC={};
const unitsOf=ch=>{const t=track();return TC[t+'|'+ch]||(TC[t+'|'+ch]=inTrack(CHI[ch],t))};
// segments memorised in this track (the others are drawn as plain text)
const memSeg=k=>track()==='full'||k==='matn';
// units, and a rough time to finish, for each track
function trackInfo(t){let n=0,left=0;CH.forEach(c=>inTrack(c,t).forEach(u=>{n++;if(!S.cards[u.id])left++}));return {n,left,days:Math.ceil(left/Math.max(1,S.per))}}
const span=d=>d<=45?ar(d)+' يوم':d<=540?'حوالي '+ar(Math.round(d/30))+' شهر':'حوالي '+ar(Math.round(d/36.5)/10).replace('.','٫')+' سنة';
const learnedIds=(ch=CUR)=>unitsOf(ch).filter(u=>S.cards[u.id]).map(u=>u.id);
const allLearned=(ch=CUR)=>unitsOf(ch).every(u=>S.cards[u.id]);
function ensureBlock(ch){if(unitsOf(ch).length&&allLearned(ch)&&!S.blocks[ch])S.blocks[ch]=SRS.fresh(today())}
function setCur(id){if(!CHI[id])id=CH[0].id;
  // a chapter with nothing to memorise in this track (only verses, or the preface) hands over to the next one
  if(!unitsOf(id).length){const i=CH.findIndex(c=>c.id===id),nx=[...CH.slice(i+1),...CH.slice(0,i)].find(c=>unitsOf(c.id).length&&!allLearned(c.id))||CH.find(c=>unitsOf(c.id).length);if(nx)id=nx.id}
  CUR=id;U=unitsOf(id);S.cur=id}
// the next chapter after the current one that is not finished yet
const nextChapter=()=>{const i=CH.findIndex(c=>c.id===CUR);return [...CH.slice(i+1),...CH.slice(0,i)].find(c=>!allLearned(c.id))};
function gradeBlock(ch,g){
  const c=S.blocks[ch]; if(!c)return; delete S.blockAhead[ch]; delete c.old;
  SRS.review(c,g,today(),ch);
  logToday('r'); save();
}
function learn(id){S.cards[id]={d:today()};delete S.reps[id];rollNew();S.newCount++;logToday('n');ensureBlock(CUR);save()}
const extraToday=()=>S.extra.d===today()?S.extra.n:0;
const dueBlocks=()=>CH.filter(c=>{const b=S.blocks[c.id];return b&&(b.due<=today()||S.blockAhead[c.id]===today())});
const linkDue=()=>!allLearned()&&learnedIds().length>=2&&S.link[CUR]!==today();
const unstarted=()=>{const rest=U.filter(u=>!S.cards[u.id]);return [...S.pick.map(id=>UI[id]).filter(u=>u&&U.includes(u)&&!S.cards[u.id]),...rest.filter(u=>!S.pick.includes(u.id))]};
function newList(){rollNew();const left=Math.max(0,S.per+extraToday()-S.newCount);return unstarted().slice(0,left)}
// flexible ward: learn one more today, review a chapter early, or put the current card off until tomorrow
function addNew(id){if(S.extra.d!==today())S.extra={d:today(),n:0};S.extra.n++;if(id){S.pick=[id,...S.pick.filter(x=>x!==id)]}save()}
function postpone(kind,ch){if(kind==='block'){S.blocks[ch].due=addDays(today(),1);delete S.blockAhead[ch]}else if(kind==='link'){S.link[CUR]=today()}else{rollNew();S.newCount++}save()}
const stageTxt=c=>SRS.label(c);
// a chapter that turned out forgotten goes back to learning, unit by unit
function relearn(ch){unitsOf(ch).forEach(u=>{delete S.cards[u.id];delete S.reps[u.id]});delete S.blocks[ch];delete S.blockAhead[ch];delete S.link[ch];setCur(ch);save()}

/* ---------- old memorisation: chapters known before using the site ----------
   Fully known chapters become blocks right away. Their first reviews are spread over the coming days, at most `cap` reviews a day
   counting the ones already due, so a long list never lands on one day. Strength sets the starting stage. Partly known chapters
   get their first units marked as learned and continue from there. */

function spread(dues,n,cap){
  const cnt={}; dues.forEach(d=>{const k=d<today()?today():d;cnt[k]=(cnt[k]||0)+1});
  const out=[]; let d=today();
  for(let i=0;i<n;i++){while((cnt[d]||0)>=cap)d=addDays(d,1);out.push(d);cnt[d]=(cnt[d]||0)+1}
  return out;
}
function oldRow(ch){
  const row=document.createElement('div'); row.className='prow';
  const info=document.createElement('div'); info.className='pmeta'; const t=document.createElement('b'); t.textContent=ch.title;
  const by=document.createElement('small'); by.textContent=ar(unitsOf(ch.id).length)+' · '+chapterStatus(ch); info.append(t,by); row.append(info);
  if(allLearned(ch.id)){const x=document.createElement('span');x.className='pill new';x.textContent='محفوظ ✓';row.append(x);return row}
  const sel=document.createElement('select'); sel.className='oldsel'; sel.dataset.ch=ch.id; const n=learnedIds(ch.id).length;
  const opt=(v,l)=>{const o=document.createElement('option');o.value=v;o.textContent=l;sel.append(o)};
  opt('',n?'زي ما هو':'مش حافظه'); opt('all','حافظه كامل');
  unitsOf(ch.id).slice(n,-1).forEach((u,k)=>opt(String(n+k+1),'لحد: '+u.label));
  row.append(sel); return row;
}
function openOld(first){
  const list=$('oldList'); list.replaceChildren(); let box=list, gname=null;
  CH.forEach(ch=>{
    if(ch.group&&ch.group!==gname){gname=ch.group;const d=document.createElement('details');d.className='cgroup';const sm=document.createElement('summary');sm.textContent=gname;d.append(sm);list.append(d);box=d}
    box.append(oldRow(ch))});
  // a book can have hundreds of chapters: a reader with nothing memorised finds the way on above the list, not under it
  if(first)list.before($('oldSkip')); else $('oldApply').after($('oldSkip'));
  $('oldSkip').textContent=first?'ما عندي محفوظ قديم، ببلّش من جديد':'رجوع'; $('oldMsg').textContent='';
  showScreen('old');
}
function applyOld(){
  const str=$('oldStr').value, cap=Math.max(1,Math.min(20,numIn($('oldCap').value)||2));
  const full=[], part=[];
  document.querySelectorAll('#oldList select').forEach(s=>{const v=s.value,ch=s.dataset.ch; if(v==='all')full.push(ch); else if(v)part.push([ch,+v])});
  if(!full.length&&!part.length){$('oldMsg').textContent='ما علّمت ولا باب. اختر «حافظه كامل» أو «لحد…» جنب الأبواب اللي حافظها.';return}
  const dues=spread(Object.values(S.blocks).map(b=>b.due),full.length,cap);
  full.forEach((ch,i)=>{unitsOf(ch).forEach(u=>{if(!S.cards[u.id])S.cards[u.id]={d:today(),old:1}}); S.blocks[ch]=SRS.known(str,today(),dues[i])});
  part.forEach(([ch,k])=>unitsOf(ch).slice(0,k).forEach(u=>{if(!S.cards[u.id])S.cards[u.id]={d:today(),old:1}}));
  // carry on learning in a partly known chapter, unless the current one is already under way
  if(part.length&&(allLearned()||!learnedIds().length||full.includes(CUR)))setCur(part[0][0]);
  else if(allLearned()){const nx=nextChapter();if(nx)setCur(nx.id)}
  save(); renderAll(); showScreen('main');
  const last=dues[dues.length-1];
  $('cardBox').prepend(Object.assign(document.createElement('div'),{className:'chapstat',textContent:
    (full.length?`انضاف ${full.length===1?"باب واحد":full.length===2?"بابين":ar(full.length)+(full.length<=10?" أبواب":" بابًا")} للمراجعة، أولها ${when(dues[0])}`+(last!==dues[0]?` وآخرها ${when(last)}.`:'.'):'')+(part.length?` وعلّمت المحفوظ من ${part.length===1?"باب":ar(part.length)+" أبواب"}، وبتكمل حفظه من وين وقفت.`:'')}));
}
const W=BOOK.unitWord||'حديث';
/* a textbook studied by questions (BOOK.study 'qa'): each unit has a question q, recitals show the questions with their
   answers folded (retrieval, not rereading), each chapter is read whole once before its points are learned (sharh entry
   'read:<chapter id>'), and a «الخريطة» tab shows the whole book as a tree of its chapters and points */
const QA=BOOK.study==='qa';

/* ---------- rendering a unit ---------- */
function words(text,cls){
  const box=document.createElement('span'); box.className='seg '+cls;
  text.split(' ').forEach((w,k,a)=>{
    const s=document.createElement('span'); s.className='w';
    const m=w.match(/^([^ً-ْٰ]?[ً-ْٰ]*)([\s\S]*)$/);
    const h=document.createElement('span'); h.textContent=m[1];
    const r=document.createElement('span'); r.className='rest'; r.textContent=m[2];
    s.append(h,r); box.append(s); if(k<a.length-1)box.append(document.createTextNode(' '));
  });
  return box;
}
function unitEl(u,opts={}){
  const d=document.createElement('div'); d.className='unit'; d.dataset.id=u.id;
  const h=document.createElement('div'); h.className='uhead';
  const l=document.createElement('span'); l.textContent=u.q&&!opts.status?'':u.label; h.append(l);
  if(opts.status){const c=S.cards[u.id]; const p=document.createElement('span'); p.className='pill'+(c?'':' new'); p.textContent=c?'محفوظ ✓':'لسا ما بلّشته'; h.append(p)}
  const t=document.createElement('div'); t.className='utext';
  u.segs.forEach(([k,txt],i)=>{if(memSeg(k))t.append(words(txt,'seg-'+k));else{const o=document.createElement('span');o.className='seg seg-'+k+' seg-off';o.textContent=txt;t.append(o)} if(i<u.segs.length-1)t.append(document.createTextNode(' '))});
  d.append(h);
  if(u.q){const q=document.createElement('div');q.className='uq';q.textContent=u.q;d.append(q)}
  d.append(t);
  if(u.q){const b=document.createElement('button');b.type='button';b.className='btn qshow';b.textContent='اكشف الجواب';d.append(b)}
  if(u.gloss&&opts.gloss!==false){const g=document.createElement('div');g.className='gloss';g.innerHTML='معاني: '+u.gloss.map(([a,b])=>`<b>${a}</b>: ${b}`).join(' · ');d.append(g)}
  return d;
}

/* ---------- study modes ---------- */
const MODES=[...(QA?[['qa','سؤال وجواب']]:[]),['full','كامل'],['fade','إخفاء تدريجي'],['reveal','مخفي'],['voice','تسميع بالصوت']];
let mode={today:'full',all:'full'};
function modeBar(key,box,onChange){
  box.replaceChildren();
  MODES.forEach(([m,l])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.setAttribute('aria-pressed',String(mode[key]===m));
    b.addEventListener('click',()=>{if(VS.on)vStop(true);window.UI.reveal.stop();mode[key]=m;onChange()});box.append(b)});
  // the fading mode adds its level control under the buttons
  if(mode[key]==='fade'){const fb=window.UI.fadeBar(onChange);fb.style.gridColumn='1/-1';box.append(fb)}
}
function applyMode(el,m){el.classList.remove('m-qa','m-full','m-hint','m-fade','m-reveal','m-hide','m-voice','open');el.classList.add('m-'+m);if(m==='fade')window.UI.fade(el,window.UI.fadeLevel())}
document.addEventListener('click',e=>{
  // a question with its answer folded: tapping it (or «اكشف الجواب») shows the answer
  const qh=e.target.closest('.uq,.qshow'); if(qh&&qh.closest('.m-qa')){qh.closest('.unit').classList.toggle('shown');return}
  // in voice mode, tapping a passage's heading starts the recitation there
  const hd=e.target.closest('.uhead'); if(hd&&hd.closest('.m-voice')){const first=hd.closest('.unit').querySelector('.w'),k=vWords().indexOf(first);
    if(k>=0){if(VS.on)vStop(true);VS.start=k;vReset();window.UI.toast('التسميع بيبلّش من «'+hd.firstChild.textContent+'»')}return}
  const w=e.target.closest('.w'); if(!w)return;
  if(w.classList.contains('fz')&&w.closest('.m-fade')){w.classList.toggle('peek');return}
  const host=w.closest('.m-hide,.m-voice'); if(!host)return;
  if(host.classList.contains('m-hide'))w.classList.toggle('peek');
  else if(!w.classList.contains('said')){const k=vWords().indexOf(w);if(k>=0){VS.hints.add(k);vUpdate()}}
});

/* ---------- today: one card at a time ---------- */
let voiceHost=null;
// several units shown together, for the linking recitation and the block review
function blockEl(ids){const w=document.createElement('div');w.className='block';ids.forEach(id=>w.append(unitEl(UI[id],{gloss:false})));return w}
function renderToday(){
  const fresh=newList(), due=dueBlocks(), bd=due[0], ld=linkDue();
  $('stNew').textContent=ar(fresh.length); $('stDue').textContent=ar(due.length+(ld?1:0));
  $('stMem').textContent=ar(learnedIds().length); $('stTotal').textContent=ar(U.length);
  const box=$('cardBox'); box.replaceChildren(); voiceHost=null;
  // two lanes, as in hadith circles: reviewing finished chapters, and memorising new units (+ linking them).
  // Neither waits for the other; the user picks the lane, and an empty lane falls back to the other one.
  const revKind=bd?'block':null, newKind=fresh.length?'new':ld?'link':null;
  let lane=null;try{lane=localStorage.getItem('ui_lane_'+BOOK.key)}catch(e){}
  const kind=revKind&&newKind?(lane==='new'?newKind:revKind):revKind||newKind;
  if(revKind&&newKind){
    const sw=document.createElement('div'); sw.className='modes lanes';
    [['rev','🔁 المراجعة ('+ar(due.length)+')',revKind],['new','✨ الحفظ الجديد ('+ar(fresh.length+(ld?1:0))+')',newKind]].forEach(([k,l,kd])=>{
      const b=document.createElement('button'); b.type='button'; b.textContent=l; b.setAttribute('aria-pressed',String(kd===kind));
      b.addEventListener('click',()=>{try{localStorage.setItem('ui_lane_'+BOOK.key,k)}catch(e){}if(VS.on)vStop(true);renderToday()}); sw.append(b)});
    box.append(sw);
  }
  if(!kind){
    const e=document.createElement('div'); e.className='empty';
    const b=S.blocks[CUR], nx=allLearned()&&MULTI?nextChapter():null;
    e.textContent=b?`ما شاء الله، «${CHI[CUR].title}» محفوظ 🤍 · مراجعته الجاية ${when(b.due)} (${stageTxt(b)})`:'خلصت ورد اليوم 🤍 · والجديد الجاي بكرة';
    box.append(e);
    const qc=quizCard(CUR,true); if(qc)box.append(qc);
    if(nx){const go=document.createElement('button');go.className='btn primary';go.textContent='ابدأ الباب الجاي: «'+nx.title+'»';go.addEventListener('click',()=>{setCur(nx.id);save();renderAll()});box.append(go)}
    if(MULTI&&allLearned()){const pick=document.createElement('button');pick.className='btn';pick.textContent='اختر باب ثاني';pick.addEventListener('click',()=>{$('chapCard').hidden=false;renderChapters();$('chapCard').scrollIntoView({block:'start',behavior:'smooth'})});box.append(pick)}
    box.append(wardActions(null)); updateVoicebar(); return;
  }
  if(QA&&kind==='new'&&!learnedIds().length&&!S.read[CUR]){
    const tg=document.createElement('div'); tg.className='row'; const pl=document.createElement('span'); pl.className='pill new'; pl.textContent='قبل الحفظ · اقرأ الباب كامل'; tg.append(pl);
    const nt=document.createElement('p'); nt.className='note'; nt.style.margin='0';
    nt.textContent='اقرأ «'+CHI[CUR].title+'» كامل مرة بتمهّل وافهمه، وبعدين بتحفظ نقاطه المركزية ('+ar(U.length)+') كسؤال وجواب.';
    const rd=sharhEl('read:'+CUR), wd=sharhEl('words:'+CUR), it=introEl(CUR), tr=treeEl(CUR); box.append(tg,nt); if(it)box.append(it); if(wd){wd.classList.add('words');box.append(wd)} if(tr)box.append(tr);
    if(rd){rd.open=true;rd.classList.add('readall');box.append(rd)}else{const w=document.createElement('p');w.className='note';w.textContent='عم يتحمّل نص الباب…';box.append(w)}
    const ok=document.createElement('button'); ok.className='btn primary'; ok.textContent='قرأته، يلّا نحفظ ✓';
    ok.addEventListener('click',()=>{snap('قرأت «'+CHI[CUR].title+'»');S.read[CUR]=today();save();renderAll();scrollTo(0,0)});
    box.append(ok,wardActions(null)); updateVoicebar(); return;
  }
  const u=kind==='new'?fresh[0]:null, ids=kind==='block'?unitsOf(bd.id).map(x=>x.id):learnedIds();
  const tag=document.createElement('div'); tag.className='row';
  const p=document.createElement('span'); p.className='pill'+(kind==='new'?' new':'');
  p.textContent=kind==='new'?'جديد · احفظه':kind==='block'?`مراجعة «${bd.title}» كاملًا · ${S.blocks[bd.id].old?'محفوظ قديم، أول مراجعة':stageTxt(S.blocks[bd.id])}`:QA?`ربط · جاوب أسئلة اللي حفظته من الباب (${ar(ids.length)})`:`ربط · سمّع كل اللي حفظته من الباب (${ar(ids.length)})`; tag.append(p);
  const modes=document.createElement('div'); modes.className='modes';
  // a new unit opens in full text, recitations open hidden; the user can switch after that
  const key=kind+(u?u.id:bd?bd.id:CUR);
  if(mode._seen!==key){mode.today=kind==='new'?'full':QA?'qa':'reveal';mode._seen=key}
  const el=kind==='new'?unitEl(u,{gloss:true}):blockEl(ids); applyMode(el,mode.today); voiceHost=el;
  modeBar('today',modes,renderToday);
  // a text with explanations opens a chapter with its plain intro (a QA book shows it on the reading step)
  if(!QA&&kind==='new'&&!learnedIds().length){const it=introEl(CUR);if(it)box.append(it)}
  box.append(tag,modes,el);
  // word-by-word self-recitation runs on the card shown, while the today tab is open
  if(mode.today==='reveal'&&active==='today')window.UI.reveal.start(el,'الفقرة كاملة');
  if(kind==='new'){
    const n=S.reps[u.id]||0;
    const c=document.createElement('div'); c.className='counter';
    const t=document.createElement('button'); t.className='tap'+(n>=S.goal?' full':''); t.dataset.fab=''; t.innerHTML=`${ar(n)}<small>من ${ar(S.goal)}</small>`;
    t.addEventListener('click',()=>{S.reps[u.id]=(S.reps[u.id]||0)+1;save();renderToday()});
    const side=document.createElement('div'); side.style.flex='1';
    // the how-to line only for the first days
    if(Object.keys(S.log||{}).length<=2)side.innerHTML=QA?'<p class="note" style="margin:0 0 8px">اقرأ السؤال وجوابه وافهمه («من الكتاب» تحت فيه الفقرة كاملة)، واضغط الدائرة بعد كل قراءة. وجرّب «سؤال وجواب» لتختبر حالك قبل «حفظته».</p>':'<p class="note" style="margin:0 0 8px">اقرأه كامل، واضغط الدائرة بعد كل قراءة. جرّب «إخفاء تدريجي» و«مخفي» لما تحس إنه بلّش يثبت.</p>';
    const done=document.createElement('button'); done.className='btn primary'; done.textContent='حفظته ✓'; done.disabled=n<Math.min(3,S.goal);
    done.addEventListener('click',()=>{if(VS.on)vStop(true);mode._seen='';snap('حفظت '+u.label);learn(u.id);renderAll();undoToast('حفظته ✓')});
    side.append(done); c.append(t,side); box.append(c);
    {const ex=exEl(u.id);if(ex)box.append(ex);const sh=sharhEl(u.id);if(sh)box.append(sh)}
  }else{
    const show=document.createElement('button'); show.className='btn'; show.textContent=QA?'اكشف كل الأجوبة':'اكشف النص';
    show.addEventListener('click',()=>{if(VS.on)vStop(true);window.UI.reveal.stop();el.classList.add('open');applyMode(el,'full')});
    const hint=document.createElement('p'); hint.className='note'; hint.style.margin='0';
    if(kind==='link'){
      hint.textContent=QA?'جاوب كل سؤال من حفظك، بصوتك أو بقلبك، وبعدين اضغطه لتكشف الجواب وتتأكد. هاد بيربط معلومات الباب ببعضها.':'سمّع كل اللي حفظته من أول الباب لآخر '+W+' حفظته، مرة وحدة متصلة، بصوتك أو بقلبك. هاد بيربط المحفوظ ببعضه.';
      const ok=document.createElement('button'); ok.className='btn primary'; ok.textContent='سمّعته ✓';
      ok.addEventListener('click',()=>{if(VS.on)vStop(true);mode._seen='';snap('سمّعت الربط');doneLink();renderAll();undoToast('سمّعته ✓')});
      box.append(show,hint,ok);
    }else{
      hint.textContent=QA?'جاوب أسئلة الباب كلها من حفظك بالترتيب، واكشف كل جواب بعد ما تجاوبه، وبعدين قيّم حالك بصدق.':'سمّع الباب كامل من حفظك بالترتيب، اكشفه، وبعدين قيّم حالك بصدق.';
      const g=document.createElement('div'); g.className='grades';
      const pv=SRS.preview(S.blocks[bd.id],today());
      [['again','نسيت',inDays(pv.again),'bad'],['hard','صعب',inDays(pv.hard),'gold'],['good','تمام',inDays(pv.good),'primary']].forEach(([k,l,sub,c])=>{
        const b=document.createElement('button'); b.className='btn '+c; b.innerHTML=`${l}<small>${sub}</small>`;
        b.addEventListener('click',()=>{if(VS.on)vStop(true);mode._seen='';snap('قيّمت مراجعة «'+bd.title+'»');gradeBlock(bd.id,k);renderAll();undoToast('انسجّل التقييم: '+l)}); g.append(b)});
      box.append(show,hint,g);
    }
  }
  box.append(wardActions(kind,bd&&bd.id,u?[u.id]:ids));
  updateVoicebar();
}
/* ---------- undo: each step that changes progress is snapshotted first, and can be taken back ---------- */
const UNDO=[];
function snap(label){UNDO.push({label,s:JSON.stringify(S)});if(UNDO.length>30)UNDO.shift()}
function undo(){const u=UNDO.pop();if(!u)return;S=JSON.parse(u.s);setCur(S.cur);mode._seen='';save();renderAll();window.UI.toast('رجعت عن: '+u.label)}
const undoToast=label=>window.UI.toast(label,{label:'تراجع',fn:undo});
function doneLink(){S.link[CUR]=today();logToday('r');save()}
const goToday=()=>document.querySelector('.tabs button[data-v="today"]').click();
// report a mistake in a unit (no undo step and no redraw: it only opens the report sheet)
function repBtn(u){const b=document.createElement('button');b.className='btn';b.textContent='⚑ بلّغ';b.addEventListener('click',()=>window.UI.report({book:BOOK.key,title:BOOK.title+' · '+CHI[CUR].title,id:u.id,label:u.label,text:u.segs.map(x=>x[1]).join(' ')}));return b}
function actBtn(txt,fn){const b=document.createElement('button');b.className='btn';b.textContent=txt;b.addEventListener('click',()=>{snap(txt.replace(/^\S+\s/,''));if(VS.on)vStop(true);mode._seen='';fn();renderAll()});return b}
function wardActions(kind,ch,ids){
  const box=document.createElement('div'); box.className='ward';
  // the rarer actions fold behind «✎ عدّل الورد»; listening and «اختبرني» stay in sight
  const fold=document.createElement('details'); fold.className='wfold'; const sm=document.createElement('summary'); sm.textContent='✎ عدّل الورد'; fold.append(sm);
  const lead=document.createElement('div'); lead.className='row';
  const row=document.createElement('div'); row.className='row';
  if(unstarted().length>newList().length)row.append(actBtn('➕ زيد محفوظ جديد',()=>addNew()));
  const due=dueBlocks().map(c=>c.id);
  if(S.blocks[CUR]&&!due.includes(CUR))row.append(actBtn('🔁 راجع الباب كامل اليوم',()=>{S.blockAhead[CUR]=today();save()}));
  if(kind)row.append(actBtn('⏭ أجّل هاد لبكرة',()=>postpone(kind,ch)));
  if(kind==='block')row.append(actBtn('↩︎ نسيته، رجّعه للحفظ',()=>{if(confirm('بدك ترجع تحفظ «'+CHI[ch].title+'» فقرة فقرة من جديد؟'))relearn(ch)}));
  // the recording of the current chapter, when there is one
  const md=window.UI.mediaFor(BOOK.key), cu=md&&(md.chap&&md.chap[CUR]||md.chapN&&md.chapN(CH.findIndex(c=>c.id===CUR)+1));
  if(cu){const lb=document.createElement('button');lb.className='btn';lb.textContent=md.chapN?'🎧 استمع للحديث':'🎧 استمع للباب';lb.addEventListener('click',()=>window.UI.play(cu,CHI[CUR].title+' · '+md.chapBy));lead.append(lb)}
  // five-step practice on the passage shown, and the passage as a picture
  const tu=(ids||[]).map(id=>UI_[id]).filter(Boolean), memText=u=>u.segs.filter(([k])=>memSeg(k)).map(x=>x[1]).join(' ');
  if(kind==='new'&&tu.length){const t=document.createElement('button');t.className='btn';t.textContent='🪜 درّبني خطوة خطوة';t.addEventListener('click',()=>window.UI.practice().then(p=>p.train({id:BOOK.key+':'+tu[0].id,title:'تدريب على الورد',lines:p.phrases(memText(tu[0]))})).catch(console.warn));lead.append(t)}
  if(tu.length){const t=document.createElement('button');t.className='btn';t.textContent='📤 صورة للمشاركة';t.addEventListener('click',()=>window.UI.practice().then(p=>p.share({items:tu.map(u=>({a:memText(u),b:'',label:u.label})),by:BOOK.title})).catch(console.warn));row.append(t)}
  // «اختبرني»: the opening words of a memorised passage, and the reader goes on
  const learnedAll=Object.keys(S.cards).filter(id=>UI_[id]);
  if(learnedAll.length){const qb=document.createElement('button');qb.className='btn gold';qb.textContent='🎯 اختبرني';qb.addEventListener('click',()=>{
    window.UI.quiz(learnedAll.map(id=>{const u=UI_[id],txt=u.segs.map(x=>x[1]).join(' '),w=txt.split(' ');return {label:u.label,prompt:u.q||w.slice(0,Math.min(6,Math.ceil(w.length/3))).join(' ')+' …',answer:txt}}),'اختبرني · '+BOOK.title)});lead.append(qb)}
  if(UNDO.length){const u=document.createElement('button');u.className='btn';u.textContent='↶ تراجع عن «'+UNDO[UNDO.length-1].label+'»';u.addEventListener('click',undo);row.append(u)}
  if(lead.childElementCount)box.append(lead);
  if(row.childElementCount){fold.append(row);box.append(fold)}
  if(!box.childElementCount)return document.createTextNode('');
  return box;
}
function renderAll(){
  renderToday();
  const list=$('allList'); list.replaceChildren(); loadSharh(CUR);
  const st=document.createElement('div'); st.className='chapstat';
  const b=S.blocks[CUR];
  st.textContent=b?`الباب محفوظ كامل ✓ · مراجعته: ${stageTxt(b)} · موعدها ${when(b.due)}`:`محفوظ ${ar(learnedIds().length)} من ${ar(U.length)} · لما تختم الباب بيصير مراجعة كاملة له ككتلة وحدة`;
  list.append(st);
  // the chapter's plain intro, tree, hard words and exercises, for any book that has them (the usul book, explain-layer.js)
  {const it=introEl(CUR);if(it){it.open=false;list.append(it)}const tr=treeEl(CUR);if(tr)list.append(tr);const wd=sharhEl('words:'+CUR);if(wd){wd.classList.add('words');list.append(wd)}const rd=sharhEl('read:'+CUR);if(rd){rd.classList.add('readall');list.append(rd)}const qc=quizCard(CUR);if(qc)list.append(qc)}
  CHI[CUR].units.forEach(u=>{if(!U.includes(u)){const el=unitEl(u,{status:false});el.classList.add('off');applyMode(el,mode.all);const ra=document.createElement('div');ra.className='row';ra.append(repBtn(u));el.append(ra);const ex=exEl(u.id);if(ex)el.append(ex);const sh=sharhEl(u.id);if(sh)el.append(sh);list.append(el);return}
    const el=unitEl(u,{status:true});applyMode(el,mode.all);
    const c=S.cards[u.id], acts=document.createElement('div'); acts.className='row';
    if(!c)acts.append(actBtn('➕ احفظه اليوم',()=>{addNew(u.id);goToday()}));
    else acts.append(actBtn('↩︎ رجّعه للحفظ',()=>{delete S.cards[u.id];const ch=CH.find(x=>x.units.includes(u));if(ch){delete S.blocks[ch.id];delete S.blockAhead[ch.id]}save()}));
    acts.append(repBtn(u));
    if(acts.childElementCount)el.append(acts);
    const ex=exEl(u.id); if(ex)el.append(ex);
    const sh=sharhEl(u.id); if(sh)el.append(sh);
    list.append(el)});
  if(active==='all')voiceHost=list;
  if(mode.all==='reveal'&&active==='all')window.UI.reveal.start(list,'الفقرة كاملة');
  modeBar('all',document.querySelector('.modes[data-list="all"]'),renderAll);
  const lg=$('dayLog'); lg.replaceChildren();
  const days=Object.keys(S.log).sort().reverse();
  if(!days.length){const e=document.createElement('div');e.className='empty';e.textContent='سيظهر هنا كل يوم بتحفظ أو بتراجع فيه.';lg.append(e)}
  days.slice(0,60).forEach(d=>{const x=document.createElement('div');const a=document.createElement('span');a.textContent=dayName(d);const b=document.createElement('span');b.className='note';b.textContent=`جديد ${ar(S.log[d].n)} · مراجعة ${ar(S.log[d].r)}`;x.append(a,b);lg.append(x)});
  renderChapters(); if(QA&&active==='map')renderMap();
  updateVoicebar();
}
/* ---------- «وضّحلي» and «اختبر فهمك» (QA books) ----------
   Built by build-usul.js from tools/texts/usul/explain (EX-BRIEF.md) into the chapter's commentary file:
   'ex:<point>' the point in plain words, 'words:<chapter>' its hard words, 'quiz:<chapter>' {items:[{k,q,c?,a,w,src}]},
   exercises that make the reader apply the chapter to new cases. One at a time: a choice is checked at once; an open one
   is thought through, revealed, and graded by the reader. S.quiz[chapter] = {best, last, day, wrong:[item index]} (percent). */
function exEl(id){const e=sharhEl('ex:'+id);if(!e)return null;e.classList.add('exp');const ck=SHARH['ex:'+id].check;
  // quick questions: think, then reveal the answer
  if(ck&&ck.length){const h=document.createElement('h4');h.textContent='🤔 سؤال سريع';const f=e.querySelector('p.src:last-of-type');e.insertBefore(h,f);
    ck.forEach(c=>{const q=document.createElement('details');q.className='qchk';const s=document.createElement('summary');s.textContent=c.q;const a=document.createElement('p');a.textContent=c.a;q.append(s,a);e.insertBefore(q,f)})}
  return e}
// the chapter's tree («تشجير»): nested branches; «خبّي الفروع» hides every branch's words until tapped, to recite it from memory
function treeEl(cid){
  const t=SHARH['tree:'+cid]; if(!t)return null;
  const d=document.createElement('details'); d.className='sharh tree'; const sm=document.createElement('summary'); sm.textContent='🌳 تشجير الباب'; d.append(sm);
  const bar=document.createElement('div'); bar.className='row'; const hb=document.createElement('button'); hb.className='btn'; hb.textContent='🙈 خبّي الفروع وسمّع';
  const box=document.createElement('div'); box.className='tr';
  const node=(n,top)=>{const li=document.createElement('li'); const b=document.createElement('span'); b.className='tn'+(top?' top':''); b.textContent=n.t;
    b.addEventListener('click',()=>b.classList.remove('hid')); li.append(b);
    if(n.c&&n.c.length){const ul=document.createElement('ul'); n.c.forEach(c=>ul.append(node(c))); li.append(ul)} return li};
  const ul=document.createElement('ul'); ul.append(node(t,true)); box.append(ul);
  let hidden=false; hb.addEventListener('click',()=>{hidden=!hidden; box.querySelectorAll('.tn:not(.top)').forEach(x=>x.classList.toggle('hid',hidden)); hb.textContent=hidden?'👁 اكشف الكل':'🙈 خبّي الفروع وسمّع'});
  bar.append(hb); d.append(bar,box);
  const n=document.createElement('p'); n.className='src'; n.textContent=hidden?'':'اضغط على أي فرع مخفي لتكشفه. التشجير مساعد للحفظ، والمرجع نص الكتاب.'; d.append(n);
  return d;
}
function introEl(cid){const e=sharhEl('intro:'+cid);if(e){e.classList.add('intro');e.open=!S.read||!S.read[cid]}return e}
const QK={case:'طبّق على مسألة',spot:'ميّز',why:'علّل',diff:'فرّق',tf:'صح أم خطأ؟',recall:'تذكّر'};
function quizCard(cid,small){
  const z=SHARH['quiz:'+cid]; if(!z||!z.items.length)return null;
  const r=(S.quiz||{})[cid], box=document.createElement('div'); box.className='qzcard';
  const h=document.createElement('b'); h.textContent='🧠 اختبر فهمك للباب'; box.append(h);
  const p=document.createElement('p'); p.className='note';
  p.textContent=r?'أحسن نتيجة إلك '+ar(r.best)+'٪'+(r.best>=80?' · متقن ✓':' · لسا بدها شغل، الإتقان من ٨٠٪')
    :ar(z.items.length)+' تمارين بتخلّيك تطبّق قواعد الباب على مسائل جديدة وتفكّر فيها، مش بس تسترجع اللي حفظته.';
  box.append(p);
  const row=document.createElement('div'); row.className='row';
  const go=document.createElement('button'); go.className='btn'+(small&&r?'':' primary'); go.textContent=r?'↻ أعد الاختبار':'ابدأ الاختبار';
  go.addEventListener('click',()=>runQuiz(cid,z.items.map((_,i)=>i))); row.append(go);
  if(r&&r.wrong&&r.wrong.length){const w=document.createElement('button');w.className='btn';w.textContent='أعد اللي غلطت فيه ('+ar(r.wrong.length)+')';w.addEventListener('click',()=>runQuiz(cid,r.wrong.slice(),true));row.append(w)}
  box.append(row); return box;
}
function runQuiz(cid,idxs,again){
  const items=SHARH['quiz:'+cid].items, b=window.UI.sheet('🧠 '+CHI[cid].title); let i=0; const wrong=[];
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  function explain(it,ok){
    const w=el('div','qz-w'+(ok==null?'':ok?' ok':' no'));
    if(ok!=null)w.append(el('b','',ok?'✓ صح':'✗ مش هيك'));
    if(!it.c){w.append(el('h4','','الجواب'),el('p','',it.a))}
    w.append(el('h4','','ليش؟'),el('p','',it.w));
    if(it.src){const d=el('details','sharh');d.append(el('summary','','📖 من الكتاب'));it.src.split(/\n\n+/).forEach(t=>d.append(el('p','',t)));w.append(d)}
    return w;
  }
  function next(ok){if(!ok)wrong.push(idxs[i]);i++;step()}
  function step(){
    b.replaceChildren(); b.scrollTop=0;
    if(i>=idxs.length)return end();
    const it=items[idxs[i]];
    b.append(el('small','qz-k',ar(i+1)+' من '+ar(idxs.length)+' · '+(QK[it.k]||'')),el('p','qz-q',it.q));
    const nx=el('button','btn primary',i+1<idxs.length?'التالي ←':'شوف النتيجة');
    if(it.c){
      const cs=el('div','qz-cs'); let done=false;
      it.c.forEach((t,j)=>{const c=el('button','btn qz-c',t);c.addEventListener('click',()=>{if(done)return;done=true;const ok=j===it.a;
        c.classList.add(ok?'right':'wrong');if(!ok)cs.children[it.a].classList.add('right');b.append(explain(it,ok));nx.onclick=()=>next(ok);b.append(nx);nx.scrollIntoView({block:'nearest',behavior:'smooth'})});cs.append(c)});
      b.append(cs);
    }else{
      b.append(el('p','note','فكّر بالجواب وقوله أو اكتبه لحالك، وبعدين اكشفه وقارن.'));
      const rv=el('button','btn primary','اكشف الجواب');
      rv.addEventListener('click',()=>{rv.remove();b.append(explain(it,null));const g=el('div','row'),y=el('button','btn primary','جاوبتها صح ✓'),n=el('button','btn','غلطت أو نقصني ✗');
        y.onclick=()=>next(true);n.onclick=()=>next(false);g.append(y,n);b.append(g);g.scrollIntoView({block:'nearest',behavior:'smooth'})});
      b.append(rv);
    }
  }
  function end(){
    const q=S.quiz||(S.quiz={}), r=q[cid]||{best:0,wrong:[]};
    if(again){const fixed=idxs.filter(x=>!wrong.includes(x));r.wrong=(r.wrong||[]).filter(x=>!fixed.includes(x))}
    else{const pct=Math.round((idxs.length-wrong.length)*100/idxs.length);r.last=pct;r.best=Math.max(r.best||0,pct);r.wrong=wrong}
    r.day=today(); q[cid]=r; save();
    const pct=Math.round((idxs.length-wrong.length)*100/idxs.length);
    b.append(el('p','qz-score',ar(idxs.length-wrong.length)+' من '+ar(idxs.length)),
      el('p','note',pct>=80?'ما شاء الله، فاهم الباب 🤍':pct>=50?'منيح، ارجع للي غلطت فيه واقرأ «💡 وضّحلي» تحت نقاطه، وبعدين أعده.':'الباب بده قراءة تانية بتمهّل: اقرأ «📘 كلمات الباب» و«💡 وضّحلي» تحت كل نقطة، وبعدين جرّب مرة تانية.'));
    const row=el('div','row');
    if(wrong.length){const w=el('button','btn primary','أعد اللي غلطت فيه ('+ar(wrong.length)+')');w.onclick=()=>runQuiz(cid,wrong.slice(),true);row.append(w)}
    const c=el('button','btn','سكّر');c.onclick=()=>{window.UI.closeSheet();renderAll()};row.append(c); b.append(row);
  }
  step();
}

/* ---------- the map (QA books): the book as a tree, باب › مبحث › مطلب › points; a point opens to its question and answer ---------- */
function renderMap(){
  const box=$('mapBox'); if(!box)return; const open=new Set([...box.querySelectorAll('details[open]')].map(d=>d.dataset.k)); box.replaceChildren();
  const base=c=>c.title.replace(/ \([٠-٩]+\)$/,'');
  const det=(cls,k,txt,on)=>{const d=document.createElement('details');d.className=cls;d.dataset.k=k;d.open=open.has(k)||on;const s=document.createElement('summary');s.textContent=txt;d.append(s);return d};
  let g, gd=box, sup, node, nb;
  CH.forEach((c,i)=>{
    if(c.group!==g){g=c.group;sup=null;nb=null;
      const mine=CH.filter(x=>x.group===g), n=mine.reduce((a,x)=>a+x.units.length,0), l=mine.reduce((a,x)=>a+learnedIds(x.id).length,0);
      gd=det('tg','g'+i,(g||BOOK.title)+' · '+ar(l)+' من '+ar(n),!open.size&&mine.some(x=>x.id===CUR));box.append(gd)}
    if((c.sup||null)!==sup){sup=c.sup||null;nb=null;if(sup){const h=document.createElement('div');h.className='tsup';h.textContent=sup;gd.append(h)}}
    if(base(c)!==nb){nb=base(c);
      const parts=CH.filter(x=>x.group===c.group&&base(x)===nb), n=parts.reduce((a,x)=>a+x.units.length,0), l=parts.reduce((a,x)=>a+learnedIds(x.id).length,0);
      node=det('tc'+(parts.some(x=>x.id===CUR)?' cur':''),'c'+c.id,(l===n?'✓ ':'')+nb+' · '+ar(l)+' من '+ar(n),!open.size&&parts.some(x=>x.id===CUR));gd.append(node);
      const go=document.createElement('button'), tgt=parts.find(x=>!allLearned(x.id))||parts[0]; go.className='btn tgo';
      go.textContent=parts.some(x=>x.id===CUR)?'الباب الحالي ← اليوم':'احفظه هلأ';
      go.addEventListener('click',()=>{setCur(tgt.id);save();renderAll();goToday();scrollTo(0,0)}); node.append(go)}
    c.units.forEach(u=>{const d=det('tp','p'+u.id,(S.cards[u.id]?'✓ ':'')+u.label,false);
      if(u.q){const q=document.createElement('p');q.className='tq';q.textContent=u.q;d.append(q)}
      const a=document.createElement('p');a.className='ta';a.textContent=u.segs.map(x=>x[1]).join(' ');d.append(a);node.append(d)});
  });
}

/* ---------- chapters: the current one, and a list to switch between them ---------- */
function chapterStatus(c){const n=learnedIds(c.id).length,b=S.blocks[c.id];if(!unitsOf(c.id).length)return 'للقراءة بهالمسار';return b?'محفوظ ✓ · مراجعته '+when(b.due):n?`حافظ ${ar(n)} من ${ar(unitsOf(c.id).length)}`:'لسا ما بلّشته'}
function renderChapters(){
  if(!MULTI)return;
  if($('setup').hidden&&$('welcome').hidden&&$('oldMem').hidden)$('chapBar').hidden=false;
  const c=CHI[CUR]; $('cTitle').textContent=c.title; $('cBy').textContent=(c.group?c.group+' · ':'')+ar(unitsOf(c.id).length)+' '+(BOOK.unitWord==='فقرة'?'فقرة':'وحدة')+' · '+chapterStatus(c)+(track()!=='full'?' · مسار «'+TRACKS.find(x=>x[0]===track())[1]+'»':'');
  // the list itself (hundreds of rows in a big book) is only built while it is open
  if($('chapCard').hidden)return;
  // chapters grouped under their book («كتاب»), each group folds; the current one starts open
  const list=$('chapList'); list.replaceChildren(); let box=list, gname=null;
  CH.forEach(ch=>{
    if(ch.group&&ch.group!==gname){gname=ch.group; const d=document.createElement('details'); d.className='cgroup';
      const mine=CH.filter(x=>x.group===gname), done=mine.filter(x=>unitsOf(x.id).length&&allLearned(x.id)).length;
      d.open=mine.some(x=>x.id===CUR); const sm=document.createElement('summary'); sm.textContent=gname+' ('+ar(mine.length)+(done?' · ختمت '+ar(done):'')+')';
      d.append(sm); list.append(d); box=d}
    const row=document.createElement('div'); row.className='prow'+(ch.id===CUR?' cur':'');
    const info=document.createElement('div'); info.className='pmeta'; const t=document.createElement('b'); t.textContent=ch.title; const by=document.createElement('small'); const qz=(S.quiz||{})[ch.id]; by.textContent=ar(unitsOf(ch.id).length)+' · '+chapterStatus(ch)+(qz?' · 🧠 '+ar(qz.best)+'٪'+(qz.best>=80?' متقن':''):''); info.append(t,by);
    const acts=document.createElement('div'); acts.className='pacts';
    if(!unitsOf(ch.id).length){}
    else if(ch.id!==CUR){const go=document.createElement('button');go.className='btn';go.textContent='احفظه هلأ';go.addEventListener('click',()=>{setCur(ch.id);save();$('chapCard').hidden=true;renderAll();scrollTo(0,0)});acts.append(go)}
    else{const x=document.createElement('span');x.className='pill new';x.textContent='الحالي';acts.append(x)}
    row.append(info,acts); box.append(row)});
  // where the text comes from, and how it was vocalized
  if(BOOK.source||BOOK.note){const p=document.createElement('p');p.className='note';p.textContent=(BOOK.note?BOOK.note+' ':'')+(BOOK.source?'المصدر: '+BOOK.source:'');list.append(p)}
}
// the setup screen's chapter picker, grouped like the list
function fillChapPick(){
  if(!MULTI)return; $('chapPick').hidden=false; const sel=$('chapIn'); sel.replaceChildren(); let og=null, gname=null;
  CH.forEach(ch=>{if(ch.group!==gname){gname=ch.group;og=document.createElement('optgroup');og.label=gname||'';sel.append(og)}
    const o=document.createElement('option');o.value=ch.id;o.textContent=ch.title+(allLearned(ch.id)?' ✓':'');og.append(o)});
  sel.value=CUR;
}
if(MULTI){
  $('chapBtn').addEventListener('click',()=>{$('chapCard').hidden=!$('chapCard').hidden;renderChapters()});
  $('closeChap').addEventListener('click',()=>$('chapCard').hidden=true);
}

/* ---------- voice recitation (same matching as the Miyeea page) ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const VS={on:false,rec:null,finals:[],prev:[],lang:localStorage.getItem('ui_asrLang')||VOICE.LANGS[0],interim:'',hints:new Set(),start:0};
const vWords=()=>voiceHost?[...voiceHost.querySelectorAll('.w')].filter(w=>VOICE.norm(w.textContent)):[];
const vExp=()=>vWords().map(w=>({n:w.textContent}));
let lastRes={st:[],p:0};
// silent for a while in the middle: offer the hint instead of leaving the reader stuck
let stallT=0, stallP=-1;
function stall(p,n){if(VS.on&&p===stallP)return; stallP=VS.on?p:-1; clearTimeout(stallT); if(!VS.on)return; if(p>VS.start&&$('vMsg').textContent===STALL)vMsg('');
  if(p>VS.start&&p<n)stallT=setTimeout(()=>{if(VS.on&&!$('vMsg').textContent)vMsg(STALL)},8000)}
const STALL='وقفت؟ اضغط «تلميح» وبطلعلك الكلمة الجاية.';
function vUpdate(){
  const ws=vWords(); if(!ws.length)return;
  // each entry of finals is one recognizer session; the break between two tells the matcher where words may have been lost
  const heard=VS.finals.join(' '+VOICE.BREAK+' ')+' '+VS.interim, raw=heard.replace(new RegExp(VOICE.BREAK,'g'),' ').trim();
  // in «سجّل واسمع» the reader's own marks stand in for the matching
  const r=VS.forced?{st:VS.forced.slice(),p:VS.forced.length}:VOICE.align(heard.split(/\s+/).filter(Boolean),vExp(),VS.hints,VS.start); lastRes=r;
  ws.forEach((w,i)=>{w.classList.toggle('said',r.st[i]>0);w.classList.toggle('pre',r.st[i]===4);w.classList.toggle('miss',r.st[i]===2);w.classList.toggle('hinted',r.st[i]===3);w.classList.toggle('cursor',VS.on&&i===r.p);w.classList.toggle('hk',!VS.on&&!!VS.hk&&VS.hk.has(i))});
  const said=r.st.filter(x=>x>0).length, bad=r.st.filter(x=>x===2).length;
  $('vCount').textContent=`${ar(r.st.filter(x=>x>0&&x<4).length)} / ${ar(ws.length-VS.start)} كلمة`+(bad?` · فاتك ${ar(bad)}`:'');
  $('vHeard').textContent=VS.self?'':raw?('سمعت: '+raw.split(/\s+/).slice(-5).join(' ')):(VS.on?'بسمعك… ابدأ القراءة':'');
  const cur=ws[r.p]; if(VS.on&&cur&&cur.getBoundingClientRect().bottom>innerHeight-170)cur.scrollIntoView({block:'center',behavior:'smooth'});
  stall(r.p,ws.length);
  if(VS.on&&r.p>=ws.length)vStop(false);
}
const vMsg=s=>$('vMsg').textContent=s||'';
function vReset(){VOICE.reset(VS);micLabel();VS.hk=null;VS.finals=[];VS.prev=[];VS.interim='';VS.hints.clear();vMsg('');lastRes={st:[],p:0};vUpdate()}
function updateVoicebar(){
  const on=(active==='today'&&mode.today==='voice'&&voiceHost)||(active==='all'&&mode.all==='voice');
  $('voicebar').hidden=!on||!$('setup').hidden||!$('welcome').hidden||!$('oldMem').hidden; if(on){vReset()}
}
function vStart(){
  if(!SR){vMsg(IOS?'افتح الرابط بسفاري: كروم على الآيفون ما بيدعم التعرّف على الصوت.':'المتصفح هذا ما بيدعم التعرّف على الصوت. جرّب Chrome أو Safari.');return}
  if(lastRes.p>=vWords().length)vReset();
  VS.prev=[...VS.finals];
  if(!vRecStart()){vMsg('ما قدرت أشغّل المايك.');return}
  VS.on=true; $('vMic').textContent='⏹ وقّف';$('vMic').classList.add('live');vMsg('');vUpdate();
}
// one recognizer per session; Safari ends sessions often, so each end starts a fresh one
function vRecStart(){
  const r=new SR(); VS.rec=r; try{VS.lang=localStorage.getItem('ui_asrLang')||VS.lang}catch(_){} r.lang=VS.lang; r.continuous=true; r.interimResults=true; r.maxAlternatives=3;
  let txt='';
  r.onresult=e=>{if(VS.rec!==r)return;
    // rebuild the whole session from e.results: iOS repeats or grows earlier results instead of using resultIndex.
    // When the recognizer offers alternatives, keep the one that carries the recitation furthest
    const exp=vExp(), base=VS.prev.join(' ').split(/\s+/).filter(Boolean), parts=[];let fin='',it='';
    for(let i=0;i<e.results.length;i++){const x=e.results[i],alts=[];for(let k=0;k<x.length;k++){const a=x[k].transcript.trim();if(a)alts.push(a)}if(!alts.length)continue;
      const t=alts.length>1?VOICE.best(base.concat(parts.map(p=>p.t).join(' ').split(/\s+/).filter(Boolean)),alts,exp,VS.hints,VS.start):alts[0];
      const last=parts[parts.length-1];
      if(last&&(t.startsWith(last.t)||last.t.startsWith(t)))parts[parts.length-1]={t:t.length>=last.t.length?t:last.t,f:x.isFinal||last.f};
      else parts.push({t,f:x.isFinal})}
    parts.forEach(p=>{if(p.f)fin+=p.t+' ';else it+=p.t+' '});
    txt=(fin+it).trim(); VS.finals=[...VS.prev,fin.trim()].filter(Boolean); VS.interim=it; vUpdate()};
  // the mic button pulses while the recognizer hears speech
  r.onspeechstart=()=>$('vMic').classList.add('hear'); r.onspeechend=()=>$('vMic').classList.remove('hear');
  r.onerror=e=>{if(VS.rec!==r)return;
    if(e.error==='language-not-supported'){const i=VOICE.LANGS.indexOf(VS.lang);if(i<VOICE.LANGS.length-1){VS.lang=VOICE.LANGS[i+1];try{localStorage.setItem('ui_asrLang',VS.lang)}catch(_){}}return}
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){
      vMsg(IOS?(STANDALONE?'التعرّف على الصوت ما بيشتغل من أيقونة الشاشة الرئيسية بهالإصدار. افتح الرابط بسفاري.':'اسمح لسفاري بالمايك، وتأكد إن «الإملاء» شغّال: الإعدادات ← عام ← لوحة المفاتيح ← تفعيل الإملاء.'):'لازم تسمح للمتصفح يستخدم المايك.');
      vStop(true)}
    else if(e.error==='network'){vMsg('التعرّف على الصوت بده نت.')}};
  r.onend=()=>{if(VS.rec!==r)return;
    if(txt)VS.prev.push(txt); VS.finals=[...VS.prev]; VS.interim='';
    if(VS.on)setTimeout(()=>{if(VS.on&&VS.rec===r&&!vRecStart()){vMsg('وقف المايك، اضغط ابدأ مرة ثانية.');vStop(false)}},60)};
  try{r.start();return true}catch(e){return false}
}
function vStop(silent){
  if(silent&&VS.self){VOICE.reset(VS);micLabel()}
  if(!VS.on)return;
  VS.on=false; try{VS.rec&&VS.rec.stop()}catch(_){}
  if(VS.interim){VS.finals.push(VS.interim);VS.interim=''}
  $('vMic').classList.remove('live');micLabel();
  const ws=vWords(); vUpdate(); const r=lastRes; if(silent)return;
  const said=r.st.filter(x=>x===1).length; if(!said)return;
  const badW=[]; r.st.forEach((s,i)=>{if((s===2||s===3)&&ws[i]){const u=ws[i].closest('.unit');badW.push(u.dataset.id+':'+[...u.querySelectorAll('.w')].indexOf(ws[i]))}});

  vMsg(badW.length?`فاتك ${badW.length===1?'كلمة وحدة':badW.length===2?'كلمتين':ar(badW.length)+(badW.length<=10?' كلمات':' كلمة')}، طلعت بلون مختلف. سمّع مرة ثانية من «من جديد».`:r.p>=ws.length?'ما شاء الله، سمّعته كامل بدون غلط 🤍':`وقفت عند الكلمة ${ar(r.p+1)} من ${ar(ws.length)}، بدون أغلاط لحد هون.`);
  const sn=VOICE.heardNote(r,vExp()); if(sn)vMsg($('vMsg').textContent+' · '+sn);
  const hn=VOICE.harakNote(VS,vExp()); if(hn){vMsg($('vMsg').textContent+' · '+hn);vUpdate()}
}
// «سجّل واسمع» records first and lets the reader mark their own slips; the default listens live
const SELF=VOICE.selfRec({VS,msg:vMsg,update:vUpdate,stop:vStop,btn:$('vMic'),words:vWords});
function micLabel(){const m=$('vMic');if(m&&!m.classList.contains('live'))m.textContent=VOICE.engine()==='self'?'🎤 سجّل':'🎤 ابدأ'}
VOICE.modeSwitch($('vMic'),()=>{if(VS.on)vStop(true);vReset()});
$('vMic').addEventListener('click',()=>{VS.on?vStop(false):VOICE.engine()==='self'||VS.self?SELF.click():vStart()});
$('vReset').addEventListener('click',()=>{if(VS.on)vStop(true);vReset()});
$('vHint').addEventListener('click',()=>{const ws=vWords();if(lastRes.p<ws.length){VS.hints.add(lastRes.p);vUpdate()}});

/* ---------- screens, tabs, settings, backup ---------- */
// the old-memorisation screen and its button are the same on every prose page, so they are built here
$('setup').insertAdjacentHTML('afterend',`<section id="oldMem" class="card" hidden>
    <div class="eyebrow">محفوظك القديم</div>
    <div class="range">شو حافظ من قبل؟</div>
    <p class="note" style="margin:0">علّم الأبواب اللي حافظها: «حافظه كامل» بينضاف للمراجعة على طول، موزّع على الأيام الجاية بحيث ما يجيك كله مرة وحدة. و«لحد…» إذا حافظ جزء من الباب، وبتكمل حفظه من وين وقفت.</p>
    <div id="oldList" class="plist"></div>
    <div class="plan">
      <label><span class="eyebrow">كيف حفظك فيه؟</span><select id="oldStr"><option value="strong">قوي</option><option value="mid" selected>متوسط</option><option value="weak">ضعيف</option></select></label>
      <label><span class="eyebrow">مراجعات الأبواب باليوم (أقصى حد)</span><input id="oldCap" type="text" inputmode="numeric" value="2"></label>
    </div>
    <p class="note" style="margin:0">القوي بتتباعد مراجعته أسرع، والضعيف بيرجعلك أقرب. وبعد كل مراجعة بيتحدد موعد اللي بعدها حسب تقييمك. وأول مراجعة إلك بتكون اختبار: إذا قيّمت «نسيت» بيرجع قريب، وفي زر يرجّع الباب للحفظ من جديد.</p>
    <p class="note" id="oldMsg" style="margin:0;color:var(--bad)"></p>
    <button class="btn primary" id="oldApply">أضفه للمراجعة</button>
    <button class="btn" id="oldSkip">رجوع</button>
  </section>`);
$('setupBtn').insertAdjacentHTML('afterend','<button class="btn" id="oldBtn">📚 محفوظي القديم</button>');
$('oldBtn').addEventListener('click',()=>openOld(false));
if($('aboutText')&&BOOK.note){$('aboutText').textContent='عن النص: '+BOOK.note;$('aboutText').hidden=false}
document.querySelector('#welcome ol').insertAdjacentHTML('beforeend','<li><b>محفوظك القديم:</b> إذا حافظ أبواب من قبل، من زر «📚 محفوظي القديم» تحت بتعلّمها، وبتنضاف لمراجعة الأبواب على طول.</li>');
$('oldApply').addEventListener('click',applyOld);
$('oldSkip').addEventListener('click',()=>showScreen('main'));
if(QA){
  document.querySelector('.tabs button[data-v="log"]').insertAdjacentHTML('beforebegin','<button role="tab" aria-selected="false" data-v="map">الخريطة</button>');
  $('v-all').insertAdjacentHTML('afterend','<section id="v-map" class="card" hidden><div class="eyebrow">خريطة الكتاب · أبوابه ومطالبه ونقاطه، اضغط أي نقطة لتشوف سؤالها وجوابها</div><div id="mapBox" class="tree"></div></section>');
  document.querySelector('#welcome ol').insertAdjacentHTML('beforeend','<li><b>الخريطة:</b> تبويب «الخريطة» بيعرض الكتاب كله شجرة: الأبواب ← المباحث ← المطالب ← النقاط، ووين وصلت بكل وحدة.</li>');
}
const VIEWS=[...document.querySelectorAll('.tabs button')].map(b=>b.dataset.v);
let active='today';
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
  active=b.dataset.v; VIEWS.forEach(v=>$('v-'+v).hidden=v!==active); if(active==='map')renderMap();
  window.UI.reveal.stop(); if(active!=='log'&&mode[active]==='reveal')window.UI.reveal.start(active==='all'?$('allList'):$('cardBox').querySelector('.unit,.block'),'الفقرة كاملة');
  if(VS.on)vStop(true); voiceHost=active==='all'?$('allList'):$('cardBox').querySelector('.unit'); updateVoicebar();
}));
function showScreen(sc,canCancel){
  const main=sc==='main'; if(!main)window.UI.reveal.stop();
  $('setup').hidden=sc!=='setup'; $('welcome').hidden=sc!=='welcome'; $('oldMem').hidden=sc!=='old';
  ['mainTabs','foot'].forEach(id=>$(id).hidden=!main); if(MULTI){$('chapBar').hidden=!main;if(!main)$('chapCard').hidden=true}
  VIEWS.forEach(v=>$('v-'+v).hidden=!main||v!==active);
  $('backup').hidden=true; $('cancelSetup').hidden=!canCancel;
  if(VS.on)vStop(true); updateVoicebar(); if(!main)scrollTo(0,0);
}
// the track picker, on the settings screen of books that have tracks
if(TRACKS){
  document.querySelector('#setup .plan').insertAdjacentHTML('afterend','<label class="plan1"><span class="eyebrow">شو بدك تحفظ؟</span><select id="trackIn"></select></label><p class="note" id="trackNote" style="margin:0"></p>');
  const paint=()=>{const t=$('trackIn').value,i=trackInfo(t),per=Math.max(1,Math.min(10,numIn($('perIn').value)||1)),d=Math.ceil(i.left/per);
    $('trackNote').textContent=(TDEF.find(x=>x.k===t)||{}).note+' '+ar(i.n)+' وحدة'+(i.left<i.n?'، باقيلك '+ar(i.left):'')+'. بـ'+ar(per)+' باليوم بتختم بعد '+span(d)+'.'};
  $('trackIn').append(...TRACKS.map(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;return o}));
  $('trackIn').addEventListener('change',paint); $('perIn').addEventListener('input',paint);
  window.paintTrack=()=>{$('trackIn').value=track();paint()};
}
$('setupBtn').addEventListener('click',()=>{$('perIn').value=S.per;$('goalIn').value=S.goal;fillChapPick();window.paintTrack&&paintTrack();showScreen('setup',true)});
$('cancelSetup').addEventListener('click',()=>showScreen('main'));
$('saveSetup').addEventListener('click',()=>{
  if(MULTI&&$('chapIn').value&&$('chapIn').value!==CUR)setCur($('chapIn').value);
  if(TRACKS&&$('trackIn').value!==track()){S.track=$('trackIn').value;S.pick=[];setCur(CUR)}
  S.per=Math.max(1,Math.min(10,numIn($('perIn').value)||1)); S.goal=Math.max(1,Math.min(100,numIn($('goalIn').value)||10));
  // the first time through, ask about old memorisation before the first ward
  const first=!load(); save(); renderAll(); if(first)openOld(true); else showScreen('main');
});
$('helpBtn').addEventListener('click',()=>{$('welcomeGo').textContent='رجوع';showScreen('welcome')});
$('welcomeGo').addEventListener('click',()=>{if(load())showScreen('main');else{$('perIn').value=S.per;$('goalIn').value=S.goal;fillChapPick();window.paintTrack&&paintTrack();showScreen('setup')}});
const toCode=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const fromCode=c=>JSON.parse(decodeURIComponent(escape(atob(c.replace(/\s+/g,'')))));
$('exportBtn').addEventListener('click',()=>{$('exportOut').value=toCode({app:'mutoon',book:BOOK.key,v:2,S});$('backup').hidden=false;$('backup').scrollIntoView({block:'center',behavior:'smooth'})});
$('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('exportOut').value)}catch(e){$('exportOut').select();document.execCommand('copy')}$('copyBtn').textContent='تم النسخ ✓';setTimeout(()=>$('copyBtn').textContent='انسخ الكود',2000)});
$('closeBackup').addEventListener('click',()=>$('backup').hidden=true);
$('importBtn').addEventListener('click',()=>{
  try{const o=fromCode($('importIn').value); if(o.app!=='mutoon'||o.book!==BOOK.key||!o.S||!o.S.cards)throw 0;
    S={...S,...migrate(o.S)}; setCur(S.cur); save(); renderAll(); $('importIn').value=''; showScreen('main')}
  catch(e){$('importBtn').textContent='الكود مش صحيح، أو لكتاب ثاني';setTimeout(()=>$('importBtn').textContent='استرجع التقدم',3000)}
});

const saved=load();
if(saved){S={...S,...migrate(saved)};setCur(S.cur);CH.forEach(c=>ensureBlock(c.id));renderAll();showScreen('main')}
else{setCur(CH[0].id);renderAll();$('welcomeGo').textContent='يلّا نبلّش';showScreen('welcome')}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
/* ---------- arriving from search: #u=<unit id> shows that passage in its chapter ---------- */
function jumpFromHash(){
  const m=location.hash.match(/^#u=([^&]+)/); if(!m)return;
  history.replaceState(null,'',location.pathname+location.search);
  const id=decodeURIComponent(m[1]), ch=CH.find(c=>c.units.some(u=>u.id===id)); if(!ch||!$('setup').hidden||!$('welcome').hidden)return;
  if(ch.id!==CUR){
    // another chapter: open the chapter list at it, so the reader decides whether to switch
    $('chapCard').hidden=false; renderChapters();
    const row=[...$('chapList').querySelectorAll('.prow')].find(r=>r.querySelector('b').textContent===ch.title);
    if(row){const d=row.closest('details');if(d)d.open=true;row.scrollIntoView({block:'center'});row.classList.add('ui-flash');setTimeout(()=>row.classList.remove('ui-flash'),2600)}
    window.UI.toast('هالفقرة بـ«'+ch.title+'». اضغط «احفظه هلأ» لتنتقل له');return}
  document.querySelector('.tabs button[data-v="all"]').click();
  const el=$('allList').querySelector('.unit[data-id="'+CSS.escape(id)+'"]'); if(!el)return;
  el.scrollIntoView({block:'center'}); el.classList.add('ui-flash'); setTimeout(()=>el.classList.remove('ui-flash'),2600);
}
jumpFromHash(); addEventListener('hashchange',jumpFromHash);
