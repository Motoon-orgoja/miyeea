# Texts report: أم البراهين (العقيدة الصغرى / السنوسية) (`sanusiyya.json`)

Author: أبو عبد الله محمد بن يوسف السنوسي الحسني (ت ٨٩٥هـ). The work is prose: paragraphs only, no verses.

## Sources
- **Base for wording and vocalization: a vocalized print.**
  The scan is archive.org `ummalbarahin_201908` «متن أم البراهين – السنوسية – العقيدة الصغرى»: https://archive.org/details/ummalbarahin_201908
  It holds pp. 177–188 of a printed anthology. p. 177 is the half-title «متن السَّنُوسِيَّة «أمّ البراهين – العقيدة الصُّغرى» للإمام محمد بن يوسف السنوسي الحسني»; the matn runs pp. 179–188. The anthology's own title page is not in the scan.
  Raw copy: `raw/sanusiyya/archive-ummalbarahin/matn.pdf`.
- **There is no born-digital vocalized text that is independent of this print.**
  The arrabita.ma text (`raw/sanusiyya/arrabita.html`, extract `arrabita-matn.txt`) and its copy on ahlelsuna.blogspot (`ahlelsuna.html`, «ضبطت على نسخة الحلبي») are a typed copy of this same print: they share its misprints (وَجَودَهَ، الْوَجُودُ، فِمَمَّا، كَلِّ، خَيَرِهِ…) and add their own.
  So arrabita was used only as a third reading while settling the keying disagreements.
  hatisenang.com (the author's own sharh, partly vocalized) covers only the opening, so it was not used.
  shamela.ws has no copy. Another archive.org PDF (`20200118_20200118_1616`) has a text layer but is almost unvocalized.
- **Independent wording witnesses (unvocalized):**
  - Shamela-golden «متن السنوسية» via ketabonline 7188: https://ketabonline.com/ar/books/7188 (`ko7188.json`, flat text `ko7188.txt`). The same text is in OpenITI `JK001240` (`openiti-JK001240-ara1.txt`).
  - Joseph Kenny OP, «متن العقيدة الصغرى»: https://dhspriory.org/kenny/Isltheology/SughraA.htm (`kenny-SughraA.htm`).

## Method
1. **Double keying of the print.** Each page was rendered at 300 dpi as two halves and transcribed letter by letter and mark by mark twice, by two independent passes. Pass B worked the pages in reverse order.
   Brief: `print-keying-brief.txt`. Output: `print-keyA/p179..p188.txt` and `print-keyB/…`. There were 74 `[?]` flags in all.
2. **Diff of the keyings** (`scripts/s1-keydiff.js`, output `keydiff.txt`). About 1,730 tokens; 123 disagreement groups (about 93% agreement), each shown with arrabita's reading of the same word.
   All groups were settled (`adjudication/decisions.tsv`): A 41, B 53, a corrected form 29.
   - Most groups were marks that only one keyer saw: tanween versus kasra, the print's `اْلـ` mark on the article alif, a missing vowel.
   - Where both keyers saw a printed slip, the decision gives the correct form and names the slip (e.g. وَجَوب → وُجُوبِ، التَّي → الَّتِي، انِتَفَى → انْتَفَى).
   - The few places that needed the image were checked on the image, e.g. the missing «عَنْهُ» on p. 184.
   `scripts/s2-merge.js` then builds `print-merged.txt`.
3. **Wording collation** (`scripts/s3-wording.js`; output `wording-diff.txt` for the merged print and `wording-diff-final.txt` for the final text). This is a whole-text Myers diff on the skeleton.
   - Final text: 1,435 skeleton words. Shamela-golden: 1,463. Kenny: 1,435.
   - Groups: 82 against Shamela, mostly recension variants (it adds تعالى / عليهم الصلاة والسلام in many places, and has سواه/عداه, وعلا/وعز, الخلق/الناس, «عدد ما» for «كلما», a fuller «إلى نقص في مراتبهم العلية» clause…). 37 against Kenny, almost all Kenny typos.
   - Where **both** witnesses agree against the print, the print was corrected only when it plainly lacks a needed word:
     - «مِمَّا نُهُوا **عَنْهُ** نَهْيَ تَحْرِيمٍ» (p. 184)
     - «الْغَنِيُّ **عَنْ** كُلِّ مَا سِوَاهُ» (p. 186; the same phrase has «عَنْ» on p. 185)
     - مَائَلَ → مَاثَلَ and خَيَرِهِ → خَبَرِهِ (misprints the witnesses confirm).
4. **Build** (`scripts/s5-build.js`; every change is logged in `build-log.tsv`). It reuses the tools of متممة الآجرومية:
   - `raw/mutammima/scripts/m-norm.js`, the house style `aqida-tools/harakat.js` styl, the completion rules `raw/mutammima/scripts/m-rules.js`, and the checker `m-check.js`.
   - `manual-fixes.tsv` holds 8 wording and spacing fixes; `post-fixes.tsv` holds word-level corrections and completions.
   - A connecting-vowel pass changes أَوْ/لَوْ to أَوِ/لَوِ before hamzat al-wasl (5 places).
   - It then builds the paragraphs and the editorial chapters.

## Structure and count
- **7 chapters, 62 paragraphs (8–39 words each), about 1,430 words.** The `basmala` field is «بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ».
- The matn has no headings, so the chapter titles are editorial. Each one starts at the matn's own transition:
  1. الْحُكْمُ الْعَقْلِيُّ (the hamdala and the three judgements)
  2. مَا يَجِبُ لِلَّهِ تَعَالَى («فَمِمَّا يَجِبُ…»)
  3. مَا يَسْتَحِيلُ فِي حَقِّهِ تَعَالَى، وَمَا يَجُوزُ
  4. بَرَاهِينُ ذَلِكَ («أَمَّا بُرْهَانُ وُجُودِهِ…»)
  5. الرُّسُلُ عَلَيْهِمُ الصَّلَاةُ وَالسَّلَامُ (what is necessary, impossible and possible for them, with the proofs)
  6. مَعَانِي كَلِمَتَيِ الشَّهَادَةِ («وَيَجْمَعُ مَعَانِيَ…»)
  7. خَاتِمَةٌ («وَلَعَلَّهَا لِاخْتِصَارِهَا…» to the end)
- Paragraphs follow the print's lines. Short lines (such as the one-word list items الْعَدَمُ. وَالْحُدُوثُ. …) were joined until a sentence ended with at least 8 words. Lines over 40 words were cut at «.» / «؛» / «،». Nothing was added or dropped, except the two words above.
- Removed: the page numbers and the end ornament.

## Harakat completeness
**Every word carries a mark on every letter that needs one: 0 incomplete words out of 1,454** (`incomplete-final.txt`). No letter has a shadda without a vowel.
The print is vocalized throughout but leaves many marks out. These were completed by rules where only one reading is possible, each counted in `build-log.tsv`:
- styl 80
- m-norm 25 (لَا، اللَّه…)
- R2/R3/R4/R5/R6/R8: 28
- connecting vowel 5
- word-level completions (post-fixes C): 74, e.g. ذلِكَ → ذَلِكَ، صفَاتِ → صِفَاتِ، الْمُمْكِنَات → الْمُمْكِنَاتِ، لم → لَمْ، إِذ → إِذْ، الشَّهَادَة → الشَّهَادَةِ

## Misprints corrected (41 word-level E + 4 spacing/E in `manual-fixes.tsv`; all listed in `post-fixes.tsv`)
- فِمَمَّا → فَمِمَّا; الْوَجُودُ → الْوُجُودُ (×2); وَجَودَهَ → وُجُودُهُ; الْقَدْرَةُ → الْقُدْرَةُ; وَالْمُسْتَحِيلَاتُ → وَالْمُسْتَحِيلَاتِ; الْمَوْجُدَات → الْمَوْجُودَاتِ
- وَطُرُؤُ → وَطُرُوُّ; يَكُوُنَ → يَكُونَ; يَتَصَّفَ → يَتَّصِفَ; كَلِّ → كُلِّ; الْقْدَمُ → الْقِدَمُ; مَائَلَ → مَاثَلَ; لَا نْقَلَبَ → لَانْقَلَبَ; الْمَمْكِنُ → الْمُمْكِنُ
- الصُّدْقُ → الصِّدْقُ; حَقَّهِمْ → حَقِّهِمْ; كالْمُرَضِ → كَالْمَرَضِ; خَيَرِهِ → خَبَرِهِ; فَمْشَاهَدَةُ → فَمُشَاهَدَةُ; مُحُتَاجًا → مُحْتَاجًا; حَقِّهَ → حَقِّهِ
- «أَنْ يَفْتَقِرُ إِلَيْهِ كُلِّ» → «أَنْ يَفْتَقِرَ إِلَيْهِ كُلُّ»; يَسْتَغْنَي → يَسْتَغْنِيَ; بِقَوَّةٍ → بِقُوَّةٍ; مَنِ الْأَسْرَارِ → مِنَ الْأَسْرَارِ; مَنْ الْمُمْكِنَاتِ → مِنَ الْمُمْكِنَاتِ
- الذَّي → الَّذِي (×4) and التَّي → الَّتِي; stray shaddas (أّنْ، وّالسَّلَامُ، وّذلِكَ); وَيُؤُخَذُ / وَيُؤْخّذُ → وَيُؤْخَذُ; فَقْد → فَقَدْ; لَوْ لَمْ يتَّصِفَ → يَتَّصِفْ
- الْعَالَمِينِ → الْعَالَمِينَ; مَالَا → مَا لَا; «صَلى الله عليه وسلم» (unvocalized) → «صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ»

## مواضع للتأكد
1. **«أَوْ كِتْمَانُ شَيْءٍ مِمَّا أُمِرُوا بِتَبْلِيغِهِ»** keeps the print's damma: it is read as coordinated with «وَالْخِيَانَةُ». Many vocalized copies read «كِتْمَانِ», coordinated with «بِفِعْلِ».
2. **Print readings kept although both witnesses differ:**
   - «حَرَكَةٍ، أَوْ سُكُونٍ أَوْ غَيْرِهِمَا» (both: وسكون وغيرهما)
   - «فِعْلُ شَيْءٍ مِنَ الْمُمْكِنَاتِ عَقْلًا» (both lack عقلا)
   - «عَلَى سَيِّدِنَا مُحَمَّدٍ» (both: سيدنا ومولانا)
   - «وَرَضِيَ اللَّهُ عَنْ أَصْحَابِ» (both: رضي الله تعالى)
3. **The chapter titles are editorial** (listed above).
4. **«لَا مُسْتَغْنًى عَنْ كُلِّ مَا سِوَاهُ، وَمُفْتَقِرًا إِلَيْهِ كُلُّ مَا عَدَاهُ»** is the print's reading; the grammar is the usual one in the commentaries.

## Files
`sanusiyya.json`, `sanusiyya.meta.json`. Under `raw/sanusiyya/`: `archive-ummalbarahin/`, `print-keyA/`, `print-keyB/`, `print-keying-brief.txt`, `keydiff.txt`, `adjudication/decisions.tsv`, `print-merged.txt`, `wording-diff*.txt`, `manual-fixes.tsv`, `post-fixes.tsv`, `build-log.tsv`, `incomplete-final.txt`, `scripts/` (s1-keydiff, s2-merge, s3-wording, s5-build), and the witnesses (ko7188, OpenITI, Kenny, arrabita, ahlelsuna, hatisenang).
