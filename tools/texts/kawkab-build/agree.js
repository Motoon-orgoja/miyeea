// list hemistichs where S and E agree on the same reading against the base
const fs = require('fs'), path = require('path'), { norm } = require('./lib.js');
const res = JSON.parse(fs.readFileSync(path.join(__dirname, 'collation.json'), 'utf8')); const out = [];
const key = x => { const [b, s] = x.split(' → '); return norm(b.replace(/\s/g, '')) + '>' + (s || '').split(' ').map(norm).join(''); };
for (const r of res) { if (!r.S.wit || !r.E.wit) continue;
  const ek = new Set(r.E.lex.map(key)); const ag = r.S.lex.filter(x => ek.has(key(x)) && !/→ $/.test(x));
  if (ag.length) out.push(`${r.n}${r.h}\t${r.base}\t${ag.join(' | ')}`); }
fs.writeFileSync(path.join(__dirname, 'agree.txt'), out.join('\n')); console.log(out.length); console.log(out.join('\n'));
