// Rajaz scanner for a vocalized hemistich. scan(h) -> {pat, ok, unk}; pat uses '-' long, 'v' short, '?' either
// (a final pronoun «ـهُ/ـهِ» between vowels, which verse may lengthen by silah).
const FATHA = 'َ', DAMMA = 'ُ', KASRA = 'ِ', SUKUN = 'ْ', SHADDA = 'ّ', FATHATAN = 'ً', DAMMATAN = 'ٌ', KASRATAN = 'ٍ', SMALLYA = 'ۦ';
const VOW = { [FATHA]: 'a', [DAMMA]: 'u', [KASRA]: 'i' }, TAN = { [FATHATAN]: 'a', [DAMMATAN]: 'u', [KASRATAN]: 'i' };
// words whose long vowel is not written (no dagger alif in the text): spell the long vowel out for scanning only
const FIX = [[/^(فَ|وَ|بِ|لِ)?اللَّه/, '$1الْلَاه'], [/^لِلَّه/, 'لِلْلَاه'], [/هَذ/, 'هَاذ'], [/لَكِن/, 'لَاكِن'], [/ذَلِك/, 'ذَالِك'], [/هَكَذ/, 'هَاكَذ'],
  [/طَهَ/, 'طَاهَا'], [/^إِلَه/, 'إِلَاه'], [/^الرَّحْمَن/, 'الرَّحْمَان'], [/هَؤُلَاء/, 'هَاؤُلَاء'], [/^أُولَ/, 'أُلَ'], [/^أُولُو/, 'أُلُو'], [/^أُولِي/, 'أُلِي'],
  // added for alfiyyasuyuti: silent waw of «عمرو», Dawud, «أُوْلَا», madd letters written with sukun
  [/^((?:[وفبل][َِ])?عَمْر[ٌٍُِ])و$/, '$1'], [/دَاوُد/, 'دَاوُود'], [/^أُوْل/, 'أُل'], [/ِيْ/g, 'ِي'], [/ُوْ/g, 'ُو'],
  // prefix + article: the article alif is silent (كَالِاسْنَادِ، وَالَابَاءُ، فَالْ…)
  [/^([وفكبل][َِ]?)ا(?=لْ|ل.ّ|ل[َُِ]ا|ل[َُِ]آ)/, '$1'],
  // «بْنُ» after a word: hamzat al-wasl not written
  [/^(بْن)/, 'ا$1']];
function units(word) {
  const u = [];
  for (const ch of word) {
    if (ch === 'ـ' || ch === 'ٰ') continue;
    if (!u.length && (VOW[ch] || TAN[ch] || ch === SUKUN || ch === SHADDA)) continue;
    if (VOW[ch]) { u[u.length - 1].v = VOW[ch]; continue; }
    if (TAN[ch]) { u[u.length - 1].v = TAN[ch]; u[u.length - 1].tan = true; continue; }
    if (ch === SUKUN) { u[u.length - 1].sk = true; continue; }
    if (ch === SHADDA) { u[u.length - 1].sh = true; continue; }
    if (ch === SMALLYA) { u.push({ c: 'ي', v: '', madd: true }); continue; }
    if (ch === 'آ') { u.push({ c: 'ء', v: 'a' }); u.push({ c: 'ا', v: '' }); continue; }
    u.push({ c: ch, v: '' });
  }
  return u;
}
const u0v = w => ({ [FATHA]: 'a', [DAMMA]: 'u', [KASRA]: 'i' })[[...w][1]] || 'a';
function scan(h) {
  const words = h.trim().replace(/ّ([َُِ])/g, '$1ّ').split(/\s+/); // vowel before shadda, as in FIX
  const seq = [], unk = [];
  words.forEach((w0, wi) => {
    let w = w0; for (const [re, rep] of FIX) w = w.replace(re, rep);
    const u = units(w);
    if (u[0] && u[0].c === 'ا' && u[0].v && seq.length && seq[seq.length - 1] === 'C') u.shift(), seq.push(u0v(w)); // naql: «سَبْعٌ اَبْنَا»
    // silah of the plural mim: «هُمُ/كُمُ/تُمُ/هِمُ» before a consonant is read long
    if (/(هُ|كُ|تُ|هِ)مُ$/.test(w) && wi < words.length - 1 && !/^ا/.test(words[wi + 1])) u[u.length - 1].c = 'م', u.push({ c: 'و', v: '' });
    let start = 0;
    if (u[0] && u[0].c === 'ا' && !u[0].v && u[1] && u[1].c === 'ل' && u[1].v && !u[1].sh && u[2] && (u[2].c === 'ا' || u[2].c === 'آ')) { // naql into the article lam (الِاسْمَ، الَانْصَارِ): treated like a wasl, except after a silah written out («فَصْلُهُو»)
      start = 1;
      if (seq.length === 0) seq.push('C', 'a');
      else if (seq[seq.length - 1] === 'A' && !/(هُو|هِي)$/.test(words[wi - 1])) seq[seq.length - 1] = 'a';
    }
    else if (u[0] && u[0].c === 'ا' && !u[0].v) { // hamzat al-wasl
      start = 1;
      if (seq.length === 0) seq.push('C', 'a');
      else if (seq[seq.length - 1] === 'C') seq.push('i'); // helper vowel after a closed word end
      else if (seq[seq.length - 1] === 'A') seq[seq.length - 1] = 'a'; // long vowel shortened before a wasl
      if (u[1] && u[1].c === 'ل' && !u[1].v && !u[1].sk) { if (u[2] && u[2].sh) start = 2; else u[1].sk = true; }
    }
    for (let i = start; i < u.length; i++) {
      const x = u[i], prevV = seq[seq.length - 1], isLast = i === u.length - 1;
      if (x.madd) { if ('aui'.includes(prevV)) seq[seq.length - 1] = 'A'; continue; }
      if ((x.c === 'ا' || x.c === 'ى') && !x.v && !x.sk) {
        if (prevV === 'a') { seq[seq.length - 1] = 'A'; continue; }
        if (prevV === 'u' || prevV === 'i' || prevV === 'A' || prevV === 'C') continue; // plural alif, tanween alif, etc.
      }
      if (x.c === 'و' && !x.v && !x.sk && !x.sh && prevV === 'u') { seq[seq.length - 1] = 'A'; continue; }
      if (x.c === 'ي' && !x.v && !x.sk && !x.sh && prevV === 'i') { seq[seq.length - 1] = 'A'; continue; }
      if (x.c === 'ة' && !x.v) { seq.push('C'); continue; }
      if (x.sh) seq.push('C');
      seq.push('C');
      if (x.v && isLast && x.c === 'ه' && !x.tan && wi < words.length - 1 && (x.v === 'u' || x.v === 'i') && i > 0 && u[i - 1].v && !u[i - 1].sk) { seq.push('H'); continue; }
      if (x.v) { seq.push(x.v); if (x.tan) seq.push('C'); }
      else if (!x.sk && !isLast) unk.push(w0);
    }
  });
  const syl = [];
  for (let i = 0; i < seq.length; i++) {
    const s = seq[i];
    if (s === 'C') continue;
    let j = i + 1; while (j < seq.length && seq[j] === 'C') j++;
    const cc = j - i - 1, coda = j === seq.length ? cc >= 1 : cc >= 2;
    if (s === 'H') { syl.push(coda ? '-' : '?'); continue; }
    syl.push(s === 'A' || coda ? '-' : 'v');
  }
  if (syl.length) syl[syl.length - 1] = '-'; // hemistich-final syllable: anceps
  const pat = syl.join('');
  const F = '(?:--v-|v-v-|-vv-|vvv-)', re = new RegExp('^' + F + F + '(?:' + F + '|---|v--)$');
  let alts = [''];
  for (const c of pat) alts = c === '?' ? alts.flatMap(a => [a + 'v', a + '-']) : alts.map(a => a + c);
  return { pat, ok: alts.some(a => re.test(a)), unk };
}
module.exports = scan;
if (require.main === module) for (const h of process.argv.slice(2)) console.log(h, scan(h));
