# Texts report — الخزرجية / الرامزة الشافية (`khazrajiyya.txt`)

Key `khazrajiyya` · ضياء الدين أبو محمد عبد الله بن محمد الخزرجي (ت ٦٢٧هـ تقريبًا) · العروض والقوافي · الطويل (مقصورة) · **96 verses**, 24 headings.

The category list of the app has no «العروض», so `c` is «النحو» (the closest: علوم العربية) and the field is named in `sub` and `d`.

How the comparison was done: every verse was stripped of harakat and tatweel, alef/yaa/taa-marbuta forms were unified, and each base
verse was aligned by script (best LCS word window) against every line of each witness; the word-level differences were listed by the
script, not by eye. Then every verse was scanned by script against the ṭawīl (`scripts/scan.js`, arud 1/0 strings, zihāf
qabḍ/kaff allowed, naql of the hamza after the article allowed).
Scripts: `tools/texts/scripts/khazrajiyya/` (`parse-base.js` → `raw/khazrajiyya/base-raw.txt`; `witness2.js` → `raw/khazrajiyya/cmp-*.json`;
`build.js` → `khazrajiyya.txt`, all corrections are listed in its `FIX` table) and `tools/texts/scripts/scan.js`.

## Sources
- **Base (wording + vocalization):** ketabonline 103129 «نظم الرامزة في العروض (626 هـ)», from الشاملة الذهبية: the text «as the copyist
  المصطفى ولد أباه التندغي took it from his shaykh سالم ولد مود الجكني», with a preface by محمد عبد الله الصديق الجكني. Fully vocalized, numbered
  1–96, section titles in brackets. https://ketabonline.com/ar/books/103129 — raw: `raw/khazrajiyya/ko103129.json`
  (note: the book's page ids run to 27 while `pages_count` is 24, so it was fetched with `ko-fetch.js khazrajiyya 103129 1 30`).
- **Check 1 (independent, eastern transmission):** بدر الدين الدماميني (ت ٨٢٧هـ), «العيون الغامزة على خبايا الرامزة», المكتبة الشاملة 5421,
  pp. 1–95 — every verse is quoted as a lemma before the commentary (unvocalized, some OCR-like typos). https://shamela.ws/book/5421
  Raw: `raw/khazrajiyya/shamela-5421/`, text `raw/khazrajiyya/shamela-5421.txt`. 95 of 96 verses found (v. 9 is only discussed, not quoted as a line).
- **Check 2 (same Mauritanian chain, not independent):** ketabonline 19428 «القصيدة الخزرجية في العروض وتسمى (الرامزة)», same copyist,
  barely vocalized, many typos. https://ketabonline.com/ar/books/19428 — `raw/khazrajiyya/ko19428.json`. Used to see where the vocalized base
  departs from its own transmission.

## Count
96 ✔ — the poem states it itself (v. 95 «وَقَدْ كَمُلَتْ سِتًّا وَتِسْعِينَ»). Base numbering 1–96 without gaps; Damamini comments the same 96
in the same order.

## Headings
The base's bracketed section titles (they are the same sections as in Damamini's commentary), vocalized by me (plain words, no doubt):
المقدمة، ألقاب الأبيات، الزحاف المنفرد، الزحاف المزدوج، المعاقبة والمراقبة والمكانفة، علل الأجزاء، ما أجري من العلل مجرى الزحاف، the 15 meters
(الطويل … المتقارب)، القوافي والعيوب، الخاتمة.

## Wording changes to the base (both witnesses agree against it)
| Verse | Base | Written as | Why |
|---|---|---|---|
| 27 | «بَرِيٌّ» مَتَى **يُفْقَدْ** | **بَرِيءٌ** مَتَى **تُفْقَدْ** | Damamini and 19428 both «بريء متى تفقد»; بريء is the technical term of المعاقبة. |
| 36 | وَ**اقْطِعَنْ** | وَ**اقْطِفَنْ** | Damamini and 19428 «واقطفن»; Damamini: «اشتمل هذا البيت على تبيين المراد بالحذف والقطف». The base's own kasra on ط belongs to اقطِف. |
| 53 | بِجُودِ **كُلَيْبًا** | بِجُودِ **كُلَيْبٍ** | Damamini «كليبٍ» (with tanween kasra) and 19428. |

## Mark / spelling corrections
| Verse | Base | Written as | Reason |
|---|---|---|---|
| 9 | فَما | فَمَا | missing fatha |
| 11 | سِتِّةٍ | سِتَّةٍ | kasra before taa marbuta (typo) |
| 13 | عَلَى اِسْتِوَا | عَلَى اسْتِوَا | kasra on hamzat al-wasl inside the verse |
| 14 | مِنَ الْعَجْزِ | مِنَ الْعَجُزِ | with ʿajz the 2nd hemistich breaks the ṭawīl; العَجُز is also the term of the art |
| 18 | حَرْفَي السَّبَبِ | حَرْفَيِ السَّبَبِ | dual in construct before hamzat al-wasl |
| 25 | فالْمُعَاقَبَةُ | فَالْمُعَاقَبَةُ | missing fatha |
| 49 | وَلأَلْقَابٍ | وَلِأَلْقَابٍ | missing kasra |
| 59 | لأَنْتَ | لَأَنْتَ | missing fatha |
| 73 | أَتى | أَتَى | missing fatha |
| 75 | لاِبْنِ | لِابْنِ | kasra written on the alif |
| 77 | هِيَ الْهُدَى | هِي الْهُدَى | with هِيَ the 2nd hemistich has one moving letter too many; هِي (long ī shortened before the wasl) scans |
| 85, 86 | الرَّوِ \| يُّ ، حَرَّ \| كُوهُ | الرَّوِـ \| ـيُّ ، حَرَّـ \| ـكُوهُ | word split across the hemistichs, tatweel as in v. 13, 26, 61, 75, 80, 83 |
| 96 | عَبْدُاللَّهِ | عَبْدُ اللَّهِ | missing space |
| all | «…» ، : . | removed | editorial quote marks / punctuation |
| all | مِيْزَانٌ، قِيْلَ، أُوْلَاتِ … | مِيزَانٌ، قِيلَ، أُولَاتِ | sukun written on madd letters (Mauritanian habit) dropped, as in the other texts |
| all | ـاً | ـًا | tanween placed before the alif, as in most texts of the app |
| all | وَ «حَسْبُكَ» | وَحَسْبُكَ | the conjunction was detached by the quote marks |

Harakat: 98.6% of the letters carry a mark (`scripts/vcount.js`); the unmarked ones are the article lam before a hamza (الأَ، الإِ, as in the base)
and the halves of split words — no word is left unvocalized.

## Places to check (مواضع للتأكد)
Readings where the base was **kept** although a witness differs (meter is the same unless stated):
| Verse | Base (kept) | Other reading |
|---|---|---|
| 29 | فَافْعَلْ بِهَا **أَيُّمَا** تَشَا | **أيها** تشا — Damamini *and* 19428. Not adopted only because the vocalization of أيّها (أيَّها / أيُّها) is not given by any source. **Decision needed.** |
| 45 | وَأُولَى سِرْ **بِحَذْفٍ** وَلَا سِوَى | **حذفت** — Damamini *and* 19428 (حَذَفْتَ?). Same reason. **Decision needed.** |
| 8 | بِسَهْمَيْهَا … فَدَا \| رِكُونِي | بسهميهما … فدا \| راكوني (Damamini) — code verse |
| 13 | فَمِنْهَا **ابْتُنِي** الْمِصْرَاعُ | انبنى (Damamini) |
| 27 | بِيَحْدُو كَاهِنٌ بِي | بيحد وكاهن بي (both witnesses; same letters, only the word division of the code differs) |
| 28 | مَبْدَأَ شَطْرِ لَمْ | شطري (Damamini) |
| 37 | إِذْ حَكَى الْعَصَا | إذا (Damamini; meter needs إذْ) |
| 43 | اعْلَمْ بِالْمَرَاتِبِ | واعرف (Damamini) |
| 50 | فَضَرْبُهُ | فضربها (19428) |
| 53 | اعْلَمُوا **إِنَّمَا** | أنما (both witnesses, hamza seat only) |
| 59 | يَصْحُو | تصحو (Damamini) — code verse: the first letter of each word is a numeral, so this matters |
| 62 | وَأَبْدِ | وأبدأ (Damamini) |
| 73 | بِعِلْمِهَا | بوصلها (Damamini) |
| 81 | وَإِنْ قُرِنَا | فإن (Damamini) |
| 83 | لِينًا | لينٍ (Damamini) |
| 90 | فَجَرِّدْهُمَا | فجردها (Damamini) |
| 95 | تُوسِعُهُ | تسعه (Damamini) |

Verses that the scanner could not fit to the ṭawīl (wording identical in all three sources, so nothing was changed):
- **11** (code verse) «… شِمْ وَوْطَلَا» — the last foot is one moving letter short (19428 has «وُوطلا»).
- **53** «لَا يَغُرَّ اعْلَمُوا إِنَّمَا» — the first hemistich has one letter too many.
- **75** «لِمَـ | ـيَّةَ دِمْنَةً» — the second hemistich begins with three moving letters.
These are the rhyme-code (رمز) verses; a teacher's reading of them should be checked.
Also unmarked by the base and left so: «بِرَامَتَي» (59).
