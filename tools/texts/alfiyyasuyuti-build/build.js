// writes tools/texts/alfiyyasuyuti.txt from the cleaned, corrected base (base.js)
const fs=require('fs'),path=require('path');const {V,heads}=require('./base');
const L=[];for(const v of V){if(heads[v.n])L.push('## '+heads[v.n]);L.push(v.a+' | '+v.b);}
fs.writeFileSync(path.join(__dirname,'..','alfiyyasuyuti.txt'),L.join('\n')+'\n','utf8');
console.log('verses',V.length,'headings',Object.keys(heads).length);
