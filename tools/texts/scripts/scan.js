// Rough Arabic prosody scanner for fully vocalized verse files («a | b» lines).
// Converts each hemistich into an arud string (1 = moving letter, 0 = quiescent letter) and tests it against a meter regex.
// Ambiguous points (ishba' of pronoun haa / mim al-jam', end of the first hemistich) are tried both ways.
// usage: node scan.js <file.txt> <tawil|rajaz|basit|kamil|wafir> [-v]
const fs = require('fs');
const [file, meter, verbose] = process.argv.slice(2);
const DEBUG = process.env.SCANV ? +process.env.SCANV : 0;
const F = '(?:11010|1101)', M = '(?:1101010|110110|110101)';
const RJ = '(?:1101010|110110|1001010|100110|111010|11110)'; // mustaf'ilun + khabn/tayy/khabl, and the qat'/mudhayyal-free endings
const METERS = {
  tawil: [`^${F}${M}${F}(?:110110|1101010|11010|110101)$`, `^${F}${M}${F}(?:110110|1101010|11010|1101)0?$`],
  rajaz: [`^${RJ}${RJ}(?:${RJ}|11010|1010)$`, `^${RJ}${RJ}(?:${RJ}|11010|1010)$`],
};
const [RA, RB] = METERS[meter].map(r => new RegExp(r));
const VOW = 'َُِ', TAN = 'ًٌٍ', SUK = 'ْ', SH = 'ّ', MARKS = /[ًٌٍَُِّْٰ]/;
const HIDDEN = [[/ذَلِكَ/g, 'ذَالِكَ'], [/ذَلِكُمْ/g, 'ذَالِكُمْ'], [/هَذَا/g, 'هَاذَا'], [/هَذِهِ/g, 'هَاذِهِ'], [/هَذِي/g, 'هَاذِي'], [/لَكِنْ/g, 'لَاكِنْ'], [/لَكِنَّ/g, 'لَاكِنَّ'],
  [/لَّهِ/g, 'لَّاهِ'], [/لَّهُ/g, 'لَّاهُ'], [/لَّهَ/g, 'لَّاهَ'], [/أُولَئِكَ/g, 'أُلَائِكَ'], [/أُولَاتِ/g, 'أُلَاتِ'], [/أُولَئِكُمْ/g, 'أُلَائِكُمْ'], [/أُولُو/g, 'أُلُو'], [/أُولِي/g, 'أُلِي'], [/طَهَ/g, 'طَاهَ'], [/الرَّحْمَنِ/g, 'الرَّحْمَانِ'], [/إِلَهَ/g, 'إِلَاهَ'], [/إِلَهِ/g, 'إِلَاهِ'], [/إِلَهُ/g, 'إِلَاهُ']];
// a word -> list of units {c, v} where v in '1','0','sh'(shadda+vowel)...
function units(w) {
  const u = [];
  for (const ch of w.replace(/ـ/g, '')) { if (MARKS.test(ch)) { if (u.length) u[u.length - 1].m += ch; } else if (/[ء-يٱ]/.test(ch)) u.push({ c: ch, m: '' }); }
  return u;
}
function scanHem(text, alts) {
  // returns list of possible 1/0 strings
  for (const [a, b] of HIDDEN) text = text.replace(a, b);
  text = text.replace(/اً/g, 'ًا');
  const words = text.split(/\s+/).filter(Boolean).map(units).filter(x => x.length);
  let outs = [''];
  const isWasl = (w) => w && (w[0].c === 'ٱ' || (w[0].c === 'ا' && !w[0].m && w[1] && (/[ّْ]/.test(w[1].m) || (w[1].c === 'ل' && (!w[1].m || /ْ/.test(w[1].m))))));
  words.forEach((w, wi) => {
    const next = words[wi + 1], waslNext = isWasl(next), first = wi === 0, last = wi === words.length - 1;
    let seq = []; // array of tokens; each token is a string or a choice array
    w.forEach((x, i) => {
      const m = x.m, c = x.c, prev = w[i - 1], nx = w[i + 1];
      if (i === 0 && isWasl(w) && !first) return; // wasl alif dropped
      if (i === 0 && isWasl(w) && first) { seq.push(w[1] && w[1].c === 'ل' && w[2] && /[أإء]/.test(w[2].c) ? ['1', ''] : '1'); return; }
      // alif after a prefix (وَال / فَال / بِال / كَال / وَاسْ…): wasl
      if (c === 'ا' && !m && i > 0 && i <= 2 && nx && (/[ّْ]/.test(nx.m) || (nx.c === 'ل' && !nx.m)) && w.slice(0, i).every(p => /^[وفبكلت]$/.test(p.c))) return;
      // lam of the article before a sun letter
      if (c === 'ل' && !m && prev && prev.c === 'ا' && nx && /ّ/.test(nx.m)) return;
      if (c === 'ل' && !m && i === 0 && nx && /ّ/.test(nx.m)) return;
      // lil- (لِل + shadda)
      if (c === 'ل' && !m && prev && prev.c === 'ل' && nx && /ّ/.test(nx.m)) return;
      if (c === 'ل' && !m && prev && prev.c === 'ا' && (i === 1 || (i <= 3 && w.slice(0, i - 1).every(p => /^[وفبكل]$/.test(p.c))))) { seq.push(nx && /[أإء]/.test(nx.c) ? ['0', ''] : '0'); return; }
      if (c === 'ل' && !m && prev && prev.c === 'ل' && i <= 2) { seq.push(nx && /[أإء]/.test(nx.c) ? ['0', ''] : '0'); return; }
      // alif / alif maqsura after tanween fath: not pronounced
      if (/[اى]/.test(c) && !m && prev && /ً/.test(prev.m)) return;
      if (/ّ/.test(m)) { seq.push('0'); }
      if (/[ًٌٍ]/.test(m)) { seq.push('1'); if (last) seq.push('0'); else seq.push(waslNext ? '1' : '0'); return; }
      if (/[َُِ]/.test(m)) {
        // pronoun haa / mim al-jam' at word end after a moving letter: optional ishba'
        if (i === w.length - 1 && !last && !waslNext && ((c === 'ه' && prev && /[َُِ]/.test(prev.m) && w.length > 1) || (c === 'م' && /ُ/.test(m) && prev && prev.c === 'ه'))) { seq.push('1'); seq.push(['', '0']); return; }
        seq.push('1'); if (/ٰ/.test(m)) seq.push('0'); return;
      }
      if (/ْ/.test(m)) { if (i === w.length - 1 && waslNext) seq.push('1'); else seq.push('0'); return; }
      // unmarked letters
      if (/[اىآ]/.test(c) || ((c === 'و' || c === 'ي') && prev && ((c === 'و' && /ُ/.test(prev.m)) || (c === 'ي' && /ِ/.test(prev.m))) || (c === 'و' && prev && /ُ/.test(prev.m)))) {
        if (c === 'آ') { seq.push('1'); seq.push('0'); return; }
        if (c === 'ا' && prev && prev.c === 'و' && i === w.length - 1 && i > 1) return; // alif al-wiqaya
        const lastish = i === w.length - 1 || (i === w.length - 2 && c === 'و' && w[i + 1].c === 'ا' && !w[i + 1].m);
        if (lastish && waslNext) return; // long vowel shortened before wasl
        if (c === 'ا' && !prev) { seq.push('1'); return; }
        seq.push('0'); return;
      }
      if (c === 'ي' && prev && /َ/.test(prev.m) && i === w.length - 1) { seq.push(waslNext ? '1' : '0'); return; } // dual/diphthong end
      seq.push('?' + c);
    });
    const nouts = [];
    for (const o of outs) {
      let parts = [o];
      for (const t of seq) { if (Array.isArray(t)) parts = parts.flatMap(p => t.map(x => p + x)); else parts = parts.map(p => p + t); }
      nouts.push(...parts);
    }
    outs = nouts.slice(0, 64);
  });
  return outs;
}
const lines = fs.readFileSync(file, 'utf8').split('\n');
let v = 0, bad = 0;
for (const l of lines) {
  if (!l.includes(' | ')) continue; v++;
  const [a, b] = l.split(' | ');
  if (/ـ$/.test(a.trim()) && /^ـ/.test(b.trim())) { // a word split across the hemistichs: scan the whole verse
    const all = scanHem(a.trim().replace(/ـ$/, '') + b.trim().replace(/^ـ/, '')).map(x => /1$/.test(x) ? x + '0' : x);
    const R2 = new RegExp(RA.source.slice(0, -1) + RB.source.slice(1)); const ok = all.some(x => R2.test(x));
    if (!ok) bad++; if (!ok || verbose) console.log(v, ok ? 'ok (joined)' : 'BAD-JOINED ' + all[0], '\n   ' + l); continue; }
  const sa = scanHem(a).flatMap(s => [s, s + '0']), sb = scanHem(b).map(s => /1$/.test(s) ? s + '0' : s);
  const okA = sa.some(s => RA.test(s)), okB = sb.some(s => RB.test(s));
  if (!okA || !okB || verbose) { if (!okA || !okB) bad++; console.log(v, okA ? 'ok' : 'BAD-A ' + [...new Set(sa)].slice(0, 2).join('/'), okB ? 'ok' : 'BAD-B ' + [...new Set(sb)].slice(0, 2).join('/'), '\n   ' + l); }
}
console.log('verses', v, 'not scanning', bad);
