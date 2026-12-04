// Parse ketabonline 102793 (by page id) → kawkab-build/base.json [{n, a, b, sec?}]
const fs = require('fs'), path = require('path');
const j = JSON.parse(fs.readFileSync(path.join(__dirname, '../raw/kawkab/ko102793-ids.json'), 'utf8'));
const clean = s => s.replace(/<a [\s\S]*?<\/a>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const items = [];
for (const p of j.pages) { if (!p.content) continue;
  for (const m of p.content.matchAll(/<(div|p)[^>]*class="g-(title|paragraph)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)) items.push({ pid: p.id, t: clean(m[3]) }); }
const verses = []; let sec = null; const other = [];
for (const it of items) {
  const m = it.t.match(/^(\d+)\s*-\s*(.+)$/);
  if (m) { const parts = m[2].split(/\s*\.\.\.\s*/); const v = { n: +m[1], a: parts[0].trim(), b: (parts[1] || '').trim(), pid: it.pid };
    if (parts.length !== 2) v.bad = true; if (sec) { v.sec = sec; sec = null; } verses.push(v); }
  else if (it.pid >= 3) { if (sec) other.push('UNUSED-SEC ' + sec); sec = it.t; }
  else other.push('PRE ' + it.pid + ' ' + it.t.slice(0, 80)); }
fs.writeFileSync(path.join(__dirname, 'base.json'), JSON.stringify(verses, null, 1));
console.log('verses', verses.length, 'last', verses[verses.length - 1].n);
verses.forEach((v, i) => { if (v.n !== i + 1 && (i === 0 || v.n !== verses[i - 1].n + 1)) console.log('jump at', i, v.n, 'prev', verses[i - 1] && verses[i - 1].n, 'pid', v.pid); if (v.bad) console.log('bad', v.n, v.a); });
console.log(other.join('\n')); if (sec) console.log('trailing sec', sec);
console.log(verses.filter(v => v.sec).length, 'sections');
