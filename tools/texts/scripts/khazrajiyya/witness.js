// Collects every «a ... b» line from a witness and aligns it to the base verses (best normalized-word overlap ≥ 60%).
// usage: node witness.js <base.txt> <witness-lines.txt> <out.txt>   (out: one line per base verse, «a | b» or empty)
const fs = require('fs');
const norm = w => w.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');
const ws = l => l.split(/[\s|]+/).map(norm).filter(Boolean);
const base = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.includes(' | '));
const wl = fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(l => /\.\.\./.test(l));
const lcs = (A, B) => { const L = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); return L[0][0]; };
const out = []; let found = 0;
for (const b of base) {
  const B = ws(b); let best = null, bs = 0;
  for (const w of wl) { const W = ws(w); if (Math.abs(W.length - B.length) > 4) continue; const s = lcs(B, W) / Math.max(B.length, W.length); if (s > bs) { bs = s; best = w; } }
  if (bs >= 0.6) { found++; out.push(best.replace(/\s*\.\.\.\s*/, ' | ').trim()); } else out.push('');
}
fs.writeFileSync(process.argv[4], out.join('\n') + '\n'); console.log('aligned', found, 'of', base.length);
