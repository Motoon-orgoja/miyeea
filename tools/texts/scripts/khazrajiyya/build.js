// Builds tools/texts/khazrajiyya.txt from raw/khazrajiyya/base-raw.txt (output of parse-base.js).
// Wording changes and mark corrections are listed in FIX with their reason (see khazrajiyya-sources.md).
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '../..', p);
const HEAD = { 'المقدمة': 'الْمُقَدِّمَةُ', 'ألقاب الأبيات': 'أَلْقَابُ الْأَبْيَاتِ', 'الزحاف المنفرد': 'الزِّحَافُ الْمُنْفَرِدُ', 'الزحاف المزدوج': 'الزِّحَافُ الْمُزْدَوَجُ',
  'المعاقبة والمراقبة والمكانفة': 'الْمُعَاقَبَةُ وَالْمُرَاقَبَةُ وَالْمُكَانَفَةُ', 'علل الأجزاء': 'عِلَلُ الْأَجْزَاءِ', 'ما أجري من العلل مجرى الزحاف': 'مَا أُجْرِيَ مِنَ الْعِلَلِ مَجْرَى الزِّحَافِ',
  'الطويل': 'الطَّوِيلُ', 'المديد': 'الْمَدِيدُ', 'البسيط': 'الْبَسِيطُ', 'الوافر': 'الْوَافِرُ', 'الكامل': 'الْكَامِلُ', 'الهزج': 'الْهَزَجُ', 'الرجز': 'الرَّجَزُ',
  'الرمل': 'الرَّمَلُ', 'السريع': 'السَّرِيعُ', 'المنسرح': 'الْمُنْسَرِحُ', 'الخفيف': 'الْخَفِيفُ', 'المضارع': 'الْمُضَارِعُ', 'المقتضب': 'الْمُقْتَضَبُ', 'المجتث': 'الْمُجْتَثُّ',
  'المتقارب': 'الْمُتَقَارِبُ', 'القوافي والعيوب': 'الْقَوَافِي وَالْعُيُوبُ', 'الخاتمة': 'الْخَاتِمَةُ' };
// [verse, from, to, reason]
const FIX = [
  [9, 'فَما', 'فَمَا', 'missing fatha'],
  [11, 'سِتِّةٍ', 'سِتَّةٍ', 'kasra before taa marbuta (typo)'],
  [13, 'عَلَى اِسْتِوَا', 'عَلَى اسْتِوَا', 'kasra on hamzat al-wasl inside the verse'],
  [14, 'الْعَجْزِ', 'الْعَجُزِ', 'meter needs ʿajuz (the standard term العَجُز); with ʿajz the second hemistich does not scan'],
  [18, 'حَرْفَي', 'حَرْفَيِ', 'dual in construct before hamzat al-wasl takes kasra'],
  [25, 'فالْمُعَاقَبَةُ', 'فَالْمُعَاقَبَةُ', 'missing fatha'],
  [27, '«بَرِيٌّ» مَتَى يُفْقَدْ', 'بَرِيءٌ مَتَى تُفْقَدْ', 'Damamini + ketabonline 19428: «بريء متى تفقد» (بريء is the technical term)'],
  [36, 'وَاقْطِعَنْ', 'وَاقْطِفَنْ', 'Damamini + 19428: القطف is the subject of the verse; the base kasra on ط belongs to اقطِف'],
  [49, 'وَلأَلْقَابٍ', 'وَلِأَلْقَابٍ', 'missing kasra on the lam'],
  [53, 'بِجُودِ كُلَيْبًا', 'بِجُودِ كُلَيْبٍ', 'Damamini (كليبٍ) + 19428'],
  [59, 'لأَنْتَ', 'لَأَنْتَ', 'missing fatha on lam al-ibtida'],
  [73, 'أَتى', 'أَتَى', 'missing fatha'],
  [75, 'لاِبْنِ', 'لِابْنِ', 'kasra written on the alif instead of the lam'],
  [77, 'هِيَ» الْهُدَى', 'هِي» الْهُدَى', 'with هِيَ the second hemistich has one moving letter too many; هِي (long ī shortened before the wasl) scans'],
  [85, 'الرَّوِ | يُّ', 'الرَّوِـ | ـيُّ', 'word split across the hemistichs: tatweel added as elsewhere in the file'],
  [86, 'حَرَّ | كُوهُ', 'حَرَّـ | ـكُوهُ', 'same'],
  [96, 'عَبْدُاللَّهِ', 'عَبْدُ اللَّهِ', 'missing space'],
];
// canonical mark order: shadda before the vowel
const canon = t => t.replace(/([ًٌٍَُِْ])ّ/g, 'ّ$1');
FIX.forEach(f => { f[1] = canon(f[1]); f[2] = canon(f[2]); });
const lines = canon(fs.readFileSync(R('raw/khazrajiyya/base-raw.txt'), 'utf8')).split('\n').filter(Boolean);
const out = []; let v = 0; const used = new Set();
for (let l of lines) {
  if (l.startsWith('## ')) { const h = l.slice(3); if (/بسم/.test(h)) continue; if (!HEAD[h]) throw new Error('heading ' + h); out.push('## ' + HEAD[h]); continue; }
  v++;
  FIX.forEach((f, i) => { if (f[0] === v) { if (!l.includes(f[1])) throw new Error('fix not found ' + f); l = l.replace(f[1], f[2]); used.add(i); } });
  l = l.replace(/[«»،:.؛]/g, '')
    .replace(/اً/g, 'ًا') // tanween before the alif, as in most texts of the app
    .replace(/ِيْ/g, 'ِي').replace(/ُوْ/g, 'ُو') // sukun on madd letters (Mauritanian writing habit) dropped
    .replace(/\s+/g, ' ').replace(/(^| )([وف]َ) (?=[^|])/g, '$1$2') // «وَ «رِدْفًا»» -> وَرِدْفًا
    .replace(/ \| /, ' | ').trim();
  out.push(l);
}
if (used.size !== FIX.length) throw new Error('unused fix');
fs.writeFileSync(R('khazrajiyya.txt'), out.join('\n') + '\n');
console.log('verses', v);
