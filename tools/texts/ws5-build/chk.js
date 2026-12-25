// meter, full vocalisation, and wording against the Wikisource page: node chk.js <key> <meter> [raw]
const fs=require('fs');const [,,k,meter]=process.argv;let {check,show,METERS}=require('../nahda-build/meter.js');
if(!METERS[meter])console.log('meters:',Object.keys(METERS).join(' '));
const bare=s=>s.normalize('NFC').replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^ء-ي ]/g,' ').split(/\s+/).filter(Boolean).join('');
const V=fs.readFileSync(__dirname+'/../'+k+'.txt','utf8').split('\n').filter(l=>l&&!l.startsWith('##')).map(l=>l.split(' | '));
if(METERS[meter])V.forEach(([a,b],i)=>{const r=check(a,b,meter,i===0);if(!r.a)console.log('M',i+1,a,show(a));if(!r.b)console.log('M',i+1,'ع',b,show(b))});
V.forEach(([a,b],i)=>{for(const w of (a+' '+b).split(' ')){const x=w.replace(/^[وفبكل]?[َُِ]?ال(?=[ء-ي]ّ)/,'').replace(/^ا/,'');const m=x.match(/[ء-غف-ي](?![ً-ْ])(?=[ء-ي])/g);if(m&&m.some(c=>!/[اويىآ]/.test(c)&&!(c==='ل')))console.log('B',i+1,w)}});
let raw='';try{raw=fs.readFileSync(__dirname+'/../raw/ws5/'+(process.argv[4]||k)+'.txt','utf8')}catch(e){}
const R=bare(raw);let d=0;V.forEach(([a,b],i)=>[a,b].forEach((h,j)=>{if(raw&&!R.includes(bare(h))&&!R.includes(bare(h.replace(/^ـ/,'')))){d++;console.log('W',i+1,j?'ع':'ص',h)}}));console.log(k,V.length,'verses; hemistichs not in the page:',d);
