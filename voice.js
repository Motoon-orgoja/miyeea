/* ---------- matching what the recognizer heard against the text being recited ----------
   Shared by both engines. The browser's recognizer (Siri dictation on iPhone) writes modern spelling, drops or merges
   words and often confuses letters close in sound, so words are compared in a folded "sound" form and matched with a
   tolerant aligner. harakat() compares vowels when the heard text carries them (the browser recognizers do not).
   Status of each expected word: 0 not reached, 1 said, 2 skipped (passed over), 3 shown as a hint, 4 before the start. */
(function(){
const H=/[ً-ٰٟۖ-ۭـ]/g;
const toAscii=s=>String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
// spelling: drop marks and punctuation, one form for alif, hamza seats, ta marbuta and alif maqsura
function norm(w){
  return toAscii(w).replace(H,'').replace(/[أإآٱ]/g,'ا').replace(/[ؤئء]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^ء-ي0-9]/g,'');
}
// sound: letters the recognizer mixes up share one form
const FOLD={'ث':'س','ص':'س','ذ':'ز','ظ':'ض','ط':'ت','ق':'ك','ح':'ه','ع':'ا','غ':'خ'};
const fold=w=>norm(w).replace(/[ثصذظطقحعغ]/g,c=>FOLD[c]).replace(/(.)\1+/g,'$1');
// the clitics that the recognizer attaches or splits differently: و ف ب ل ك and the article
const core=x=>x.replace(/^[وف](?=...)/,'').replace(/^[بلك](?=ال..)/,'').replace(/^ال(?=..)/,'').replace(/^ل(?=ل..)/,'');
let LP=new Uint8Array(256), LC=new Uint8Array(256);
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;if(n>250||m>250)return Math.max(m,n);let p=LP,c=LC;for(let j=0;j<=n;j++)p[j]=j;
  for(let i=1;i<=m;i++){c[0]=i;const x=a.charCodeAt(i-1);for(let j=1;j<=n;j++){let v=p[j-1]+(x===b.charCodeAt(j-1)?0:1);if(p[j]+1<v)v=p[j]+1;if(c[j-1]+1<v)v=c[j-1]+1;c[j]=v}const t=p;p=c;c=t}return p[n]}
// how well a heard token matches an expected word, 0..1 (both already folded)
function score(t,e){
  if(!t||!e)return 0; if(t===e)return 1;
  const a=core(t),b=core(e); if(a===b)return .95;
  const L=Math.max(a.length,b.length), d=lev(a,b);
  // the same consonants with the long vowels heard differently («فخشى» for «فاخش»)
  const bare=x=>x.replace(/[اوي]/g,''); if(t.length>=4&&e.length>=4&&bare(a).length>=2&&bare(a)===bare(b))return .75;
  if(L<=3)return d<=1&&Math.min(a.length,b.length)>=2?.7:0;
  const r=1-d/L; if(r>=.6)return r;
  // the consonant skeleton: recognizers (Whisper above all) spell long vowels as they hear them («ماليكي» for «مالك»)
  const sk=x=>x[0]+x.slice(1).replace(/[اوي]/g,''), sa=sk(a), sb=sk(b);
  if(sa.length>=3&&sa===sb)return .8;
  if(Math.min(sa.length,sb.length)>=3){const rs=1-lev(sa,sb)/Math.max(sa.length,sb.length);if(rs>=.67)return .62}
  // the recognizer cut a long word short, or ran it on
  if(Math.min(a.length,b.length)>=3&&Math.min(a.length,b.length)/L>=.6&&(a.startsWith(b)||b.startsWith(a)))return .65;
  // below the bar: the raw similarity, for callers with a lower bar (two words heard as one)
  return Math.max(0,r);
}
const OK=.6, BREAK='¦';
/* numbers: the recognizer often writes «3» for «ثلاثة». A digit token matches the word that names it. */
const NUMW={1:'واحد واحده احد احدي حادي حاديه',2:'اثنان اثنين اثنتان اثنتين اثنا اثني اثنتا اثنتي ثاني ثانيه',3:'ثلاثه ثلاث ثالث ثالثه',4:'اربعه اربع رابع رابعه',5:'خمسه خمس خامس خامسه',6:'سته ست سادس سادسه',7:'سبعه سبع سابع سابعه',8:'ثمانيه ثماني ثمان ثامن ثامنه',9:'تسعه تسع تاسع تاسعه',10:'عشره عشر عاشر عاشره',
  20:'عشرون عشرين',30:'ثلاثون ثلاثين',40:'اربعون اربعين',50:'خمسون خمسين',60:'ستون ستين',70:'سبعون سبعين',80:'ثمانون ثمانين',90:'تسعون تسعين',100:'مائه مئه ميه',200:'مائتان مائتين مئتان مئتين',1000:'الف'};
const NUMV=new Map(); for(const k in NUMW)for(const w of NUMW[k].split(' '))NUMV.set(core(fold(w)),+k);
const isNum=t=>/^\d+$/.test(t), val=x=>isNum(x)?+x:NUMV.has(core(x))?NUMV.get(core(x)):x;
// «25» is said as two words, «125» as three: how many words before place w (that one included) make the number, or 0
function numRun(t,F,w,from){const T=+t; if(T<11)return 0; let tail=0, hund=0;
  for(let k=0;k<4&&w-k>=from;k++){const v=NUMV.get(core(F[w-k])); if(v===undefined)return 0;
    if(hund&&v>1&&v<10)hund=v*100; else if(v===100)hund=100; else tail+=v;
    if(k&&hund+tail===T)return k+1; if(hund+tail>T)return 0}
  return 0}
/* Fit everything heard to the expected words at once (dynamic programming), instead of walking token by token: a repeated
   line, a stray word or a whole verse left out no longer throws the rest of the recitation off.
   Each heard token either says the next word, says two or three words run together, is half of a split word, stands in
   place of a word (wrong word: .sub[j] keeps what was heard), or is extra; each word may also be passed over. A long
   jump ahead is believed only once enough of the words after it were heard.
   BREAK in rawTokens marks where the recognizer stopped and restarted: a word or two lost right there were lost by the
   microphone, not by the reader, so they are not counted against them (.soft). */
// similarity of a token and a word: kept between calls, because every new word heard fits the whole recitation again
let memo=new Map(), memoN=0;
function sim(t,e){let r=memo.get(t); if(!r)memo.set(t,r=new Map()); let v=r.get(e); if(v===undefined){
  if(++memoN>400000){memo=new Map([[t,r=new Map()]]);memoN=0}
  v=isNum(t)||isNum(e)?(val(t)===val(e)?1:0):score(t,e); r.set(e,v)} return v}
const near=(t,e)=>{const s=sim(t,e); if(s>=OK)return true; const a=core(t),b=core(e),L=Math.max(a.length,b.length);return a.length>=2&&b.length>=2&&Math.abs(a.length-b.length)<=L/2&&lev(a,b)<=Math.max(1,Math.floor(L/2))};
let LAST={};
const FM=new Map(), foldM=w=>{let f=FM.get(w);if(f===undefined){if(FM.size>20000)FM.clear();FM.set(w,f=fold(w))}return f};
// how a word may also be written from its sound: «علامةُ» → «علامت», «كتابٌ» → «كتابن»
const alt=w=>{const x=norm(w); return /ة[ً-ْ]*[^ء-ي]*$/.test(w)?fold(x.slice(0,-1)+'ت'):/[ًٌٍ]ا?[^ء-ي]*$/.test(w)?fold(x.replace(/ا$/,'')+'ن'):''};
const AM=new Map(), altM=w=>{let f=AM.get(w);if(f===undefined){if(AM.size>20000)AM.clear();AM.set(w,f=alt(w))}return f};
// the opening formulas are not part of the text unless it starts with them
const OPEN_=['اعوذ بالله من الشيطان الرجيم','بسم الله الرحمن الرحيم'].map(s=>s.split(' ').map(fold));
function intro(toks,first){let i=0; for(const f of OPEN_){if(first&&f.slice(0,2).some(x=>score(first,x)>=.75))continue; let k=0; while(k<f.length&&i+k<toks.length&&score(toks[i+k],f[k])>=.75)k++; if(k>1||k&&i+k===toks.length)i+=k} return i}
const SALLA='صلى الله عليه وسلم'.split(' ').map(fold);   // some recognizers write it as one sign
function align(rawTokens,exp,hints,start,map){
  const tok=[], idx=[], brk=new Set(); rawTokens.forEach((x,i)=>{if(x===BREAK){brk.add(tok.length);return}
    if(String(x).includes('ﷺ')){for(const y of String(x).split('ﷺ'))if(foldM(y)){tok.push(foldM(y));idx.push(i)} SALLA.forEach(y=>{tok.push(y);idx.push(i)});return}
    const f=foldM(x);if(f){tok.push(f);idx.push(i)}});
  const m=exp.length, s0=Math.max(0,Math.min(start||0,m));
  const st=new Array(m).fill(0), sub={}, soft=new Set(); for(let j=0;j<s0;j++)st[j]=4;
  const hint=j=>!!(hints&&hints.has(j)), F=exp.map(e=>foldM(e.n)), FA=exp.map(e=>altM(e.n));
  const skip=intro(tok,F[s0]); if(skip){tok.splice(0,skip);idx.splice(0,skip);const b=[...brk];brk.clear();b.forEach(x=>{if(x>=skip)brk.add(x-skip)})}
  const end=p=>{while(p<m&&hint(p)){st[p]=3;p++} return {st,p,sub,soft}};
  const n=tok.length; if(!n)return end(s0);
  const simW=(t,w)=>{const s=sim(t,F[w]); return s<1&&FA[w]?Math.max(s,sim(t,FA[w])*.98):s};
  const F2=F.map((f,j)=>j?F[j-1]+f:''), F3=F.map((f,j)=>j>1?F2[j-1]+f:''), T2=tok.map((t,i)=>i?tok[i-1]+t:'');
  // two lengths too far apart cannot reach the bar: no need to compare the letters
  const far=(a,b)=>a.length<b.length*.55||b.length<a.length*.55;
  const W=m-s0+1, NEG=-1e9, BACK=90, AHEAD=45;
  // H: best total with i tokens and j words used; G: the same, ending in a passed-over word
  // rows already worked out for the same words stay: a live recitation only adds a few tokens at the end
  const key=F.join(' ')+'|'+s0+'|'+(hints?[...hints].sort().join():''), same=LAST.key===key, old=same?LAST:null;
  let keep=0; if(old){while(keep<n&&keep<old.tok.length&&tok[keep]===old.tok[keep]&&brk.has(keep)===old.brk.has(keep))keep++; if(keep<=old.tok.length&&brk.has(keep)!==old.brk.has(keep))keep--}
  const cut=a=>old&&keep>=0?a.slice(0,keep+1):[];
  const H=old?cut(old.H):[],G=old?cut(old.G):[],B=old?cut(old.B):[],BG=old?cut(old.BG):[],J=old?cut(old.J):[]; LAST={key,tok,brk,H,G,B,BG,J}; const row=()=>new Float32Array(W).fill(NEG);
  const EXTRA=-.25, OPEN=-.75, EXT=-.22, SUB=-.55;
  let bestJ=J.length?J[J.length-1]:0;
  for(let i=H.length;i<=n;i++){
    const h=row(),g=row(),b=new Uint8Array(W),bg=new Uint8Array(W); H.push(h);G.push(g);B.push(b);BG.push(bg);
    const lo=Math.max(0,bestJ-BACK), hi=Math.min(W-1,bestJ+AHEAD); let bv=NEG;
    for(let j=lo;j<=hi;j++){
      if(!i&&!j){h[0]=0;continue}
      let v=NEG,op=0; const wj=s0+j-1;
      if(i&&j){const t=tok[i-1],s=simW(t,wj), num=isNum(tok[i-1])&&exp[wj].num;
        const c=num?2:s>=OK?2*s:near(t,F[wj])?.15:SUB, x=H[i-1][j-1]+c; if(x>v){v=x;op=1}}
      // two or three words run together
      if(i&&j>1){const e=F2[wj],s=far(tok[i-1],e)?0:sim(tok[i-1],e); if(s>=(e.length>=6?.55:OK)&&s>Math.max(simW(tok[i-1],wj),simW(tok[i-1],wj-1))-0.25){const x=H[i-1][j-2]+2.6*s;if(x>v){v=x;op=2}}}
      if(i&&j>2){const e=F3[wj],s=far(tok[i-1],e)?0:sim(tok[i-1],e); if(s>=.7&&s>Math.max(simW(tok[i-1],wj),simW(tok[i-1],wj-1),simW(tok[i-1],wj-2))-0.25){const x=H[i-1][j-3]+3.2*s;if(x>v){v=x;op=3}}}
      // a digit stands for a run of number words
      if(i&&j&&isNum(tok[i-1])&&exp[wj].num&&h[j-1]>NEG&&(b[j-1]===1||b[j-1]===7)&&s0+j-2>=0&&exp[wj-1]&&exp[wj-1].num){const x=h[j-1]+.1;if(x>v){v=x;op=7}}
      if(i&&j>1&&isNum(tok[i-1])){const L=numRun(tok[i-1],F,wj,s0); if(L){const x=H[i-1][j-L]+1.9*L;if(x>v){v=x;op=8+L}}}
      // one word heard in two pieces
      if(i>1&&j){const e=F[wj],s=far(T2[i-1],e)?0:simW(T2[i-1],wj); if(s>=.7){const x=H[i-2][j-1]+2*s;if(x>v){v=x;op=4}}}
      if(i){const x=H[i-1][j]+EXTRA;if(x>v){v=x;op=5}}
      if(j){ const free=hint(wj), lost=brk.has(i);
        const a=h[j-1]+(free?0:lost?-.3:OPEN), c=g[j-1]+(free?0:lost?-.2:EXT);
        if(a>=c){g[j]=a;bg[j]=0}else{g[j]=c;bg[j]=1}
        if(g[j]>v){v=g[j];op=6}}
      h[j]=v;b[j]=op; if(v>bv){bv=v;bestJ=j}
    }
    J.push(bestJ);
  }
  // the reader stands where the total is highest (the earliest such place); then walk back
  let j=0,bv=NEG; for(let k=0;k<W;k++)if(H[n][k]>bv+1e-6){bv=H[n][k];j=k}
  let i=n,inG=false; const ops=[];
  while(i>0||j>0){
    if(inG||B[i][j]===6){const c=BG[i][j];ops.push([6,i,s0+j-1]);j--;inG=!!c;continue}
    const op=B[i][j];
    if(op===1){ops.push([1,i-1,s0+j-1]);i--;j--}
    else if(op===2){ops.push([2,i-1,s0+j-1]);i--;j-=2}
    else if(op===3){ops.push([3,i-1,s0+j-1]);i--;j-=3}
    else if(op===4){ops.push([4,i-1,s0+j-1]);i-=2;j--}
    else if(op>8){ops.push([op,i-1,s0+j-1]);i--;j-=op-8}
    else if(op===7){ops.push([7,i-1,s0+j-1]);j--}
    else if(op===5)i--;
    else break;
  }
  ops.reverse();
  // a jump at the very end of what was heard waits for proof: the longer the jump, the more words needed after it
  const good=o=>o[0]!==6&&(o[0]!==1||(exp[o[2]].num&&isNum(tok[o[1]]))||simW(tok[o[1]],o[2])>=OK);
  for(;;){let k=ops.length-1,hit=0; while(k>=0&&ops[k][0]!==6){if(good(ops[k])){const o=ops[k][0];hit+=o>8?o-8:o===2?2:o===3?3:1}k--}
    if(k<0)break; let a=k; while(a>=0&&ops[a][0]===6)a--;
    const gap=ops.slice(a+1,k+1).filter(o=>!hint(o[2])).length, last=ops[ops.length-1];
    const strong=hit===1&&gap===1&&last&&good(last)&&core(tok[last[1]]).length>=3&&simW(tok[last[1]],last[2])>=.8;
    if(!gap||hit>=(gap<=3?2:3)||strong)break; ops.length=a+1; if(!ops.length)break}
  let p=s0;
  ops.forEach((o,k)=>{const [op,t,w]=o; p=Math.max(p,w+1);
    if(op===6){st[w]=2;return}
    if(op===1){const ok=good(o); const nb=x=>x&&good(x);
      // a near miss in the right place counts when the words around it line up
      if(ok||near(tok[t],F[w])&&(nb(ops[k+1])||!ops[k+1])&&(nb(ops[k-1])||!ops[k-1])){st[w]=1;if(map)map[w]=idx[t]}else{st[w]=2;sub[w]=rawTokens[idx[t]]}}
    else{st[w]=1;if(op===2||op===3)st[w-1]=1;if(op===3)st[w-2]=1;for(let q=1;q<op-8;q++)st[w-q]=1}});
  // words lost where the recognizer restarted
  for(let k=0;k<ops.length;k++)if(ops[k][0]===6&&brk.has(ops[k][1])){let e=k;while(e+1<ops.length&&ops[e+1][0]===6&&ops[e+1][1]===ops[k][1])e++;
    if(e-k<3)for(let q=k;q<=e;q++){st[ops[q][2]]=1;soft.add(ops[q][2])} k=e}
  // nothing said before a far first match: the reader began from there, the words before it are not mistakes
  let f=s0; while(f<p&&st[f]!==1)f++; if(f<p&&f-s0>=12)for(let w=s0;w<f;w++){st[w]=4;delete sub[w]}
  // the number of a list item («١») is not always read aloud
  for(let w=s0;w<p;w++)if(st[w]===2&&isNum(F[w])){st[w]=1;delete sub[w]}
  for(let w=s0;w<p;w++)if(hint(w)&&st[w]!==4)st[w]=3;
  return end(p);
}
/* ---------- harakat (only when the recognizer wrote them: the Quran-trained model does) ----------
   A word is compared only when the heard word has exactly the same letters as the text, letter by letter, and only where
   both carry a vowel: a missing mark, a sukun or a shadda is never counted, nor the last letter's sukun of a pause. The
   vowel is compared by its class (a / u / i), so tanween against a plain vowel is not flagged either. */
const VCL={'َ':'a','ً':'a','ُ':'u','ٌ':'u','ِ':'i','ٍ':'i'};
function vowels(w){const out=[];for(const c of toAscii(w).replace(/[^ء-يٱً-ْ]/g,'')){if(/[ء-يٱ]/.test(c))out.push({c,v:''});else if(out.length&&VCL[c])out[out.length-1].v=VCL[c]}return out}
const hasHarakat=s=>/[ً-ِ]/.test(s);
function harakat(rawTokens,exp,hints,start){
  if(!hasHarakat(rawTokens.join(' ')))return [];
  const map=[]; align(rawTokens,exp,hints,start,map); const out=[];
  map.forEach((i,j)=>{if(i==null||!exp[j])return; const e=vowels(exp[j].n), h=vowels(rawTokens[i]);
    if(e.length!==h.length||e.some((x,k)=>norm(x.c)!==norm(h[k].c)))return;
    if(e.some((x,k)=>x.v&&h[k].v&&x.v!==h[k].v))out.push({j,e:exp[j].n,h:rawTokens[i]})});
  return out;
}
// after a recitation: remember which words to underline (VS.hk) and describe the first few
const arD=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function harakNote(VS,exp){
  const hk=harakat(VS.finals.join(' ').split(/\s+/).filter(Boolean),exp,VS.hints,VS.start); VS.hk=new Set(hk.map(x=>x.j));
  if(!hk.length)return '';
  return 'انتبه لحركة '+arD(hk.length)+' كلمات (تجريبي): '+hk.slice(0,4).map(x=>'«'+x.e+'» قرأتها «'+x.h+'»').join('، ')+(hk.length>4?'…':'');
}
/* The words the reader replaced, as the recognizer heard them: «سمعت كذا مكان كذا». */
function heardNote(r,exp){
  const sub=r&&r.sub||{}, ks=Object.keys(sub).filter(j=>r.st[j]===2&&norm(sub[j]).length>2); if(!ks.length)return '';
  return 'سمعت: '+ks.slice(0,4).map(j=>'«'+sub[j]+'» مكان «'+exp[j].n.replace(/[،؛:.]+$/,'')+'»').join('، ')+(ks.length>4?'…':'')+'. إذا قلتها صح فالغلط من المايك.';
}
/* With several alternatives for one result, take the one that carries the recitation furthest. */
function best(prefixTokens,alts,exp,hints,start){
  let top=alts[0]||'',bp=-1;
  for(const a of alts){const r=align(prefixTokens.concat(a.split(/\s+/)),exp,hints,start);const sc=r.p*10+r.st.filter(x=>x===1).length;if(sc>bp){bp=sc;top=a}}
  return top;
}
// languages to try, Modern Standard Arabic first: dialect models (ar-JO) recognize classical text worse
const LANGS=['ar-SA','ar-AE','ar-EG','ar-JO'];
/* ---------- «سجّل واسمع»: record the recitation, then listen back with the text in front of you and mark your own slips ----------
   Chosen in settings or from the voice bar (localStorage ui_asrEngine = 'self'). Nothing is sent anywhere and no
   recognition runs: the page only records, so it works on any phone and without internet. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const engine=()=>{let v='web';try{v=localStorage.getItem('ui_asrEngine')||'web'}catch(e){} return v==='web'?'web':'self'};
const setEngine=v=>{try{v==='web'?localStorage.removeItem('ui_asrEngine'):localStorage.setItem('ui_asrEngine',v)}catch(e){}};
const W={rec:null,stream:null,parts:[],
  async start(){
    this.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
    this.parts=[]; this.rec=new MediaRecorder(this.stream); this.rec.ondataavailable=e=>{if(e.data.size)this.parts.push(e.data)}; this.rec.start();
  },
  recording(){return !!(this.rec&&this.rec.state==='recording')},
  // stop and return the recording
  async stop(){
    if(!this.rec)return null;
    const rec=this.rec; this.rec=null;
    await new Promise(r=>{rec.onstop=r;try{rec.stop()}catch(e){r()}});
    try{this.stream.getTracks().forEach(t=>t.stop())}catch(e){}
    return new Blob(this.parts,{type:rec.mimeType||'audio/mp4'});
  },
  async cancel(){if(this.rec){try{this.rec.stop()}catch(e){}this.rec=null}try{this.stream&&this.stream.getTracks().forEach(t=>t.stop())}catch(e){}}
};
const RATES=[1,1.25,1.5,.75];
/* One session wired to a page's voice state through h = {VS, msg, update, stop, btn, words}.
   VS.self is 'rec' while recording and 'check' while listening back; VS.forced holds the word states then
   (1 = right, 2 = the reader marked a slip), and the page's own matching is skipped. */
function selfRec(h){
  const host=()=>h.btn.closest('.stepbar,.voicebar');
  function mark(e){
    if(h.VS.self!=='check')return; const w=e.target.closest('.w'); if(!w)return;
    const i=h.words().indexOf(w); if(i<h.VS.start||i<0)return;
    e.preventDefault(); e.stopPropagation();
    h.VS.forced[i]=h.VS.forced[i]===2?1:2; h.update();
    const n=h.VS.forced.filter(x=>x===2).length;
    h.msg(n?`علّمت ${n===1?'كلمة وحدة':n===2?'كلمتين':arN(n)+' '+(n<=10?'كلمات':'كلمة')}. لما تخلص اضغط «✓ خلصت التصحيح».`:'اسمع تسجيلك والنص قدامك، واضغط على أي كلمة غلطت فيها.');
  }
  document.addEventListener('click',mark,true);
  return {
    async start(){
      if(!navigator.mediaDevices||!window.MediaRecorder){h.msg('المتصفح هذا ما بيدعم التسجيل.');return}
      reset(h.VS);
      try{await W.start()}catch(e){h.msg('ما قدرت أشغّل المايك. اسمح للمتصفح يستعمله.');return}
      h.VS.self='rec'; h.btn.textContent='⏹ خلصت، خليني أسمع'; h.btn.classList.add('live');
      h.msg('سمّع من حفظك وأنا بسجّل. لما تخلص اضغط الزر.'); h.update();
    },
    async listen(){
      const blob=await W.stop(); h.btn.classList.remove('live');
      if(!blob||!blob.size){h.VS.self=null;h.btn.textContent='🎤 سجّل';h.msg('ما انسجّل شي. جرّب مرة ثانية.');return}
      const n=h.words().length; h.VS.forced=Array.from({length:n},(_,i)=>i<h.VS.start?4:1); h.VS.self='check';
      h.btn.textContent='✓ خلصت التصحيح'; h.update();
      const box=host(); if(box){
        box.querySelectorAll('.ui-myrec').forEach(x=>x.remove());
        const d=document.createElement('div'); d.className='ui-myrec';
        const au=document.createElement('audio'); au.controls=true; au.src=URL.createObjectURL(blob); au.setAttribute('playsinline','');
        const sp=document.createElement('button'); sp.className='btn'; sp.type='button'; let ri=0; sp.textContent='×١';
        sp.onclick=()=>{ri=(ri+1)%RATES.length; au.playbackRate=RATES[ri]; sp.textContent='×'+arN(RATES[ri]).replace('.','٫')};
        d.append(au,sp); box.append(d); au.play().catch(()=>{});
        // kept in «تسجيلاتي», and can go straight to a teacher
        const U=window.UI, B=window.BOOK; if(U&&U.recSave&&B){
          const poem=B.poems&&B.poems.length>1&&B.poems.find(p=>p.id===document.body.dataset.poem);
          const rec={id:Date.now(),book:B.key,title:B.title+(poem?' · '+poem.title:''),label:label(h.words().slice(h.VS.start)),at:new Date().toISOString(),type:blob.type,blob,slips:0};
          h.VS.recId=rec.id; U.recSave(rec);
          const acts=document.createElement('div'); acts.className='ui-myrec-acts';
          const sh=document.createElement('button'); sh.type='button'; sh.className='btn'; sh.textContent='📤 ابعثه للشيخ'; sh.onclick=()=>U.recShare(rec);
          const all=document.createElement('button'); all.type='button'; all.className='btn'; all.textContent='🗂 تسجيلاتي'; all.onclick=()=>U.openRecordings(B.key);
          acts.append(sh,all); d.append(acts);
        }
      }
      h.msg('اسمع تسجيلك والنص قدامك، واضغط على أي كلمة غلطت فيها.');
    },
    // hand the marks to the page's normal summary, which saves the slips like any recitation
    done(){const n=(h.VS.forced||[]).filter(x=>x===2).length; if(h.VS.recId&&window.UI&&window.UI.recPatch)window.UI.recPatch(h.VS.recId,{slips:n});
      h.VS.self=null; h.VS.on=true; h.btn.textContent='🎤 سجّل'; h.stop(false)},
    click(){const s=h.VS.self; s==='rec'?this.listen():s==='check'?this.done():this.start()}
  };
}
// what a recording covers, read from the words on the page: «الأبيات ٣–٨» or the first and last passage labels
function label(ws){
  if(!ws.length)return '';
  const a=ws[0].closest('.v[data-i],.unit[data-id]'), b=ws[ws.length-1].closest('.v[data-i],.unit[data-id]'); if(!a||!b)return '';
  if(a.classList.contains('v')){const x=+a.dataset.i,y=+b.dataset.i; return x===y?'البيت '+arN(x):'الأبيات '+arN(x)+'–'+arN(y)}
  const t=u=>{const s=u.querySelector('.uhead span');return s?s.textContent:''};
  return a===b?t(a):t(a)+' ← '+t(b);
}
function reset(VS){VS.self=null;VS.forced=null;document.querySelectorAll('.ui-myrec').forEach(x=>x.remove());if(W.recording())W.cancel()}
// the small switch next to the mic button: live recognition ⇄ record and listen
function modeSwitch(btn,after){
  const b=document.createElement('button'); b.type='button'; b.className='btn ui-vmode';
  const paint=()=>{const s=engine()==='self'; b.textContent=s?'🎧 سجّل واسمع':'🗣 تعرّف تلقائي'; b.title='غيّر طريقة التسميع'; if(!btn.classList.contains('live'))btn.textContent=s?'🎤 سجّل':'🎤 ابدأ'};
  b.onclick=()=>{if(btn.classList.contains('live'))return; setEngine(engine()==='self'?'web':'self'); after&&after(); paint();
    window.UI&&window.UI.toast&&window.UI.toast(engine()==='self'?'سجّل واسمع: بتسمّع، وبعدين بتسمع حالك والنص قدامك وبتعلّم غلطاتك':'تعرّف تلقائي: بيسمعك وبيعلّم الكلمات وإنت بتقرأ')};
  // the same choice made in settings
  addEventListener('ui-asr',()=>{if(btn.classList.contains('live'))return; after&&after(); paint()});
  const r=document.getElementById('vRec'); if(r)r.closest('.in').prepend(b); else btn.after(b); paint(); return {paint};
}
const arN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
window.VOICE={BREAK,heardNote,norm,fold,score,align,harakat,harakNote,best,LANGS,engine,setEngine,W,IOS,selfRec,reset,modeSwitch};
})();
