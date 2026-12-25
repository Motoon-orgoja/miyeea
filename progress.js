/* ---------- the reader's progress in every text ----------
   Shared by the home page and the library: needs data/index.js. Reads each page's saved state and works out what is memorised
   and what that page asks for today (the same rules the engines apply). Nothing here writes. */
const $=id=>document.getElementById(id);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const today=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dayName=d=>{try{return new Intl.DateTimeFormat(window.LANG==='en'?'en-GB':'ar-JO',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return d}};
const get=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const T=today();

// verse books: the current poem's ward, old-memorisation reviews due in any poem, and the weekly recitation day
function poemBook(b){
  const multi=b.poems.length>1, cur=multi?(get(b.prefix+'cur')||b.poems[0].id):b.poems[0].id;
  const all=b.poems.map(p=>({p,s:get(multi?b.lsk+':'+p.id:b.lsk)})).filter(x=>x.s);
  const r={b,started:all.length>0,tasks:[],days:new Set(),done:0,total:0,unit:'بيت'};
  const vn=p=>p.n??p.verses.length;
  b.poems.forEach(p=>r.total+=vn(p));
  all.forEach(({p,s})=>{
    // memorised = the verses up to s.mem plus any old-memorisation ranges
    const known=new Set(); for(let i=1;i<=Math.min(s.mem||0,vn(p));i++)known.add(i);
    (s.oldB||[]).forEach(c=>{for(let i=c.a;i<=c.b;i++)known.add(i)}); r.done+=known.size;
    (s.log||[]).forEach(x=>r.days.add(x.d)); (s.tasmee||[]).forEach(x=>r.days.add(x.d)); Object.keys(s.olog||{}).forEach(d=>r.days.add(d));
  });
  const c=all.find(x=>x.p.id===cur);
  if(c){const {p,s}=c, N=vn(p), per=s.per||2, win=Math.max(per,s.win||10), goal=s.goal||20;
    let end=s.end; if(s.day!==T&&s.done&&end<N)end=Math.min(N,end+per);
    const grow=s.grow&&s.grow.d===T&&s.day===T?s.grow.n:0, from=Math.max(s.old===false?s.start:1,end-win-grow+1), done=s.day===T&&s.done, reps=s.day===T?s.reps:0;
    r.tasks.push({k:'new',t:`ورد اليوم: الأبيات ${ar(from)}–${ar(end)}`+(multi?` من «${p.title}»`:''),sub:done?'تمّ ✓':`${ar(reps)} من ${ar(goal)} تكرار`,done,min:(end-from+1)*Math.max(0,goal-reps)*.1});
    const wd=s.wday??5;
    if(wd===new Date().getDay()&&s.mem>0){const ok=(s.tasmee||[]).some(x=>x.d===T);r.tasks.push({k:'test',t:'التسميع الأسبوعي',sub:ok?'سجّلته ✓':'اليوم موعده',done:ok,min:Math.min(30,s.mem*.15)})}
  }
  const due=all.reduce((n,{s})=>n+(s.oldB||[]).filter(x=>x.due<=T).length,0);
  if(due)r.tasks.push({k:'old',t:'مراجعة المحفوظ القديم',sub:due===1?'مقطع واحد':`${ar(due)} مقاطع`,done:false,min:all.reduce((n,{s})=>n+(s.oldB||[]).filter(x=>x.due<=T).reduce((m,x)=>m+(x.b-x.a+1)*.15,0),0)});
  else if(all.some(({s})=>s.olog&&s.olog[T]))r.tasks.push({k:'old',t:'مراجعة المحفوظ القديم',sub:'خلصتها ✓',done:true});
  return r;
}

// prose books: chapter reviews due, today's new units in the current chapter, and the daily linking recitation
// the units memorised in the chosen track (see prose-engine.js: full / matn / first)
function trackUnits(b,s,c){const t=b.tracks&&(s&&s.track||b.track)||'full';if(t==='full')return c.units;const td=Array.isArray(b.tracks)&&b.tracks.find(x=>x.k===t);if(td&&td.kinds)return c.units.filter(u=>td.kinds.includes(u.kind));const h=c.units.filter(u=>u.kind==='hadith');return t==='first'?h.filter(u=>parseInt(u.id,10)===parseInt(h[0].id,10)):h}
function proseBook(b){
  const s=get(b.lsk), W=b.unitWord||'حديث', r={b,started:!!s,tasks:[],days:new Set(),done:0,total:0,unit:W,chapters:b.chapters.length,finished:0};
  b.chapters.forEach(c=>r.total+=trackUnits(b,s,c).length);
  if(!s)return r;
  const cards=s.cards||{}, blocks=s.block?{[b.chapters[0].id]:s.block}:(s.blocks||{});
  const link=typeof s.link==='string'?{[b.chapters[0].id]:s.link}:(s.link||{}), ahead=typeof s.blockAhead==='string'?{[b.chapters[0].id]:s.blockAhead}:(s.blockAhead||{});
  b.chapters.forEach(c=>{const us=trackUnits(b,s,c),n=us.filter(u=>cards[u.id]).length; r.done+=n; if(us.length&&n===us.length)r.finished++});
  Object.entries(s.log||{}).forEach(([d,x])=>{if(x.n||x.r)r.days.add(d)});
  const cur=b.chapters.find(c=>c.id===s.cur)||b.chapters[0];
  const due=b.chapters.filter(c=>blocks[c.id]&&(blocks[c.id].due<=T||ahead[c.id]===T));
  if(due.length)r.tasks.push({k:'old',t:due.length===1?`مراجعة «${due[0].title}» كامل`:`مراجعة ${ar(due.length)} أبواب`,sub:due.length>1?due.slice(0,3).map(c=>c.title).join('، ')+(due.length>3?'…':''):'',done:false,min:due.reduce((n,c)=>n+trackUnits(b,s,c).length,0)});
  const cu=trackUnits(b,s,cur), learned=cu.filter(u=>cards[u.id]).length, left=cu.length-learned;
  const used=s.newDay===T?s.newCount:0, extra=s.extra&&s.extra.d===T?s.extra.n:0, fresh=Math.min(left,Math.max(0,(s.per||1)+extra-used));
  if(fresh)r.tasks.push({k:'new',t:`جديد: ${ar(fresh)} ${fresh===1?W:W==='فقرة'?'فقرات':'أحاديث'}`,sub:b.chapters.length>1?'من «'+cur.title+'»':'',done:false,min:fresh*5});
  else if(used&&left>=0)r.tasks.push({k:'new',t:'الجديد',sub:'حفظته ✓',done:true});
  if(left&&learned>=2){const ok=link[cur.id]===T;r.tasks.push({k:'recent',t:'الربط',sub:ok?'سمّعته ✓':`سمّع ${ar(learned)} ${W==='فقرة'?'فقرة':'وحدة'} متصلة`,done:ok,min:learned*.75})}
  return r;
}

const R=BOOKS.map(b=>b.poems?poemBook(b):proseBook(b));

// what my friends in a circle see of today (circles.js): used by the home page and by circles.html
function circleStatus(){
  const st=k=>window.UI?UI.status(k):'on', begun=R.filter(r=>r.started&&!['dropped','later'].includes(st(r.b.key))), act=begun.filter(r=>st(r.b.key)==='on');
  const tf=get('mutoon_tafsir_v1'), plan=tf&&tf.set!==false, tfDone=!!(tf&&tf.day===T&&tf.done), days=new Set(); begun.forEach(r=>r.days.forEach(d=>days.add(d)));
  let s=0,d=days.has(T)?T:addDays(T,-1); while(days.has(d)){s++;d=addDays(d,-1)}
  let d30=0; for(let i=0;i<30;i++)if(days.has(addDays(T,-i)))d30++;
  const tasks=act.flatMap(r=>r.tasks), open=tasks.filter(x=>!x.done).length+(plan&&!tfDone?1:0);
  return {bks:Object.fromEntries(begun.slice(0,40).map(r=>[r.b.key,[r.done,r.total,r.tasks.filter(x=>!x.done).length]])),s,d30,td:days.has(T),tf:tfDone,open:act.length?open:-1,tt:tasks.length+(plan?1:0),
    v:R.filter(r=>r.b.poems).reduce((n,r)=>n+r.done,0),u:R.filter(r=>!r.b.poems).reduce((n,r)=>n+r.done,0),bk:act.slice(0,4).map(r=>[r.b.title,r.done,r.total])};
}
