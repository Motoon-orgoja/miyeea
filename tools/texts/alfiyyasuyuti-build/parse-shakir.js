// parse Shakir edition (shamela 1768): unnumbered verses «a … b»; parentheses mark al-Suyuti's additions (kept as text), [..] = verse absent from Shakir's base
const text=require('./text'),fs=require('fs'),path=require('path');
const V=[];
for(let p=1;p<=146;p++){const fn=path.join(__dirname,'..','raw','alfiyyasuyuti',`s1768_${p}.html`);if(!fs.existsSync(fn))continue;
 const L=text(fn);if(!L)continue;
 for(const l of L){ if(/^\([٠-٩0-9]+\)/.test(l))continue; if(!/…|\.\.\./.test(l))continue;
  const br=/^\[.*\]$/.test(l.trim());
  const s=l.replace(/\(([٠-٩0-9]+)\)/g,'').replace(/[\[\]()]/g,'');
  const parts=s.split(/\s*(?:…|\.\.\.)\s*/);
  V.push({p,a:parts[0],b:parts.slice(1).join(' '),raw:s,br});}}
console.log('verses',V.length,'bracketed',V.filter(v=>v.br).length);
fs.writeFileSync(process.argv[2],JSON.stringify({V}));
