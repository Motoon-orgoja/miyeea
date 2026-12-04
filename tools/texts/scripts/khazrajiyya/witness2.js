// For every base verse, finds the best-matching word window in a witness text (any line), and prints word-level differences
// (normalized: no harakat/tatweel, unified alef/yaa/taa-marbuta). usage: node witness2.js <base.txt> <witness.txt> <out.json>
const fs = require('fs');
const norm = w => w.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');
const tok = l => l.replace(/\.\.\./g, ' ').split(/[\s|]+/).map(r => ({ r, n: norm(r) })).filter(x => x.n);
const base = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.includes(' | '));
const wl = fs.readFileSync(process.argv[3], 'utf8').split('\n').map(tok).filter(x => x.length);
const lcsT = (A, B) => { const L = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i].n === B[j].n ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); return L; };
const res = [];
base.forEach((b, vi) => {
  const B = tok(b); let best = null, bs = 0;
  for (const W of wl) {
    if (W.length < B.length * 0.6) continue;
    const set = new Set(B.map(x => x.n)); if (W.filter(x => set.has(x.n)).length < B.length * 0.5) continue;
    for (let s = 0; s + 3 <= W.length; s++) for (const len of [B.length - 2, B.length - 1, B.length, B.length + 1, B.length + 2]) {
      if (s + len > W.length || len < 3) continue;
      const win = W.slice(s, s + len); const c = lcsT(B, win)[0][0]; const sc = c / Math.max(B.length, len);
      if (sc > bs) { bs = sc; best = win; }
    }
  }
  const r = { v: vi + 1, score: +bs.toFixed(2), diffs: [] };
  if (best && bs >= 0.5) {
    r.w = best.map(x => x.r).join(' ');
    const L = lcsT(B, best); let i = 0, j = 0;
    while (i < B.length || j < best.length) {
      if (i < B.length && j < best.length && B[i].n === best[j].n) { i++; j++; continue; }
      const si = i, sj = j;
      while ((i < B.length || j < best.length) && !(i < B.length && j < best.length && B[i].n === best[j].n)) { if (j >= best.length || (i < B.length && L[i + 1][j] >= L[i][j + 1])) i++; else j++; }
      r.diffs.push(B.slice(si, i).map(x => x.r).join(' ') + ' ⇐⇒ ' + best.slice(sj, j).map(x => x.r).join(' '));
    }
  }
  res.push(r);
});
fs.writeFileSync(process.argv[4], JSON.stringify(res, null, 1));
console.log('found', res.filter(r => r.w).length, 'of', res.length, ' exact', res.filter(r => r.w && !r.diffs.length).length);
for (const r of res) if (!r.w || r.diffs.length) console.log(r.v, r.score, r.diffs.join(' ; ') || 'NOT FOUND');
