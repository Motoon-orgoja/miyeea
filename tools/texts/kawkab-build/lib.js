// shared helpers: Arabic normalisation, tokenising (joins detached و/ف), fuzzy word-window search with diff
const H = /[\u064B-\u0652\u0670\u0640\u06E1]/g;
const norm = w => w.replace(H, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');
// looser key used to decide whether a difference is only orthographic (hamza seats, long vowels written for metre, etc.)
const loose = w => norm(w).replace(/[ءؤئ]/g, '').replace(/ا/g, '').replace(/^ال/, 'ل').replace(/[وي]$/, '').replace(/ه$/, '');
function toks(s) { const raw = s.split(/\s+/).map(o => o.replace(/[^\u0621-\u0652\u0670\u0640\u06E1]/g, '')).filter(o => norm(o));
  const out = []; for (let i = 0; i < raw.length; i++) { let o = raw[i];
    if (/^[وف][\u064B-\u0652]*$/.test(o) && i + 1 < raw.length) { o = o + raw[++i]; }
    out.push({ o, n: norm(o) }); } return out; }
function index(text) { const T = toks(text), ix = new Map(); T.forEach((t, i) => { if (!ix.has(t.n)) ix.set(t.n, []); ix.get(t.n).push(i); }); return { T, ix }; }
function lcs(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const pairs = []; let i = 0, j = 0; while (i < m && j < n) { if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
  return pairs; }
// best window for query tokens q in source; returns {score, pos, len, diffs:[[baseWords, srcWords]], words}
function find(src, q) { const qn = q.map(t => t.n), cand = new Set();
  qn.forEach((w, k) => { const ps = src.ix.get(w); if (ps && ps.length < 600) ps.forEach(p => cand.add(Math.max(0, p - k))); });
  let best = { score: -1 };
  for (const s0 of cand) for (let d = -2; d <= 2; d++) { const s = s0 + d; if (s < 0) continue;
    const W = src.T.slice(s, s + qn.length + 2), pairs = lcs(qn, W.map(t => t.n)); if (!pairs.length) continue;
    const sc = pairs.length, span = pairs[pairs.length - 1][1] - pairs[0][1];
    if (sc > best.score || (sc === best.score && span < best.span)) best = { score: sc, span, pos: s, W, pairs }; }
  if (best.score < 1) return { score: 0, diffs: [], words: [] };
  // build diffs including leading/trailing gaps (clipped to the hemistich length)
  const { W, pairs } = best, diffs = []; let pi = -1, pj = pairs[0][1] - Math.min(pairs[0][0], pairs[0][1]) - 1;
  const ends = [...pairs, [qn.length, Math.min(W.length, pairs[pairs.length - 1][1] + (qn.length - pairs[pairs.length - 1][0]))]];
  for (const [i, j] of ends) { const bw = q.slice(pi + 1, i).map(t => t.o), sw = W.slice(pj + 1, j).map(t => t.o); if (bw.length || sw.length) diffs.push([bw, sw]); pi = i; pj = j; }
  const startJ = Math.max(0, pairs[0][1] - pairs[0][0]);
  return { score: best.score, pos: best.pos, diffs, words: W.slice(startJ, startJ + qn.length + 1),
    aligned: Object.fromEntries(pairs.map(([i, j]) => [i, W[j].o])), lastPos: best.pos + pairs[pairs.length - 1][1], lastQ: pairs[pairs.length - 1][0] }; }
module.exports = { norm, loose, toks, index, find, H };
