// words whose vowels disagree with the same hadith in the big collections
const {load,clean}=require('./lib.js');const key=w=>w.replace(/[ً-ٰٟ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^ء-ي]/g,'');
const out=require(process.argv[2]).map(h=>({n:h.n,t:h.matn}));const B=['tirmidhi','bukhari','muslim','abudawud','nasai','ibnmajah','ahmed','malik','darimi','aladab_almufrad'].filter(b=>{try{load(b);return 1}catch(e){return 0}}).flatMap(b=>load(b).map(h=>{const w=clean(h.arabic).split(' ');return{id:b+h.idInBook,w,k:w.map(key),s:new Set(w.map(key))}}));
const vow=w=>{const o=[];for(const c of w.replace(/[^ء-يً-ْٱ]/g,'')){if(/[ء-يٱ]/.test(c))o.push('');else if(o.length&&'َُِّ'.includes(c))o[o.length-1]+=c}return o.map(x=>[...x].sort().join(''))};
const clash=(a,b)=>{const x=vow(a),y=vow(b);if(x.length!==y.length)return false;return x.some((v,i)=>{const p=v.replace('ّ',''),q=y[i].replace('ّ','');return i<x.length&&((p&&q&&p!==q)||(v&&y[i]&&v.includes('ّ')!==y[i].includes('ّ')&&i>1&&p&&q))})};
let c=0;for(const h of out){const w=h.t.split(' '),k=w.map(key),S=new Set(k);if(S.size<5)continue;let best=null,bs=0;for(const x of B){if(x.w.length>w.length*2+90)continue;let n=0;for(const y of S)if(x.s.has(y))n++;if(n/S.size>bs){bs=n/S.size;best=x}}
 if(bs<.72){(global.un=global.un||[]).push(h.n);continue}c++;const r=[];for(let i=1;i<k.length-1;i++){for(let j=1;j<best.k.length-1;j++)if(best.k[j]===k[i]&&best.k[j-1]===k[i-1]&&best.k[j+1]===k[i+1]){if(clash(w[i],best.w[j]))r.push(w[i]+'≠'+best.w[j]);break}}
 if(r.length)console.log(h.n,best.id,r.join(' '))}
console.log('matched',c,'of',out.length);
console.log('UN',(global.un||[]).join(' '))
