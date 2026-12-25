/* ---------- «رحلتي»: today's challenge, the road of knowledge, badges, and the sky of texts ----------
   Needs data/index.js, progress.js and play.js. Everything but the practice points is worked out from what is memorised. */
(function(){
const COUNT=7, LINK=Object.fromEntries(UI.BOOKS.map(b=>[b.key,b]));
const btn=(cls,txt,fn)=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
const mine=R.filter(r=>r.started&&!['dropped','later'].includes(UI.status(r.b.key)));
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);

/* ---------- the pool of questions: memorised places, from a few texts at a time ---------- */
const files={};
// a data file sets window.BOOK; loaded one after another so that each is caught
let chain=Promise.resolve();
function load(key){return files[key]=files[key]||(chain=chain.catch(()=>{}).then(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='data/'+key+'.js';s.onload=()=>{const b=window.BOOK;ok(b)};s.onerror=()=>{delete files[key];s.remove();no(new Error(key))};document.head.append(s)})))}
// memorised places of one text: a verse, or a phrase of a memorised passage (Quran inside a text is never cut up or given wrong choices)
function places(b,guest){
  const out=[];
  if(b.poems)b.poems.forEach(p=>{
    const s=get(b.poems.length>1?b.lsk+':'+p.id:b.lsk); if(!s&&!guest)return; const V=p.verses, known=new Set();
    for(let i=1;i<=Math.min(V.length,guest?20:s.mem||0);i++)known.add(i); if(s)(s.oldB||[]).forEach(c=>{for(let i=c.a;i<=c.b;i++)known.add(i)});
    known.forEach(i=>{const near=[];for(let j=Math.max(1,i-15);j<=Math.min(V.length,i+15);j++)if(j!==i)near.push({a:V[j-1][0],b:V[j-1][1]});
      out.push({k:b.key,p:p.id,i,a:V[i-1][0],b:V[i-1][1],next:known.has(i+1)?V[i][0]:'',title:LINK[b.key].t,near})})});
  else{const s=get(b.lsk)||{}, cards=s.cards||{};
    b.chapters.forEach(c=>{const ph=u=>u.segs.filter(([k])=>k==='matn').flatMap(x=>/﴿/.test(x[1])?[]:PLAY.phrases(x[1])).filter(x=>x.b);
      let all=null; c.units.forEach(u=>{if(!cards[u.id])return; all=all||c.units.slice(0,40).flatMap(ph); const mineP=ph(u);
        mineP.forEach((x,i)=>out.push({k:b.key,p:u.id,i,a:x.a,b:x.b,title:LINK[b.key].t,near:all.filter(y=>y.a!==x.a)}))})})}
  return out;
}
async function pool(keys){
  const guest=!mine.some(r=>r.done>0);
  // the very large collections are left out unless nothing else is memorised: their files are several megabytes
  const all=mine.filter(r=>r.done>0), light=all.filter(r=>r.total<2000||r.b.poems), use=keys||(guest?['miyeea']:PLAY.mix(light.length?light:all).slice(0,4).map(r=>r.b.key));
  const got=await Promise.all(use.map(k=>load(k).then(b=>places(b,guest)).catch(()=>[])));
  // an equal share from each text, so that a long one does not take every question
  return got.map(x=>PLAY.mix(x).slice(0,60)).flat();
}
const busy=async(b,fn)=>{b.disabled=true;try{await fn()}finally{b.disabled=false}};
const TYPES=['half','half','word','word','next','book'];
const few='احفظ كم بيت كمان وبتصير الأسئلة أكثر.';
async function daily(){const items=await pool(); if(!items.length){UI.toast(few);return}
  PLAY.ask({title:'تحدّي اليوم',items,types:TYPES,count:COUNT,onEnd:(ok,n)=>{let first=false;
    PLAY.edit(s=>{if(s.day===T)return;first=true;s.day=T;s.score=ok;s.ch++;if(ok===COUNT)s.perfect++;s.pts[T]=(s.pts[T]||0)+ok*2});
    return ok===n?'ما شاء الله، كلها صح 🤍':first?'اللي غلطت فيه محفوظ بـ«أخطائي»، راجعه متى ما بدك.':'هاي إعادة، والنتيجة الأولى هي المحسوبة.'}})}
async function sprint(){const items=await pool(); if(!items.length){UI.toast(few);return}
  PLAY.ask({title:'سباق الدقيقة',items,types:['half','word'],secs:60,onEnd:ok=>{const best=PLAY.read().best;if(ok>best)PLAY.edit(s=>{s.best=ok});return ok>best?'رقم جديد إلك!':'أحسن نتيجة إلك: '+ar(best)}})}
async function mistakes(){const m=PLAY.read().miss, keys=[...new Set(m.map(x=>x.k))].filter(k=>LINK[k]);
  const guest=!mine.some(r=>r.done>0), all=(await Promise.all(keys.map(k=>load(k).then(b=>places(b,guest)).catch(()=>null))));
  const flat=all.filter(Boolean).flat(), items=flat.filter(x=>m.some(y=>y.k===x.k&&y.p===x.p&&y.i===x.i));
  if(!items.length){ // no longer among what is memorised
    if(all.every(Boolean))PLAY.edit(s=>{s.miss=[]});draw();UI.toast('ما في أخطاء تراجعها');return}
  PLAY.ask({title:'أخطائي',items,types:['half','word'],count:Math.min(10,items.length),fix:true,onEnd:(ok,n)=>ok===n?'صلّحتها كلها 🤍':'اللي ضل غلط بيرجعلك المرة الجاي.'})}

/* ---------- the road: cities the scholars of these texts lived in or travelled to ---------- */
const DOME='<path d="M8 30V20a12 12 0 0 1 24 0v10zM20 8V4"/>', GATE='<path d="M7 32V12h26v20M14 32V22a6 6 0 0 1 12 0v10M7 12l4-4 4 4 5-4 5 4 4-4 4 4"/>', TOWER='<path d="M12 32V32H4V22h8M16 32V10l4-6 4 6v22zM16 16h8M28 32h8V22h-8"/>', PALM='<path d="M20 32c0-8 0-12 1-17M21 15c-3-5-9-5-12-1 5-1 8 0 12 1zM21 15c3-5 9-5 12-1-5-1-8 0-12 1zM21 15c-1-5 1-8 5-10-1 4-2 7-5 10zM21 15c-1-5-4-7-8-8 2 4 4 6 8 8zM8 32h24"/>';
const CITIES=[
  [0,'مكة المكرمة','منها بدأ الوحي، ومنها تبدأ الرحلة','<path d="M8 11l12-4 12 4v19l-12 4-12-4zM8 17l12 4 12-4M20 21v13"/>'],
  [50,'المدينة المنورة','دار الهجرة، ومدينة الإمام مالك',DOME],
  [150,'البصرة','مدينة الخليل وسيبويه، ومنها خرج علم النحو',PALM],
  [300,'الكوفة','مدينة الإمام أبي حنيفة',GATE],
  [500,'بغداد','مدينة القدوري صاحب المختصر',DOME],
  [800,'نيسابور','مدينة الإمام مسلم صاحب الصحيح',GATE],
  [1200,'بخارى','مدينة الإمام البخاري',TOWER],
  [1800,'دمشق','فيها درس الإمام النووي، وفيها وُلد ابن الجزري',DOME],
  [2600,'القدس','المسجد الأقصى وحلقات العلم فيه','<path d="M6 32V22h28v10zM11 22a9 9 0 0 1 18 0M20 13V8M15 32v-5M20 32v-5M25 32v-5"/>'],
  [3600,'القاهرة','مدينة ابن حجر والسيوطي',TOWER],
  [5000,'القيروان','مدينة ابن أبي زيد صاحب الرسالة',TOWER],
  [7000,'فاس','مدينة ابن آجروم صاحب الآجرومية',GATE],
  [9500,'قرطبة','جامعها الكبير وعلماء الأندلس','<path d="M6 32V18a7 7 0 0 1 14 0v14M20 32V18a7 7 0 0 1 14 0v14M10 32V19a3 3 0 0 1 6 0v13M24 32V19a3 3 0 0 1 6 0v13"/>'],
  [12500,'شاطبة','بلد الإمام الشاطبي، وآخر الطريق',PALM]];
const days=new Set(); mine.forEach(r=>r.days.forEach(d=>days.add(d)));
const best=(()=>{let b=0,n=0,p='';[...days].sort().forEach(d=>{n=p&&addDays(p,1)===d?n+1:1;p=d;b=Math.max(b,n)});return b})();
const verses=R.filter(r=>r.b.poems).reduce((n,r)=>n+r.done,0), units=R.filter(r=>!r.b.poems).reduce((n,r)=>n+r.done,0);
const finished=R.filter(r=>r.total&&r.done>=r.total), fields=new Set(R.filter(r=>r.done>0).map(r=>(LINK[r.b.key]||{}).c));
let whole=false;
function road(P){
  const pts=verses*2+units*5+days.size*5+sum(P.pts), at=CITIES.reduce((k,c,i)=>pts>=c[0]?i:k,0), nx=CITIES[at+1], box=$('jRoad');
  const h=el('div','jh');h.append(el('h2','','طريق العلم'),el('span','',ar(pts)+' نقطة'));
  const list=el('ol','jroad'); CITIES.forEach(([need,name,why,art],i)=>{if(!whole&&(i<at||i>at+2))return;
    const li=el('li',i<at?'past':i===at?'here':''),ic=el('span','jcity');ic.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+art+'</svg>';
    const t=el('span','tt');t.append(el('b','',name),el('small','',i<=at?why:'بعد '+ar(need-pts)+' نقطة'));li.append(ic,t);if(i===at){li.setAttribute('aria-current','step');t.append(el('em','','إنت هون'))}list.append(li)});
  box.replaceChildren(h);
  if(nx){const b=el('div','bar'),i=el('i');i.style.width=Math.max(2,(pts-CITIES[at][0])/(nx[0]-CITIES[at][0])*100)+'%';b.append(i);box.append(b)}
  box.append(list,btn('btn',whole?'اختصر الطريق':'شوف الطريق كامل',()=>{whole=!whole;draw()}));
  const d=el('details','fold2');d.append(el('summary','','كيف بتنحسب النقاط؟'),el('p','note','البيت بنقطتين، والحديث أو الفقرة بخمس، وكل يوم حفظ أو مراجعة بخمس. التدريب على مقطع بعشر، وكل جواب صح بتحدّي اليوم بنقطتين.'));box.append(d);
}

/* ---------- badges ---------- */
let allB=false;
function badges(P){
  const L=[['pen','أول خطوة','أول بيت أو فقرة',verses+units,1],['books','مئة','مئة بيت وفقرة',verses+units,100],['spark','ألف','ألف بيت وفقرة',verses+units,1000],
    ['clock','أسبوع','٧ أيام ورا بعض',best,7],['today','شهر','٣٠ يوم ورا بعض',best,30],['check','أول ختمة','اختم متن كامل',finished.length,1],
    ['quran','ثلاث ختمات','اختم ٣ متون',finished.length,3],['shuffle','متفنّن','احفظ من ٥ فنون',fields.size,5],['steps','متدرّب','١٠ مقاطع بالتدريب',P.tr,10],
    ['target','متحدّي','١٠ تحدّيات يومية',P.ch,10],['repeat','علامة كاملة','تحدّي بلا غلط',P.perfect,1],['plan','سبّاق','١٥ جواب بدقيقة',P.best,15]];
  const g=el('div','jbadges'), n=L.filter(x=>x[3]>=x[4]).length;
  // earned ones first, then the nearest to being earned; six show until the rest are asked for
  L.map((x,i)=>[x,Math.min(1,x[3]/x[4]),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,allB?99:6).forEach(([[ic,t,why,v,need]])=>{const on=v>=need,d=el('div','jb'+(on?' on':''));d.append(UI.icon(ic),el('b','',t),el('small','',why));if(!on&&need>1){const b=el('span','bar'),i=el('i');i.style.width=v/need*100+'%';b.append(i);d.append(b)}g.append(d)});
  const h=el('div','jh');h.append(el('h2','','الأوسمة'),el('span','',ar(n)+' من '+ar(L.length)));$('jBadges').replaceChildren(h,g,btn('btn',allB?'اعرض أقل':'كل الأوسمة',()=>{allB=!allB;draw()}));
}

/* ---------- the sky: a star for every text; it glows with what is memorised of it ---------- */
function sky(){
  const NS='http://www.w3.org/2000/svg',W=680,H=300,s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 '+W+' '+H);s.setAttribute('class','jsky');s.setAttribute('role','img');s.setAttribute('aria-label','سماء المتون');
  let k=11;const rnd=()=>(k=(k*16807)%2147483647)/2147483647; const cols=16, rows=Math.ceil(R.length/cols), lit=[];
  // the well-known texts come first in the list, so the places are dealt out in a fixed shuffled order
  const spot=R.map((_,i)=>i); for(let i=spot.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[spot[i],spot[j]]=[spot[j],spot[i]]}
  R.forEach((r,n)=>{const i=spot[n]; const x=(i%cols+.2+rnd()*.6)*W/cols, y=(Math.floor(i/cols)+.2+rnd()*.6)*H/rows, f=r.total?Math.min(1,r.done/r.total):0;
    if(f>0){lit.push([x,y,r,f]);return} const c=document.createElementNS(NS,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',1.6);c.setAttribute('class','dim');s.append(c)});
  lit.forEach(([x,y,r,f])=>{const a=document.createElementNS(NS,'a');a.setAttribute('href',LINK[r.b.key].url);a.setAttribute('aria-label',r.b.title);const z=7+f*9;
    const hit=document.createElementNS(NS,'circle');hit.setAttribute('cx',x);hit.setAttribute('cy',y);hit.setAttribute('r',24);hit.setAttribute('fill','transparent');
    const p=document.createElementNS(NS,'path');p.setAttribute('d',`M${x} ${y-z}L${x+z*.26} ${y-z*.26}L${x+z} ${y}L${x+z*.26} ${y+z*.26}L${x} ${y+z}L${x-z*.26} ${y+z*.26}L${x-z} ${y}L${x-z*.26} ${y-z*.26}z`);p.setAttribute('class',f>=1?'full':'lit');p.setAttribute('opacity',f>=1?1:.55+f*.4);a.append(hit,p);s.append(a)});
  const h=el('div','jh');h.append(el('h2','','سماء المتون'),el('span','',ar(finished.length)+' من '+ar(R.length)));
  $('jSky').replaceChildren(h,s,el('p','note',lit.length?'كل متن نجمة، وبتكبر كل ما حفظت منه.':'كل متن نجمة. احفظ أول بيت وبتضوي أول نجمة.'));
}

/* ---------- today's challenge ---------- */
function play(P){
  const dn=P.day===T, box=$('jPlay'), h=el('div','jh'), guest=!mine.some(r=>r.done>0); h.append(el('h2','','تحدّي اليوم'),el('span','',dn?ar(P.score)+' من '+ar(COUNT):''));
  const go=btn('btn'+(dn?'':' primary'),dn?'عيده مرة ثانية':'ابدأ التحدّي',()=>busy(go,daily)), row=el('div','jrow');
  const sp=btn('btn','⏱ سباق الدقيقة',()=>busy(sp,sprint)); row.append(sp);
  if(P.miss.length){const m=btn('btn','🔁 أخطائي ('+ar(P.miss.length)+')',()=>busy(m,mistakes));row.append(m)}
  box.replaceChildren(h,el('p','note',guest?'٧ أسئلة سريعة. لسا ما حفظت شي، فالأسئلة من أول الأرجوزة الميئية للتجربة.':dn?'خلصت تحدّي اليوم، وبكرة أسئلة جديدة.':'٧ أسئلة سريعة من محفوظك.'),go,row);
}
function draw(){const P=PLAY.read();play(P);road(P);badges(P)}
draw();sky();addEventListener('play',draw);
})();
