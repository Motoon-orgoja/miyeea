// print commentary context in E (and S) after a hemistich: node ctx.js <verseNo> [chars]
const fs = require('fs'), path = require('path'), { norm, toks, index, find } = require('./lib.js');
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'base.json'), 'utf8'));
const S = index(fs.readFileSync(path.join(__dirname, 's1469.txt'), 'utf8'));
const ej = JSON.parse(fs.readFileSync(path.join(__dirname, '../raw/kawkab/ko18044-ids.json'), 'utf8'));
const E = index(ej.pages.filter(p => p.content).map(p => p.content.replace(/<a [\s\S]*?<\/a>/g, ' ').replace(/<[^>]+>/g, ' ')).join(' '));
const N = +(process.argv[3] || 60);
for (const n of process.argv[2].split(',')) { const v = base.find(x => x.n === +n); console.log('#' + n, v.a, '...', v.b);
  for (const [nm, src] of [['E', E], ['S', S]]) { const f = find(src, toks(v.a)); if (f.pos == null) continue;
    console.log('  ' + nm + ': ' + src.T.slice(f.pos, f.pos + N).map(t => t.o).join(' ')); } }
