/* ---------- practice: the step trainer, the choice questions, and the share picture ----------
   Loaded on demand by ui.js (UI.play_) on text pages, and directly by journey.html. Nothing here changes a text's own progress:
   what is kept is one small record (mutoon_play_v1): practice points per day, today's challenge, the best sprint, and the
   questions answered wrongly. */
(function(){
const UI=window.UI; // the prose engine has a global of its own called UI
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
// text being memorised is never translated
const tx=(tag,cls,txt)=>{const e=el(tag,cls,txt);e.dataset.noi18n='';e.lang='ar';e.dir='rtl';return e};
const btn=(cls,txt,fn)=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Amman'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}};

/* ---------- the record ---------- */
const KEY='mutoon_play_v1';
const read=()=>{let s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}return {pts:{},tr:0,trDay:{},ch:0,perfect:0,best:0,miss:[],...s}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const edit=fn=>{const s=read();fn(s);write(s);return s};
const add=n=>edit(s=>{const d=today();s.pts[d]=(s.pts[d]||0)+n});
const same=(a,b)=>a.k===b.k&&a.p===b.p&&a.i===b.i;

/* ---------- lines: what the trainer works on, each in two halves ----------
   A verse is already two halves. A prose passage is cut at its punctuation into phrases of about four to ten words. */
// «صلى الله عليه وسلم», «رضي الله عنه» and the like are never cut: their words are held together by a no-break space
const GLUE=new RegExp(['صلى الله عليه وسلم','صلى الله عليه وآله وسلم','رضي الله (?:عنهما|عنها|عنهم|عنه)','عز وجل','تبارك وتعالى','رحمه الله'].map(p=>p.replace(/[ء-ي]/g,c=>(c==='ى'||c==='ي'?'[ىي]':c==='ا'||c==='آ'?'[اآٱ]':c)+'[ً-ْٰـ]*')).join('|'),'g');
function phrases(text){
  const out=[]; let cur=[];
  text.replace(/\s+/g,' ').replace(GLUE,m=>m.replace(/ /g,'\u00A0')).split(/ +/).filter(Boolean).forEach(w=>{cur.push(w);if((/[،؛.:!؟]$/.test(w)&&cur.length>=4)||cur.length>=10){out.push(cur);cur=[]}});
  if(cur.length){if(cur.length<3&&out.length)out[out.length-1].push(...cur);else out.push(cur)}
  return out.map(ws=>{const h=Math.ceil(ws.length/2);return {a:ws.slice(0,h).join(' '),b:ws.slice(h).join(' ')}});
}
// groups of about four; a last group of one joins the one before it
function groups(n){const out=[];for(let i=0;i<n;i+=4)out.push([i,Math.min(n,i+4)]);if(out.length>1&&out[out.length-1][1]-out[out.length-1][0]<2){out.pop();out[out.length-1][1]=n}return out}

/* ---------- the trainer: five steps on a few lines ----------
   o = {id, title, lines:[{a,b,n?}], at?: index of a line to begin with} */
const STEPS=['اقرأ','كمّل الكلمات','كمّل الباقي','سمّع','رتّب'];
function train(o){
  const G=groups(o.lines.length); let g=Math.max(0,G.findIndex(([a,b])=>(o.at||0)>=a&&(o.at||0)<b)), step=0, slips=0;
  const b=UI.sheet(o.title), box=el('div','pl'); b.append(box);
  const doneKey=i=>o.id+'|'+(o.lines[G[i][0]].n||G[i][0])+'-'+(o.lines[G[i][1]-1].n||G[i][1]);
  const isDone=i=>(read().trDay[today()]||[]).includes(doneKey(i));
  const name=i=>{const x=o.lines[G[i][0]].n,y=o.lines[G[i][1]-1].n;return x?ar(x)+(x===y?'':'–'+ar(y)):ar(i+1)};
  const L=()=>o.lines.slice(G[g][0],G[g][1]);
  const line=(x,cls)=>{const d=tx('div','pl-l'+(cls?' '+cls:''));d.append(el('span','',x.a),el('span','',x.b));return d};
  const next=()=>{step++;draw()};
  function slip(node){slips++;node.classList.remove('no');void node.offsetWidth;node.classList.add('no')}
  function draw(){
    box.replaceChildren(); const ls=L();
    if(G.length>1&&step===0){const r=el('div','pl-g');G.forEach((_,i)=>{const c=btn('chip'+(i===g?' on':''),name(i)+(isDone(i)?' ✓':''),()=>{g=i;step=0;slips=0;draw()});c.setAttribute('aria-pressed',String(i===g));r.append(c)});box.append(r)}
    // a passage of one phrase has nothing to order and no other halves to choose from
    if(ls.length<2&&(step===2||step===4)){next();return}
    if(step>=STEPS.length){finish();return}
    const bar=el('div','pl-steps');STEPS.forEach((_,i)=>bar.append(el('i',i<step?'ok':i===step?'on':'')));
    box.append(bar,el('div','pl-h',STEPS[step]));
    [read3,words,halves,recite,order][step](ls);
    b.scrollTop=0;
  }
  const say=t=>box.append(el('p','ui-hint',t));
  // 1. read it aloud three times
  function read3(ls){
    let n=0; say('اقرأها بصوتك ثلاث مرات بتمهّل.'); ls.forEach(x=>box.append(line(x)));
    const t=btn('btn primary','',()=>{n++;if(n>=3)next();else paint()}), paint=()=>t.textContent='خلصت قراءة · '+ar(n)+' من ٣'; paint(); box.append(t);
  }
  // 2. a few words are missing: tap them in their order
  function words(ls){
    say('اضغط الكلمات الناقصة بترتيبها.');
    const slots=[]; ls.forEach(x=>{const d=tx('div','pl-l'), W=[x.a,x.b].map(t=>t.split(' ').filter(Boolean)), total=W[0].length+W[1].length;
      const can=[]; W.forEach((ws,h)=>ws.forEach((w,k)=>{if(w.replace(/[^ء-ي]/g,'').length>2)can.push(h+'.'+k)}));
      const hide=new Set(mix(can).slice(0,Math.max(1,Math.min(3,Math.round(total/4)))));
      W.forEach((ws,h)=>{const sp=el('span');ws.forEach((w,k)=>{const s=el('i',hide.has(h+'.'+k)?'gap':'',w);if(hide.has(h+'.'+k))slots.push({s,w});sp.append(s,document.createTextNode(' '))});d.append(sp)});
      box.append(d)});
    const pool=tx('div','pl-pool'); let i=0; const mark=()=>slots.forEach((x,k)=>x.s.classList.toggle('now',k===i));
    mix(slots).forEach(({w})=>{const c=btn('chip',w,()=>{if(w===slots[i].w){slots[i].s.classList.add('in');i++;c.remove();mark();if(i>=slots.length)setTimeout(next,450)}else slip(c)});pool.append(c)});
    mark(); if(!slots.length){next();return} box.append(pool);
  }
  // 3. the first half shows; choose the one that completes it
  function halves(ls){
    say('شو تكملتها؟'); let i=0; const host=el('div','pl'); box.append(host);
    const show=()=>{host.replaceChildren(); if(i>=ls.length){next();return}
      const q=tx('div','pl-l');q.append(el('span','',ls[i].a),el('span','dots','…'));host.append(q);
      const opts=tx('div','pl-opts');mix([...new Set(ls.map(x=>x.b).filter(Boolean))]).forEach(t=>{const c=btn('pl-o',t,()=>{if(t===ls[i].b){c.classList.add('yes');opts.inert=true;setTimeout(()=>{i++;show()},450)}else slip(c)});opts.append(c)});
      if(!ls[i].b){i++;show();return} host.append(opts)};
    show();
  }
  // 4. from memory: only the first word shows; a tap uncovers a line, another marks a slip
  function recite(ls){
    say('سمّعها من حفظك. اضغط السطر لتتأكد، واضغطه مرة ثانية إذا غلطت فيه.');
    ls.forEach(x=>{const d=btn('pl-l pl-r','',()=>{if(!d.classList.contains('open'))d.classList.add('open');else{const on=d.classList.toggle('slip');slips+=on?1:-1}});
      d.dataset.noi18n='';d.lang='ar';d.dir='rtl';const [w,...rest]=x.a.split(' ');const s=el('span');s.append(el('i','',w+' '),el('i','cv_',rest.join(' ')));d.append(s,el('span','cv_',x.b));box.append(d)});
    box.append(btn('btn primary','خلصت تسميع',next));
  }
  // 5. put the lines back in order
  function order(ls){
    say('اضغطها بترتيبها الصحيح.'); let i=0; const done=el('div','pl'), pool=tx('div','pl-opts');
    mix(ls).forEach(x=>{const c=btn('pl-o',x.a+' …',()=>{if(x.a===ls[i].a){done.append(line(ls[i]));c.remove();i++;if(i>=ls.length)setTimeout(next,600)}else slip(c)});pool.append(c)});
    box.append(done,pool);
  }
  function finish(){
    const first=!isDone(g);
    if(first)edit(s=>{const d=today();s.trDay={[d]:[...(s.trDay[d]||[]),doneKey(g)]};s.tr++;s.pts[d]=(s.pts[d]||0)+10});
    box.append(el('div','ui-qscore','✓'),el('p','pl-end',slips?'خلصت الخطوات الخمس، والأخطاء: '+ar(slips):'خلصت الخطوات الخمس بلا ولا غلطة 🤍'));
    const n=G.findIndex((_,i)=>!isDone(i));
    if(n>=0)box.append(btn('btn primary','كمّل بالمقطع الجاي',()=>{g=n;step=0;slips=0;draw()}));
    box.append(btn('btn','عيد المقطع',()=>{step=0;slips=0;draw()}),btn('btn','ارجع لوردي',UI.closeSheet));
    dispatchEvent(new Event('play'));
  }
  draw();
}

/* ---------- questions with four choices ----------
   A pool item is a memorised place: {k,p,i, a,b, next?, title, near:[other items of the same text]}. */
const len=w=>w.replace(/[^ء-ي]/g,'').length;
const others=(list,right,n)=>{const out=[];for(const t of mix(list)){if(t&&t!==right&&!out.includes(t))out.push(t);if(out.length>=n)break}return out};
function question(it,types){
  for(const t of mix(types)){
    let ask,show,right,wrong;
    if(t==='half'&&it.b){ask='شو تكملتها؟';show=it.a+' …';right=it.b;wrong=others(it.near.map(x=>x.b),right,3)}
    else if(t==='next'&&it.next){ask='شو اللي بعدها؟';show=it.a+'\n'+it.b;right=it.next;wrong=others(it.near.map(x=>x.a),right,3).filter(x=>x!==it.a)}
    else if(t==='word'){const ws=(it.a+' \n '+it.b).split(' '), can=ws.map((w,k)=>k).filter(k=>len(ws[k])>2); if(!can.length)continue; const k=can[Math.floor(Math.random()*can.length)];
      const pun=w=>w.replace(/[،؛.:!؟«»()]/g,''); right=pun(ws[k]);ask='شو الكلمة الناقصة؟';show=ws.map((w,j)=>j===k?'ـــــــ':w).join(' ');
      const all=it.near.flatMap(x=>(x.a+' '+x.b).split(' ')).map(pun).filter(w=>len(w)>2);
      wrong=others(all.filter(w=>Math.abs(len(w)-len(right))<=1),right,3);if(wrong.length<3)wrong=others(all,right,3)}
    else if(t==='book'){ask='من أي متن؟';show=it.a+'\n'+it.b;right=it.title;const c=(UI.BOOKS.find(x=>x.key===it.k)||{}).c;wrong=others(UI.BOOKS.filter(x=>x.key!==it.k&&x.c===c).map(x=>x.t),right,3)}
    else continue;
    if(wrong.length>=2)return {it,ask,show,right,opts:mix([right,...wrong])};
  }
  return null;
}
/* o = {title, items, types, count?, secs?, onEnd(right,total)}; with secs it runs against the clock instead of a count */
function ask(o){
  const b=UI.sheet(o.title), box=el('div','pl'); b.append(box);
  let i=0,ok=0,total=0,q=null,end=0,timer=0; const list=mix(o.items), wrongs=[];
  if(o.secs){end=Date.now()+o.secs*1000;timer=setInterval(()=>{if(!box.isConnected){clearInterval(timer);return}const s=Math.ceil((end-Date.now())/1000),c=box.querySelector('.pl-t');if(s<=0){clearInterval(timer);stop()}else if(c)c.textContent=ar(s)},250)}
  const top=()=>{if(o.secs){const r=el('div','pl-top');r.append(el('b','pl-t',ar(Math.max(0,Math.ceil((end-Date.now())/1000)))),el('span','','صح: '+ar(ok)));return r}
    const bar=el('div','pl-steps');for(let k=0;k<o.count;k++)bar.append(el('i',k<i?(wrongs[k]?'bad':'ok'):k===i?'on':''));return bar};
  function show(){
    if(!o.secs&&i>=o.count){stop();return}
    for(let n=0;n<list.length&&!(q=question(list[(i+n)%list.length],o.types));n++);
    if(!q){stop();return}
    const opts=el('div','pl-opts'); opts.dataset.noi18n=''; box.replaceChildren(top(),el('div','pl-h',q.ask));
    const p=tx('div','pl-l pl-q');q.show.split('\n').forEach(t=>p.append(el('span','',t.trim())));box.append(p,opts);
    const cur=q;
    q.opts.forEach(t=>{const c=btn('pl-o',t,()=>{
      opts.inert=true; const good=t===cur.right; total++; wrongs[i]=!good; c.classList.add(good?'yes':'wrong');
      if(good)ok++; else [...opts.children].find(x=>x.textContent===cur.right).classList.add('yes');
      const ref={k:cur.it.k,p:cur.it.p,i:cur.it.i};
      edit(s=>{const m=s.miss.filter(x=>!same(x,ref));s.miss=good?(o.fix?m:s.miss):[...m,ref].slice(-60)});
      i++; if(good)setTimeout(()=>box.isConnected&&(!o.secs||Date.now()<end)&&show(),o.secs?250:650);
      else if(o.secs)setTimeout(()=>box.isConnected&&Date.now()<end&&show(),1100);
      else{const n=btn('btn primary',i>=o.count?'النتيجة':'كمّل',show);box.append(n);n.scrollIntoView({block:'nearest'})}
    });c.lang='ar';c.dir='rtl';opts.append(c)});
    b.scrollTop=0;
  }
  function stop(){
    if(!box.isConnected)return; const msg=o.onEnd?o.onEnd(ok,total):'';
    box.replaceChildren(el('div','ui-qscore',o.secs?ar(ok):ar(ok)+' من '+ar(total)));
    if(msg)box.append(el('p','pl-end',msg));
    box.append(btn('btn primary','مرة ثانية',()=>ask(o)),btn('btn','سكّر',UI.closeSheet)); dispatchEvent(new Event('play'));
  }
  show();
}

/* ---------- a verse or passage as a picture to share ----------
   items: [{a,b,label?}] with b empty for prose; by: the text (and author) printed under it. */
function share(o){
  let i=Math.min(o.at||0,o.items.length-1), tall=false, night=false, blob=null, run=0;
  const b=UI.sheet('صورة للمشاركة'), img=el('img','ui-cert pl-img'); img.alt='صورة للمشاركة';
  const seg=(opts,on)=>{const r=el('div','pl-g');opts.forEach(([t,f],k)=>{const c=btn('chip'+(k===0?' on':''),t,()=>{[...r.children].forEach(x=>x.classList.toggle('on',x===c));f();draw()});r.append(c)});return r};
  const go=btn('btn primary','📤 احفظها أو شاركها',send);
  if(o.items.length>1){const nav=el('div','pl-nav'),lb=el('b'),pv=btn('btn','السابق',()=>{i--;paint()}),nx=btn('btn','التالي',()=>{i++;paint()});
    const paint=()=>{lb.textContent=o.items[i].label||ar(i+1);pv.disabled=i<=0;nx.disabled=i>=o.items.length-1;draw()};nav.append(pv,lb,nx);b.append(nav);setTimeout(paint)}else setTimeout(draw);
  const opt=el('div','pl-optrow');opt.append(seg([['منشور',()=>tall=false],['ستوري',()=>tall=true]]),seg([['ورقي',()=>night=false],['ليلي',()=>night=true]]));
  b.append(img,opt,go);
  async function draw(){
    const me=++run,W=1080,H=tall?1920:1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),x=o.items[i];
    try{await Promise.all(['700 80px Amiri','500 30px "Noto Kufi Arabic"'].map(f=>document.fonts.load(f,'ا')))}catch(e){}
    const c=night?{bg:'#0E1F2B',ink:'#F4EBD6',gold:'#D9AE5E',sub:'#A9B8BF'}:{bg:'#FBF7EE',ink:'#23352D',gold:'#A8812F',sub:'#6B6B6B'};
    g.fillStyle=c.bg;g.fillRect(0,0,W,H);
    // night: a quiet field of stars (the same ones every time)
    if(night){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<110;k++){g.globalAlpha=.15+r()*.5;g.fillStyle='#fff';g.beginPath();g.arc(r()*W,r()*H,1+r()*2,0,7);g.fill()}g.globalAlpha=1}
    g.strokeStyle=c.gold;g.lineWidth=3;g.strokeRect(54,54,W-108,H-108);g.lineWidth=1;g.strokeRect(68,68,W-136,H-136);
    const star=(X,Y,r)=>{g.fillStyle=c.gold;for(const a of [0,Math.PI/4]){g.save();g.translate(X,Y);g.rotate(a);g.fillRect(-r/2,-r/2,r,r);g.restore()}g.fillStyle=c.bg;g.beginPath();g.arc(X,Y,r*.28,0,7);g.fill()};
    [[61,61],[W-61,61],[61,H-61],[W-61,H-61]].forEach(([X,Y])=>star(X,Y,30)); star(W/2,tall?420:250,48);
    g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
    // the largest size at which every line fits
    const wrap=(t,sz)=>{g.font='700 '+sz+'px Amiri';const out=[];let cur='';t.split(' ').forEach(w=>{const n=cur?cur+' '+w:w;if(g.measureText(n).width>W-230&&cur){out.push(cur);cur=w}else cur=n});if(cur)out.push(cur);return out};
    const room=(tall?1000:720); let sz=84,lines; for(;;){lines=(x.b?[x.a,x.b]:[x.a]).flatMap(t=>wrap(t,sz)); if((lines.length*sz*1.75<=room&&(!x.b||lines.length===2||sz<=52))||sz<=26)break; sz-=3}
    const lh=sz*1.75, mid=H/2-10; g.font='700 '+sz+'px Amiri';g.fillStyle=c.ink; lines.forEach((t,k)=>g.fillText(t,W/2,mid+(k-(lines.length-1)/2)*lh));
    const y=H-(tall?400:215); g.strokeStyle=c.gold;g.lineWidth=2;g.beginPath();g.moveTo(W/2-90,y-55);g.lineTo(W/2+90,y-55);g.stroke();
    let bs=34;g.fillStyle=c.gold;do g.font='500 '+bs--+'px "Noto Kufi Arabic"';while(g.measureText(o.by).width>W-240&&bs>18);g.fillText(o.by,W/2,y);
    g.font='500 22px "Noto Kufi Arabic"';g.fillStyle=c.sub;g.fillText('حفظ المتون',W/2,y+62);
    const out=await new Promise(r=>cv.toBlob(r,'image/png')); if(me!==run)return;
    blob=out; if(img.src)URL.revokeObjectURL(img.src); img.src=URL.createObjectURL(blob);
  }
  async function send(){if(!blob)return;const file=new File([blob],'حفظ المتون.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
    const a=document.createElement('a');a.href=img.src;a.download=file.name;document.body.append(a);a.click();a.remove()}
}
window.PLAY={read,edit,add,today,phrases,groups,train,ask,question,share,mix};
})();
