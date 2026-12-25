/* ---------- the library: every text, by field or school, with a search and a length filter ----------
   Needs data/index.js and progress.js. The reader's own texts come first with their progress; below them each field shows a few
   texts and opens to all of them. A text not begun opens on its welcome screen, where it can be read before starting. */
(function(){
const B=UI.BOOKS, by=Object.fromEntries(R.map(r=>[r.b.key,r])), box=$('lib'), q=$('libQ'), chips=$('libChips'), len=$('libLen');
const SK='ui_lib', keep=v=>{try{sessionStorage.setItem(SK,JSON.stringify(v))}catch(e){}};
let S={f:'',l:''}; try{S={...S,...JSON.parse(sessionStorage.getItem(SK)||'{}')}}catch(e){}
const norm=s=>s.replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const fields=[...new Set([...UI.FIELDS,...B.map(x=>x.c||'')])].filter(c=>B.some(x=>(x.c||'')===c));
const inField=(x,f)=>!f||(f[0]==='@'?(UI.MADHAHIB.find(m=>m[0]===f.slice(1))||[0,[]])[1].includes(x.key):(x.c||'')===f);
const size=x=>{const n=(by[x.key]||{}).total||0;return n<=100?'s':n<=500?'m':'l'};
const text=x=>x._s||(x._s=norm(x.t+' '+x.d+' '+(x.c||'')+' '+(((by[x.key]||{}).b||{}).by||'')));
const FEW=innerWidth<700?4:6;

function item(x){
  const a=el('a','lbk');a.href=x.url;const t=el('span','tt');t.append(el('b','',x.t),el('small','',x.d));a.append(UI.cover(x.key),t);return a}
function mineItem(x){
  const r=by[x.key]||{done:0,total:1},w=el('div','lbk mine'+(UI.isPaused(x.key)?' paused':'')),a=el('a','lbl');a.href=x.url;
  const t=el('span','tt'),st=UI.status(x.key),pc=Math.round(r.done/Math.max(1,r.total)*100);
  t.append(el('b','',x.t),el('small','',ar(r.done)+' من '+ar(r.total)+(st==='paused'?' · موقوف':st==='later'?' · معلّق':'')));
  const p=el('span','bar'),i=el('i');i.style.width=Math.max(r.done?2:0,pc)+'%';p.append(i);t.append(p);a.append(UI.cover(x.key),t);
  const m=el('button','ui-ico');m.type='button';m.setAttribute('aria-label','غيّر وضع المتن');m.append(UI.icon('more'));m.onclick=()=>UI.openStatus(x.key,()=>{UI.closeSheet();draw()});
  w.append(a,m);return w}
function section(title,items,all,mk){
  const s=el('section','libsec'),h=el('div','libh');h.append(el('h2','',title),el('span','',ar(items.length)));s.append(h);
  const g=el('div','libg');(all?items:items.slice(0,FEW)).forEach(x=>g.append((mk||item)(x)));s.append(g);
  if(!all&&items.length>FEW){const b=el('button','btn more','كمان '+ar(items.length-FEW));b.type='button';b.onclick=()=>{items.slice(FEW).forEach(x=>g.append(item(x)));b.remove()};s.append(b)}
  return s}
function draw(){
  const w=norm(q.value.trim()),hit=x=>inField(x,S.f)&&(!S.l||size(x)===S.l)&&(!w||w.split(/\s+/).every(k=>text(x).includes(k)));
  const out=[],plain=!w&&!S.f&&!S.l;
  if(plain){const m=B.filter(x=>UI.started(x.key));if(m.length)out.push(section('اللي بحفظها',m,true,mineItem));
    // UI.BOOKS grows at its end, so the last ones are the latest to arrive
    out.push(section('وصل جديد',B.filter(x=>!UI.started(x.key)).slice(-10).reverse()))}
  let n=0;
  if(S.f){const xs=B.filter(hit);n=xs.length;if(n)out.push(section(S.f[0]==='@'?'المذهب ال'+S.f.slice(1):S.f,xs,true))}
  else fields.forEach(c=>{const xs=B.filter(x=>(x.c||'')===c&&hit(x));n+=xs.length;if(xs.length)out.push(section(c,xs,!plain))});
  if(!n){const e=el('div','libempty');e.append(el('p','','ما لقيت متن بهالمواصفات.'));const b=el('button','btn','امسح الفلتر');b.type='button';b.onclick=()=>{S={f:'',l:''};q.value='';len.value='';keep(S);paint();draw()};e.append(b);out.push(e)}
  box.replaceChildren(...out);
}
function paint(){chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===S.f)))}
[['','كل الفنون'],...fields.map(f=>[f,f]),...UI.MADHAHIB.map(([m])=>['@'+m,'المذهب ال'+m])].forEach(([f,t])=>{const b=el('button','lchip',t);b.type='button';b.dataset.f=f;
  b.onclick=()=>{S.f=S.f===f?'':f;keep(S);paint();draw();b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})};chips.append(b)});
[['','كل الأطوال'],['s','قصير، لحد ١٠٠'],['m','متوسط، لحد ٥٠٠'],['l','طويل']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;len.append(o)});
len.value=S.l; len.onchange=()=>{S.l=len.value;keep(S);draw()}; q.oninput=draw;
$('libN').textContent=ar(B.length)+' متن ومنظومة';
paint(); draw();
const on=chips.querySelector('[aria-pressed="true"]');if(on&&S.f)on.scrollIntoView({block:'nearest',inline:'center'});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
