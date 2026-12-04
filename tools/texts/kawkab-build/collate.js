// Collate base verses (base.json) against S = shamela 1469 (السيناوني، الأصل الجامع) and E = ketabonline 18044 (الإتيوبي، الجليس الصالح)
const fs = require('fs'), path = require('path'), { norm, loose, toks, index, find } = require('./lib.js');
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'base.json'), 'utf8'));
const S = index(fs.readFileSync(path.join(__dirname, 's1469.txt'), 'utf8'));
const ej = JSON.parse(fs.readFileSync(path.join(__dirname, '../raw/kawkab/ko18044-ids.json'), 'utf8'));
const E = index(ej.pages.filter(p => p.content).map(p => p.content.replace(/<a [\s\S]*?<\/a>/g, ' ').replace(/<[^>]+>/g, ' ')).join(' '));
const res = [];
for (const v of base) for (const h of ['a', 'b']) { const q = toks(v[h]), k = q.length, r = { n: v.n, h, base: v[h], k };
  for (const [name, src] of [['S', S], ['E', E]]) { const f = find(src, q);
    // witnessed if most words found in order
    const wit = f.score >= Math.max(2, k - 2) && f.score >= k * 0.6;
    const lex = wit ? f.diffs.filter(([b, s]) => !(b.length === s.length && b.every((w, i) => loose(w) === loose(s[i])))) : [];
    r[name] = { wit, full: wit && f.score === k, lex: lex.map(([b, s]) => b.join(' ') + ' → ' + s.join(' ')), aligned: wit ? f.aligned : {} }; }
  res.push(r); }
fs.writeFileSync(path.join(__dirname, 'collation.json'), JSON.stringify(res));
const lines = []; let both = 0, wS = 0, wE = 0, none = 0;
for (const r of res) { if (r.S.wit) wS++; if (r.E.wit) wE++; if (!r.S.wit && !r.E.wit) none++;
  const ls = r.S.lex.filter(x => !/→ $/.test(x)), le = r.E.lex.filter(x => !/→ $/.test(x));
  if (ls.length || le.length) lines.push(`${r.n}${r.h} ${r.base}\n   S${r.S.wit ? '' : '(x)'}: ${ls.join(' | ')}\n   E${r.E.wit ? '' : '(x)'}: ${le.join(' | ')}`); }
fs.writeFileSync(path.join(__dirname, 'collation.txt'), lines.join('\n'));
console.log('hemistichs', res.length, 'witnessed S', wS, 'E', wE, 'none', none, 'diff lines', lines.length);
console.log('no witness:', res.filter(r => !r.S.wit && !r.E.wit).map(r => r.n + r.h).join(' '));
