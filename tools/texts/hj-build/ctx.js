// words whose vowels differ from most places in ten hadith books where the same five words come together (long hadiths)
const fs=require('fs');const {load,clean}=require('./lib.js');const key=w=>w.normalize('NFC').replace(/[^ء-ي]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
const V=w=>{const o=[];for(const c of w.normalize('NFC').replace(/ى/g,'ي').replace(/[^ء-يً-ْ]/g,'')){if(/[ء-ي]/.test(c))o.push('');else if('ًٌٍَُِّ'.includes(c))o[o.length-1]+=c}return o.map(x=>[...x].sort().join(''))};
const clash=(a,b)=>{const x=V(a),y=V(b);return x.length===y.length&&x.some((v,i)=>{const p=v.replace('ّ',''),q=y[i].replace('ّ','');return p&&q&&p!==q})};
const T=JSON.parse(fs.readFileSync(__dirname+'/../'+process.argv[2]+'.json')).chapters.flatMap(c=>c.hadiths.map(h=>({t:c.title,w:h.matn.split(' ')})));
const need=new Map();for(const h of T){h.k=h.w.map(key);for(let i=2;i<h.k.length-2;i++)need.set(h.k.slice(i-2,i+3).join(' '),[])}
for(const b of ['bukhari','muslim','tirmidhi','abudawud','nasai','ibnmajah','ahmed','malik','darimi','aladab_almufrad'])for(const x of load(b)){const w=clean(x.arabic).split(' '),k=w.map(key);for(let i=2;i<k.length-2;i++){const g=need.get(k.slice(i-2,i+3).join(' '));if(g)g.push(w[i])}}
let seen=0,all=0;for(const h of T)for(let i=2;i<h.k.length-2;i++){all++;const g=need.get(h.k.slice(i-2,i+3).join(' '));if(g.length>1)seen++;const bad=g.filter(x=>clash(h.w[i],x));if(bad.length&&bad.length>=(g.length)/2)console.log(h.t,'|',h.w.slice(i-2,i+3).join(' '),'|',bad.length+'/'+g.length,[...new Set(bad)].slice(0,3).join(' '))}
console.log('compared',seen,'of',all);
