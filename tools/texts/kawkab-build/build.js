// Builds tools/texts/kawkab.txt from base.json (ketabonline 102793) + collation decisions (see kawkab-sources.md)
const fs = require('fs'), path = require('path');
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'base.json'), 'utf8'));
// lexical readings adopted from the two check witnesses (S = السيناوني، E = الإتيوبي) — [verse, hemistich, from, to]
const VARIANTS = [
  [127, 'a', 'يَجْرِي', 'تَجْرِي'], [133, 'a', 'كَعَالِمٍ', 'كَعَامِرٍ'], [259, 'a', 'بِمَجَازٍ', 'بِالْمَجَازِ'],
  [591, 'a', 'شَمَلَهُ', 'شُمُولُهُ'], [599, 'a', 'وَلاِحْتِمَالِ', 'وَلاَ احْتِمَالُ'], [626, 'b', 'جَائِحُ', 'جَانِحُ'],
  [841, 'b', 'فَشَرْطُهُ', 'نَشْرِطُهُ'], [842, 'b', 'خَلَت', 'حَلَّت'], [1069, 'b', 'وَاجِدٍ', 'وَاحِدٍ'], [1274, 'a', 'وَالْعَبِيدْ', 'وَالْبَعِيدْ']];
// missing/partial harakat completed (unambiguous) — word → word, applied everywhere
const VOC = { 'في': 'فِي', 'وَفي': 'وَفِي', 'فيِ': 'فِي', 'بِازْديَادِ': 'بِازْدِيَادِ', 'الزَّمانِ': 'الزَّمَانِ', 'باِلذَّاتِ': 'بِالذَّاتِ', 'عنْ': 'عَنْ',
  'يُفصَّلُ': 'يُفَصَّلُ', 'علَى': 'عَلَى', 'فأَوْجِبْ': 'فَأَوْجِبْ', 'وَقيلَ': 'وَقِيلَ', 'وَالإبْهامَ': 'وَالإِبْهَامَ', 'الْمُسْتقْبَلاَ': 'الْمُسْتَقْبَلاَ',
  'كَذاَ': 'كَذَا', 'وَمَعنَى': 'وَمَعْنَى', 'وَلِلتَّأكِيدِ': 'وَلِلتَّأْكِيدِ', 'فِيهمَا': 'فِيهِمَا', 'باِعْتِبَارْ': 'بِاعْتِبَارْ', 'وَبَعْدَهاَ': 'وَبَعْدَهَا',
  'الَّذي': 'الَّذِي', 'بنَسْخٍ': 'بِنَسْخٍ', 'الصِّدقِ': 'الصِّدْقِ', 'وَالشَّهادَةِ': 'وَالشَّهَادَةِ', 'ذاَ': 'ذَا', 'يُضادَ': 'يُضَادَ', 'تَرتَّبَتْ': 'تَرَتَّبَتْ',
  'عَدمُ': 'عَدَمُ', 'استُمِعْ': 'اسْتُمِعْ', 'تَعيِين': 'تَعْيِين', 'وَاتِّفاقْ': 'وَاتِّفَاقْ', 'وَالْمُرتَضَى': 'وَالْمُرْتَضَى', 'مرَجَّحُ': 'مُرَجَّحُ',
  'فَالشَّرْعيُّ': 'فَالشَّرْعِيُّ', 'يَعْتقِدْ': 'يَعْتَقِدْ', 'يُقلِّدِ': 'يُقَلِّدِ', 'وَمعْهَا': 'وَمَعْهَا', 'الْمُكلَّفِ': 'الْمُكَلَّفِ', 'فإِنْ': 'فَإِنْ',
  'مِن': 'مِنْ', 'شَرْطُه': 'شَرْطُهُ', 'فَلْيَعْتَبِر': 'فَلْيَعْتَبِرْ', 'وَرَدُّه': 'وَرَدُّهُ', 'وَشَأْنُه': 'وَشَأْنُهُ' };
const log = { variants: 0, voc: {} };
for (const [n, h, a, b] of VARIANTS) { const v = base.find(x => x.n === n); if (!v[h].includes(a)) throw new Error('variant not found ' + n + h); v[h] = v[h].replace(a, b); log.variants++; }
for (const k of Object.keys(VOC)) VOC[k.normalize('NFC')] = VOC[k].normalize('NFC');
const fixWord = w0 => { const w = w0.normalize('NFC'); if (VOC[w]) { log.voc[w] = (log.voc[w] || 0) + 1; return VOC[w]; } return w0; };
const SEC = t => t.replace(/[:：]\s*$/, '').trim();
const lines = []; let pend = 'مُقَدِّمَةُ الْمُؤَلِّفِ'; // from the edition's own index («مقدمة المؤلف»)
for (const v of base) {
  if (v.sec) pend = v.n === 122 ? 'الْكِتَابُ الأَوَّلُ: فِي الْكِتَابِ وَمَبَاحِثِ الأَقْوَالِ' : SEC(v.sec);
  if (pend) { lines.push('## ' + pend); pend = null; }
  const [a, b] = [v.a, v.b].map(s => s.replace(/\s*\.\.\..*$/, '').split(/\s+/).map(fixWord).join(' ').trim());
  if (!a || !b || /[|]/.test(a + b)) throw new Error('bad verse ' + v.n);
  lines.push(a + ' | ' + b);
}
const bare = x => x.replace(/[ً-ْ]/g, '').replace(/s+/g, ' ').trim();
for (let i = 0; i < lines.length; i++) { const b = bare(lines[i]);
  if (b === '## مسائل في العقائد') lines[i] = '## مَسَائِلُ فِي الْعَقَائِدِ';
  if (b.startsWith('## الكتاب السابع')) lines[i] = '## الْكِتَابُ السَّابِعُ: فِي الاِجْتِهَادِ'; }
fs.writeFileSync(path.join(__dirname, '..', 'kawkab.txt'), lines.join('\n') + '\n');
console.log('verses', base.length, 'headings', lines.filter(l => l.startsWith('##')).length, JSON.stringify(log));
