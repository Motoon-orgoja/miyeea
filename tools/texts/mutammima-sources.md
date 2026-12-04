# Texts report: متممة الآجرومية (`mutammima.json`)

Author: أبو عبد الله محمد بن محمد بن عبد الرحمن الرعيني الحطاب (ت ٩٥٤هـ). The work is prose: chapters and paragraphs, no verses
(the author's verse quotations stay inside the paragraphs, hemistichs separated by «…»).

## Sources
- **Base (wording and vocalization): the Sallum print.** «متممة الآجرومية»، اعتنى بها علي بن عبد الله السلوم، دار الصميعي، الرياض، ط١ ١٤٣٣هـ.
  It is fully vocalized. Scan: https://archive.org/details/4921pdf. Raw copy: `raw/mutammima/archive-4921-sallum/sallum.pdf`.
  The matn is on printed pp. 9–95. PDF page index = printed page.
- **There is no digital vocalized text of the matn.** The only digital text is Shamela 4234, and its re-exports (OpenITI, turath.io, archive.org Word/Htm) are not independent.
  It is unvocalized (about 9% of letters marked), it has an anonymous introduction, and it contains typos and editorial additions.
  ketabonline, ar.wikisource (a manuscript scan with no text) and alukah (video lectures) have nothing usable as text.
- **Second, independent source for the wording check:** Shamela 4234 «متممة الأجرومية», https://shamela.ws/book/4234. Raw pages: `raw/mutammima/shamela4234/p1..p54.html`.
- **Manuscript scan (for visual spot checks only):** ar.wikisource «فهرس:متممة الآجرومية ع.pdf», raw `raw/mutammima/wikisource-pdf/`.

## Method
1. **Double keying of the print.** Each page was rendered at 300 dpi (top and bottom halves) and transcribed letter by letter and mark by mark twice, by two independent passes. The brief is `raw/mutammima/sallum-keying-brief.txt`. Nothing was "corrected" at this stage. Doubtful readings were flagged with `[?]`.
   The outputs are `raw/mutammima/sallum-keyA/p009..p095.txt` and `sallum-keyB/…`.
2. **Script diff of the two keyings** (`scripts/m1-keydiff.js`). This is a per-page LCS over tokens, with the same orthographic normalization (`scripts/m-norm.js`) applied to both.
   - About 19,100 tokens; 414 disagreement groups, so agreement was about 97.5% at token level before adjudication. The groups are in `keydiff.txt`.
   - Every group was **adjudicated on the page image** (`adjudication/adj-out-*.tsv`, brief in `adjudication/`): A 164, B 223, a third reading 27.
   - `scripts/m4-merge.js` builds `sallum-merged.txt`: key A, with each group replaced by its decision. It checks that every group id matches.
   - Of the 402 tokens flagged `[?]`, 235 were read identically by both keyings (`doubt-agreed.txt`). Most concern a mark the print leaves out, which step 4 then completes.
3. **Wording collation with Shamela 4234** (`scripts/m3-shamela.js`, `shamela-diff.txt`).
   - Whole-text Myers diff on the skeleton (harakat removed; alif, ya and ta marbuta unified), Qur'an quotations excluded. Sallum 10,864 words, Shamela 10,267 words, 883 groups.
   - Shamela is a different and careless recension. It has an anonymous introduction instead of «وَبِهِ عَوْنِي»; it lacks «الْمُرَكَّبُ» in the first definition (the manuscript and the print both have it); it drops many short words and phrases («رَبِّ الْعَالَمِينَ»، «الْكُتُبِ»، «ثَلَاثَةُ أَنْوَاعٍ»، «جَاءَ لِمَعْنًى»، «عَلَيْهِ»…); it has variants such as إذا/إنْ, التأكيد/التوكيد, يعرف/ويعرف; it has typos (لفضا، فيهان، يقمْن، غاءب…); and it adds «(n) سورة …» references and completed half-verses.
   - The groups were read to look for keying errors that both keyings might share. Where Shamela differs in wording, the print was kept.
4. **Build** (`scripts/m5-build.js`). Every change is logged in `build-log.tsv` with its page.
   - Joins continued lines.
   - Drops the editor's square brackets but keeps their words (38 places, listed below).
   - m-norm (429 words): fatha on a lam before a madd alif, إِلَّا, the name اللَّه.
   - The house style shared with the other texts (`aqida-tools/harakat.js` styl, 430 words): sukun on the article lam before a moon letter, no mark on it before a sun letter, tanween before alif, no sukun on madd letters, no mark on hamzat al-wasl.
   - The completion rules (`scripts/m-rules.js`), listed below.
   - The word-level table `post-fixes.tsv`: 166 completions (C) and 53 misprint corrections (E).
   - The Qur'an from the Mushaf, then paragraphs and chapters.

## Structure and count
- **29 chapters, 684 paragraphs (8–40 words each), 12,270 words** (10,933 outside the Qur'an), 343 Qur'anic quotations.
- The chapters are the print's own «بَابُ …» headings. The text before «بَابُ الْإِعْرَابِ وَالْبِنَاءِ» has no heading in the print; it got the title «بَابُ الْكَلَامِ», as in `ajurrumiyya.json`.
  The print's own «فَصْلٌ» headings (18 of them, one of them «فَصْلٌ فِي بَيَانِ الِاسْمِ الْمَوْصُولِ…») are not chapters: «فَصْلٌ:» is written at the start of the paragraph that follows, as in `akhdari.json`. This is why «بَابُ مَعْرِفَةِ عَلَامَاتِ الْإِعْرَابِ» (94 paragraphs) and «بَابُ الْعَوَامِلِ الدَّاخِلَةِ عَلَى الْمُبْتَدَأِ وَالْخَبَرِ» (116 paragraphs) are long.
  «بَابُ الْعَطْفِ» is an editorial heading in brackets in the print; it is kept as a chapter.
- `basmala`: «بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، وَبِهِ عَوْنِي», as in the print, with its marks completed.
- Paragraphs follow the print's paragraphs. Short lines (such as list items, or anything ending in «:») are joined to the next. A paragraph longer than 40 words is cut at «.», then «؛», then «،», never inside ﴿﴾ or «», and never just before «نَحْوُ:». Nothing was added or dropped.
- **Removed:** the running heads, the page numbers, the footnotes and their reference numbers, the end ornament, the colophon «تمت بحمد الله تعالى», and one ۝ inside a quotation of 70:6–7.
- **Qur'an:** 342 pieces were replaced by the Mushaf text (tanzil quran-simple; Hafs; marks only, since the wording is matched by skeleton), mapped in `quran-map.tsv`.
  - Not found: «يَا حَسْرَتَىٰ» (39:56), kept as printed.
  - Two variant readings introduced by «وَقُرِئَ:» keep the print's own vowels inside ﴿﴾: «وَلَاتَ حِينُ مَنَاصٍ» and «رَبِّ السِّجْنُ».
  - Non-Hafs readings quoted in plain parentheses, e.g. (سَلَاسِلًا وَأَغْلَالًا), (قَوَارِيرًا قَوَارِيرًا), are left as the print has them.
  - «دَاوُدَ» on p. 38 was written «دَاوُودَ», as on p. 55 of the same print and in the Mushaf text.

## Harakat completeness
The print is fully vocalized, but in the printer's style: it often leaves out the sukun of the article lam, the shadda of the sun letter, the fatha before a madd alif or an alif maqsura, the vowel of a prefix (و، ف، ب، ل), and so on.
After the build, **every word outside the Qur'an carries a mark on every letter that needs one: 0 incomplete words out of 10,933** (checker: `scripts/m-check.js`; result in `incomplete-final.txt`).
Completions, each counted in `build-log.tsv`:
| Rule | Count | Example |
|---|---|---|
| R2 shadda on the sun letter after ال | 19 | وَاللامِ → وَاللَّامِ |
| R3 fatha before final ى | 56 | إِلى → إِلَى، تَعَالى → تَعَالَى |
| R4 fatha before a madd alif | 48 | كَما → كَمَا |
| R5 fixed words | 108 | أَو → أَوْ، هُو → هُوَ، التِي → الَّتِي |
| R6 sukun on و/ي after fatha | 31 | أَيضًا → أَيْضًا |
| R7 kasra on the article lam before hamzat al-wasl | 55 | الاسْمِ → الِاسْمِ |
| R8 vowel of a bare one-letter prefix (و; ف before أ/إ; ب/ل before the article) | 43 | وغُلَامِ → وَغُلَامِ، وَبالتَّنْوِينِ → وَبِالتَّنْوِينِ |
| post-fixes C (one possible reading, checked in context) | 166 | إِليْهِ → إِلَيْهِ، بِشَرطِ → بِشَرْطِ، عَبْدَالله → عَبْدَ اللَّهِ، محَلًا → مَحَلًّا |

## Misprints corrected (post-fixes E, 53; all listed in `post-fixes.tsv` / `build-log.tsv`)
- **The mafʿūl pattern with damma on the mim** (14): الْمُرْفُوعُ، الْمُنْصُوبُ، الْمُجْرُورُ، الْمُخْفُوضِ، الْمُفْعُولِ، الْمُوصُولِ، الْمُبْدُوءِ، الْمُسْبُوقَةُ، الْمُخْتُومُ، مُضْرُوبٌ، مُقْصُورًا… all became مَفْعُول.
  In this font the sukun of the article lam is stacked over the mim's fatha. On the image a sukun+fatha (one ring on a stroke) is easy to tell from a sukun+damma (two loops). Even so, the print does have real damma misprints (e.g. «مُقْصُورًا», which has no article).
  The same goes for الْمُعْرِفَةُ، الْمُصْدَرِيَّةُ، الْمُعِيَّةِ، الْمُزْجِيّ → الْمَ….
- **Others:**
  - أَومِنْ → أَوْ مِنْ (twice); لَمَّ يُسَمَّ → لَمْ يُسَمَّ (heading)
  - بَالْهَاءِ، بَزَيْدٍ، بَالْمُفْرَدِ، بَ «أَجْمَعِينَ» → بِ
  - لَاخْتِلَافِ، لَاسْتِغْرَاقِ، لَاثْنَيْنِ → لِا… (lam before wasl)
  - الْكَعَبَةِ → الْكَعْبَةِ; بِالْمُدِّ → بِالْمَدِّ; النَّونِ → النُّونِ; الْجِيْشُ → الْجَيْشُ; الْفْعِلَ → الْفِعْلَ; الْجُارُّ → الْجَارُّ; يَتْصِلْ → يَتَّصِلْ
  - مُحَمْدٌ → مُحَمَّدٌ; الزَمَهْ → الْزَمْهُ; فَتىءَ → فَتِئَ; سَيْبِويْهِ → سِيبَوَيْهِ; ضْربِي → ضَرْبِي; وَإِذْنْ → وَإِذَنْ; بِتَوْابِعِهِ → بِتَوَابِعِهِ; قَوْارِيرًا → قَوَارِيرًا
  - مَبْنِىٌّ → مَبْنِيٌّ; اسْلَمِى → اسْلَمِي; فَمَبْنِيِّةٌ → فَمَبْنِيَّةٌ; وَمَعْنَوْيٌّ → وَمَعْنَوِيٌّ; وَلِذلِكِ → وَلِذَلِكَ; لَكِنَ → لَكِنْ
  - الْمُبدُوءِ → الْمَبْدُوءِ; وَالْمُجْرورِ → وَالْمَجْرُورِ
- A sukun on the article lam before a sun letter (الْدَّعَوَاتِ، الْتَّمْيِيزُ…) was removed by the house-style pass.

## Editorial brackets of the print (words kept, brackets dropped: 38)
These are the editor's additions (from the manuscripts): مُذَكَّرٍ، «اضْرِبَا»، ثُبُوتُ ×2، الْمُذَكَّرِ، الْمُذَكَّرِ السَّالِمِ، وَ«وَابِلُونَ»، مُضَارِعٍ، هِيَ الْعِلَّةُ الْأُولَى، لِلتَّعْرِيفِ، الِاسْمَ، «وَضَرَبَتَا»، يَنْقَسِمُ، لَا تَدْخُلُ، قَدْ، حَقِيقِيَّ التَّأْنِيثِ، وَقَامَ الْهُنُودُ، مُتَّصِلٍ بِهَا، أَوْ جَارًّا وَمَجْرُورًا، النَّافِيَةُ، لَا، وَجَبَ، (the first hemistich) فَقُلْتُ أَجِرْنِي أَبَا خَالِدٍ… وَإِلَّا، حُكْمُهُ، لِجَوَازِ نَصْبِ الْمَفْعُولِ لَهُ أُمُورٌ ثَلَاثَةٌ، قَبْلَهُ، فِي الْمُسْتَثْنَى الْمُتَّصِلِ، غَالِبًا، نَحْوُ، إِمَّا جَوَازًا أَوْ وُجُوبًا، مَا تُضْمَرُ «أَنْ» بَعْدَهُ جَوَازًا، بَعْدَهَا، فِي غَابِرِ الْأَزْمَانِ، فِي، بَابُ الْعَطْفِ، مِنْ كُلٍّ، أَحَدِ، بِهِ.

## مواضع للتأكد
1. **The 38 bracketed additions above.** They are in the text because they complete the sense. If the app should carry only the author's words without the editor's additions, they are easy to remove: grep `^bracket` in `build-log.tsv`.
2. **The stacked «الْمَ/الْمُ» glyph.** All words of the mafʿūl/مَفْعِل patterns were checked by script. Other words of the shape الْمُ… were scanned by eye (291 forms), but a damma/fatha confusion on a rarer word cannot be fully ruled out.
3. **Missing shadda that the checker cannot see.** A letter carrying a vowel but lacking a shadda looks "complete" (e.g. «الْمُطَوَلَاتِ» and «مَحَلًا» were found by eye and corrected). Others of this kind may remain.
4. **Verse orthography left as printed:** «يَا بْنَ أُمِّي»، «يَا بْنَةَ عَمَّا» (normally written يَا ابْنَ), the pause forms «زَيْدْ / بِزَيْدْ» in بَابُ الْوَقْفِ, and «اللَّ… هُ» (a word split across the hemistichs).
5. **The two «وَقُرِئَ» readings and «يَا حَسْرَتَىٰ»** keep the print's marks; the rest of the Qur'an is in the Hafs Mushaf text.
6. **The 235 `[?]` tokens that both keyings read alike** (`raw/mutammima/doubt-agreed.txt`). Most are marks the print leaves out and the rules complete; a page-image check of the rest would make the text final.

## Files
`mutammima.json`, `mutammima.meta.json`. Under `raw/mutammima/`: `sallum-keyA/`, `sallum-keyB/`, `keydiff*.txt`, `adjudication/`, `sallum-merged.txt`, `shamela-diff.txt`, `manual-fixes.tsv`, `post-fixes.tsv`, `build-log.tsv`, `quran-map.tsv`, `incomplete-final.txt`, `doubt-agreed.txt`, `scripts/` (m-norm, m-check, m-rules, myers, m1-keydiff, m2-classify, m3-shamela, m4-merge, m5-stats, m5-build).
