# Texts report — الكوكب الساطع نظم جمع الجوامع (السيوطي) — `kawkab.txt`

How the comparison was done: every hemistich was stripped of harakat/tatweel, alef/yaa/taa-marbuta unified, a detached و/ف joined to the next word, and each hemistich was searched (fuzzy word-window + LCS, script output, not by eye) in the two check texts. Scripts: `kawkab-build/` (parse-base.js → base.json, collate.js → collation.json/collation.txt, agree.js → agree.txt, build.js → kawkab.txt).

## Sources
- **Base (fully vocalized):** جامع الكتب الإسلامية book 102793 «الكوكب الساطع نظم جمع الجوامع» — the islamdor.com (بوابة الإسلام) edition, vocalized by its editor on the Egyptian print of مكتبة المنارة 1332هـ, reviewed 1430هـ, numbered 1–1480: https://ketabonline.com/ar/books/102793 (raw: `raw/kawkab/ko102793-ids.json`). The editor states he vocalized "according to recitation" (hamza dropped/transferred where the metre needs it, e.g. «القُرَان», «بِالإِنْشَا») — kept as is.
- **Check 1 (E):** ketabonline 18044 «الكوكب الساطع ومعه شرحه الجليس الصالح النافع» لمحمد بن علي آدم الإتيوبي (مكتبة ابن تيمية 1998): https://ketabonline.com/ar/books/18044 (raw: `raw/kawkab/ko18044-ids.json`). Its digital copy ends at verse ≈1405.
- **Check 2 (S):** shamela 1469 «الأصل الجامع لإيضاح الدرر المنظومة في سلك جمع الجوامع» لحسن السيناوني (Tunis): https://shamela.ws/book/1469 (raw: `raw/kawkab/shamela-1469-p*.html`).
- Caveat: the verse text quoted in S and E is identical in spelling and harakat in many places (e.g. «يَجُوَّزُ», «تَحيِيْرًا», «أُصُوْلَ»), so the two digital texts very probably took their verses from one common vocalized file. Effectively the collation is base vs. one other text tradition; E's commentary (which discusses readings, «وفي نسخة …») was used as an extra witness.

## Count
- 1480 verses (base numbering, continuous, no gaps). The commonly quoted figure is «about 1450»; the base edition itself announces «عدد الأبيات: 1480». No verse in E/S is missing from the base.
- 92 headings, all from the base (كتاب/مسألة/خاتمة…). Added: the first heading «مُقَدِّمَةُ الْمُؤَلِّفِ» (taken from the edition's own index «مقدمة المؤلف»); «الكتاب الأول» joined from two lines; «مَسَائِلٌ» → «مَسَائِلُ» (ممنوع من الصرف), «السَّابِع» → «السَّابِعُ».
- Witnessed hemistichs: S 2763/2960, E 2800/2960; 64 hemistichs have neither witness: **verses 1449–1480 (all 32 verses at the end: rest of the تصوف khatima + خاتمة الكتاب)** plus a few isolated hemistichs (186a, 204a, 326b, 1242b, 1426a, 1428a, 1431b, 1441a) which the sharhs paraphrase instead of quoting. Verses 1449–1480 rest on the base alone (it is a fully vocalized, reviewed edition, but they are uncollated).

## Wording differences adopted (S and E agree against the base, and meaning/metre favours them)
| Verse | Base | Written as | Why |
|---|---|---|---|
| 127 | كَخَبَرٍ … يَجْرِي | تَجْرِي | subject is القراءة الشاذة (fem.) |
| 133 | كَعَالِمٍ | كَعَامِرٍ | example of النص is a proper name (cf. «كزيد» in جمع الجوامع) |
| 259 | بِمَجَازٍ | بِالْمَجَازِ | base breaks the rajaz foot (مُتَعِلُن) |
| 591 | شَمَلَهُ | شُمُولُهُ | «إن يكن شمولُه لا نصًّا بل ظاهرًا»; better metre |
| 599 | وَلاِحْتِمَالِ | وَلاَ احْتِمَالُ | meaning: no possibility of truth/falsity → إنشاء (E's vocalization) |
| 626 | جَائِحُ | جَانِحُ | «ولوقفٍ جانحُ» = inclines to suspension |
| 841 | فَشَرْطُهُ | نَشْرِطُهُ | E explicitly: «ووقع في نسخة فشرطه وهو تصحيف»; vowel رِ (شَرَطَ يَشْرِطُ) completed by me |
| 842 | قَدْ خَلَت | قَدْ حَلَّت | the cause must be present (حلّت) in the far' |
| 1069 | مِنْ وَاجِدٍ | مِنْ وَاحِدٍ | «يكفي لو فُرِق من واحد» |
| 1274 | وَالْعَبِيدْ | وَالْبَعِيدْ | ijtihad «للبعيد» (from the Prophet ﷺ), as in جمع الجوامع |

## S+E readings NOT adopted (base kept) — مواضع للتأكد
19 تَخْيِيرًا (S/E تحييرًا) · 40 قَبْلَ الْخُرُوجِ (S/E خروجِ) · 52 وَمُنَوَّعًا (S/E أو منوعًا) · 112 يُخَصُّ (S/E يُخْتَصُّ; E's commentary discusses «يختص») · 128 وَلَمْ يُجَوَّزْ (S/E «ولا يجوز» breaks the metre) · 237 يُنَاوِي (S/E ينافي) · 306 تَوَبُّخٌ (S/E مُوَبِّخٌ) · 318 تَأْكِيدُهُ (S/E تَوكِيدَهُ) · 354 ضَرُورِي (S/E الضروري) · 475 إِلْبَاس (S/E التباس) · 579 وَسْمُهُ (S/E رسمه) · 602 قِيلَ (S/E قبل) · 701 مُسْلِمِ (S/E المسلم) · 817 عَنِ (S/E على) · 984 تُرَى (S/E يرى) · 1046 فَلاَ (S/E ولا) · **1177 «وَإِنَّ كُلَّ ضَرَرٍ يُزَالُ» (S/E «مُزَالُ»; the base repeats the rhyme word of the first hemistich)** · 1200 إِنْ (S/E أو) · 1235 السَّوَاءُ · 1239 وَقَلَّتِ (S/E وقلة). Obvious typos in S/E (378 جهمورهم, 923, 1142 …) ignored. Single-witness differences (≈500 hemistich lines in `kawkab-build/collation.txt`) were not adopted.

## Harakat
- Base is fully vocalized: 8.1% of consonants carry no mark, almost all of them legitimate (pausal rhyme letters, lam before a sun letter, لا, the name «الله» written «اللهِ/للهِ»).
- Completed by me (unambiguous): «في/وَفي» → «فِي/وَفِي» (428×) and 41 single words with a missing vowel (بِازْدِيَادِ، الزَّمَانِ، عَنْ، عَلَى، فَإِنْ، وَقِيلَ، الَّذِي، الصِّدْقِ، يُقَلِّدِ، الْمُكَلَّفِ، شَرْطُهُ، وَرَدُّهُ … full list in `kawkab-build/build.js`, VOC).
- Kept as in base: the editor's metrical spellings («الْقُرَانُ», «بِالإِنْشَا», «اوْ» without hamza, «الاِحْتِجَاجِ» with kasra on the wasl alif). Verse 1044 had a stray «... ء» after it in the source (removed).
