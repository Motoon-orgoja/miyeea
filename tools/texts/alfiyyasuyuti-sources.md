# Texts report — ألفية السيوطي (نظم الدرر في علم الأثر) — `alfiyyasuyuti.txt`

Build scripts and full diff outputs: `tools/texts/alfiyyasuyuti-build/` (raw pages in `tools/texts/raw/alfiyyasuyuti/`).
Comparison method: each verse is stripped of harakat and tatweel, alef/yaa/taa marbuta forms are unified, and a lone و/ف is joined to the next word. Verses are aligned by sequence (not by printed number, because the check editions' numbering drifts) and compared word by word by script (`compare.js`). Harakat are compared separately, word by word (`harakdiff.js`).

## Sources
- **Base (vocalization and wording):** المكتبة الشاملة, book 1089 «نظم الدرر في علم الأثر» (ألفية السيوطي), تحقيق د. عبد المحسن بن عبد الله القاسم، ط1 1442هـ. Edited on manuscripts, fully vocalized, with footnoted manuscript variants. Pages 24–268. https://shamela.ws/book/1089
- **Check 1:** المكتبة الشاملة, book 10483, the matn with the vocalization of د. ماهر ياسين الفحل (994 verses, fully vocalized). https://shamela.ws/book/10483
- **Check 2:** المكتبة الشاملة, book 1768, the matn as in the edition of أحمد محمد شاكر (998 lines including headings/extra lines, vocalized). https://shamela.ws/book/1768

## Count
- **995 verses** (al-Qasim's count), plus 76 `##` headings (the matn's own section titles; the basmala heading was replaced by «مُقَدِّمَةٌ»).
- The commonly cited count is "about 1000" (al-Suyuti says in the matn that it exceeds Iraqi's in content; printed editions give 980–998 depending on the manuscripts).
- Verse-level differences:
  | Verse | Base (al-Qasim) | Fahl | Shakir | Choice |
  |---|---|---|---|---|
  | before 178 | — | has «وَمِنْهُ مَا يُحْكَمُ بِانْقِطَاعِ … مِنْ جِهَةٍ بِزَيْدِ شَخْصٍ وَاعِ» | has it in brackets, noting it is from the Tirmisi copy and not in the original | Left out (base + Shakir's note) |
  | 632 «وَعَاصِمُ الْأَحْوَلُ بَعْضٌ غَيَّرَا…» | present | missing | present | Kept (2 of 3) |
  | 810 «وَالدَّارَقُطْنِيْ فِي الْأَخِيرِ صَحَّحَا…» | present (footnote: absent from MSS ج and د) | missing | present | Kept (2 of 3) |
  | 203–206 | order 203, 204, 205, 206 | 205–206 before 203–204 | same as Fahl | Base order kept (manuscript-based edition); flagged below |

## Wording differences
Full lists: `alfiyyasuyuti-build/diffs-fahl.txt` (61 verses differ) and `diffs-shakir.txt` (97 verses differ); `both.txt` shows the two side by side. Most are spelling (مئة/مائة, الرضا/الرضى, ثلاث مئة/ثلاثمائة, a dropped alif of اثنين, sukun-yaa forms). Real wording differences were decided in favour of the base, because it is the only edition collated on manuscripts and its footnotes record the other readings. Typical examples:
| Verse | Base (kept) | Fahl / Shakir | Note |
|---|---|---|---|
| 15 | لَمْ يَكُنْ شَذَّ | شَذًّا | Both scan; base reading |
| 51 | يَجْعَلُهُ مُسَاوِياً | بِجَعْلِهِ | Base reading |
| 130 | وَقَالَ لَا مَعْ قَائِلٍ | مِنْ قَائِلٍ | Base reading |
| 138 | الْمَرْفُوعُ لِلتَّابِعِ | بِالتَّابِعِ | Base reading |
| 527 | يُؤَخِّرُ السَّنَدْ | يُقَدِّمُ | Base reading (footnoted) |
| 599 | مَنْ يَدَعُ الصَّوَابَ | يُنْكِرُ | Base reading |
| 619 | الدَّالُّ عَلَى الْوَصْلِ | الْوَصْفِ | Base reading |
| 630 | الْحَطَبَا | (same) | Kept as in the base, which footnotes it |
| 664 | لَمْ يُقَلِّلِ | لَا تُقَلِّلِ | Base reading |
| 740 | يُسْمَى وَالَابَاءُ | وَالْآبَا | Base reading; scans with naql |
| 809 | نَجَّارِي | بُخَارِي (both) | Base reading (the Najjari Companions); flagged |
| 862 | ابْنِ مُنْقِدِ | مُنْقِذِ (both) | Rhyme is with «وَحِّدِ»; flagged |

## Corrections to the base digital text (typos and layout; each logged in `base.js`)
| Verse | Shamela text | Written as | Reason |
|---|---|---|---|
| 56 | أَعَلَى | أَعْلَى | Misplaced fatha; meter and both checks |
| 474 | حَ ا | حَا | Split letter |
| 518 | split prefix و/أو | joined | A lone وَ/فَ joined to the next word (throughout) |
| 619 | الدَّالُ | الدَّالُّ | Shadda dropped; both checks |
| 693 | الْأَكْوَعِ | الَاكْوَعِ | The base's own form elsewhere; scans only with naql; hemistich broken across pages joined |
| 819 | second hemistich on its own line | joined into one verse | Layout |
| 854 | وَابنُ | وَابْنُ | Missing sukun |
| 914 | فَابُنُ | فَابْنُ | Wrong vowel on the wasl letter |
| 919 | كَالآمُلِي | كَالْآمُلِي | Missing sukun |
| heading before 764 | صلى الله عليه وسلم (bare) | صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ | Vocalized |
No harakat were added from memory. All other harakat are exactly as in al-Qasim's edition.

## Harakat
- The base is fully vocalized. A bare-letter scan leaves only the silent waw of عمرو and «بِالُاولَى» (as printed).
- Harakat compared with the checks: 555 words differ from Fahl, 501 from Shakir; 276 words where Fahl and Shakir agree against the base (`harakdiff.js`, `harak-both.txt`). Most are orthography (alif with/without hamza, sukun on madd letters, the الِاسم/الَاسم naql spelling, dropped harakat in the checks). They were kept as in the base, which footnotes its manuscript choices.

## Meter
Every hemistich was scanned by script against رجز (`meter.js` + `scan.js`; handles wasl, naql, silah of ـه and of the plural mim, silent alif of the article after a prefix, عمرو). Result: 1989 of 1990 hemistichs scan. The one exception:
- 643b «فَذَاكَ لِلطَّبْعِ وَذَا الِاسْتِقْرَا». It scans with Fahl/Shakir's «وَذَا لِاسْتِقْرَا». The base reading was kept.

## مواضع للتأكد
1. 643b — «وَذَا الِاسْتِقْرَا» (base) against «وَذَا لِاسْتِقْرَا» (Fahl, Shakir); only the latter scans by the script.
2. 862 — «مُنْقِدِ» (base, rhymes with وَحِّدِ) against «مُنْقِذِ» (the name in the hadith books; both checks).
3. 809 — «نَجَّارِي» (base) against «بُخَارِي» (both checks).
4. 203–206 — verse order differs from both checks.
5. 56 — «أَعْلَى» corrected from «أَعَلَى»; 619 «الدَّالُّ».
6. The 276 harakat variants in `alfiyyasuyuti-build/harak-both.txt`, if a teacher prefers the common (Fahl/Shakir) vocalization.
