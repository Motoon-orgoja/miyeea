// Parses ketabonline 103129 (نظم الرامزة, vocalized, numbered 1–96) into a raw verse file «## heading» / «a | b».
// usage: node parse-base.js <out.txt>
const fs = require('fs'), path = require('path');
const j = require(path.join(__dirname, '../../raw/khazrajiyya/ko103129.json'));
const lines = j.pages.map(p => p.content || '').join('\n').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ').split('\n').map(s => s.trim()).filter(Boolean);
const out = []; let n = 0, expect = false;
for (const l of lines) {
  const m = l.match(/^(\d+)\s*-$/);
  if (m) { if (+m[1] !== n + 1) throw new Error('jump at ' + m[1]); n++; expect = true; continue; }
  if (expect) {
    const h = l.split(/\s*\.\.\.\s*/); if (h.length !== 2) throw new Error('split ' + n + ': ' + l);
    out.push(h[0].trim() + ' | ' + h[1].trim()); expect = false; continue;
  }
  if (/بسم اللَّه/.test(l)) continue;
  out.push('## ' + l.replace(/^\[(.*)\]$/, '$1'));
}
fs.writeFileSync(process.argv[2], out.join('\n') + '\n');
console.log('verses', n);
