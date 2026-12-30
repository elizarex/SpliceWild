# The first hour


## The eighteen scenes
Every scene of `js/ch60.js` to `js/ch63.js` was filmed before and after, one picture for each shot and each line. (The "before" of c60.photo, c61.photo, c62.well and c63.bell was filmed in the street by mistake; they play in the Rest House, and the "after" was filmed there.) TRIM: small faults. REDO: people, cameras or things had to be placed again. The words of the stories are as they were, apart from the lines named here.

| Scene | Verdict | What was wrong, and what was done | Still open |
|---|---|---|---|
| c60.licence | TRIM | Your monster stood in front of the constable's face from the form to the end. It goes back to its place now. The licence is a new paper, not the bitten form | |
| c60.hen | REDO | A tree top hid Dorcas in three shots, the hen stood inside your monster, no egg in the picture. Your monster hides behind Dorcas, the egg is shown, they walk off past you | A bush may cover the hen's tail when she arrives |
| c60.gold | REDO | The golden beast showed the lens its back and hid both faces. The twins stand apart with the beast behind them. The hint said "the same trousers", which they do not wear | |
| c60.photo | REDO | The photograph was seen from the edge and could not be read; "there is a wall" was said over Blink; he never went to the box. New photograph seen from above, held for both lines | |
| c60.well | TRIM | You stood in front of your monster; Nell left outside the picture; no bucket | |
| c60.lamb | TRIM | "My hat has come off": he has no hat (now a button). His exit was said over you, now you see him run | |
| c61.butter | TRIM | You stood in front of your monster, and of the butter when it fell | Reeds in front of the lens in marsh towns |
| c61.bridge | REDO | Bridget stood in front of Toll, and one camera was inside him. She stands beside the gate. Cut: birds and lying on his back, which nobody saw | You cover part of Toll in one shot; reeds |
| c61.gold | REDO | The beast hid the faces and ran through Even. New places, a run round the twins, a gold toenail to look at | Reeds in one wide shot |
| c61.photo | REDO | The yawn showed your monster's back (a mistake in the direction). The new photograph has the man behind you with his hand up | |
| c62.wedding | TRIM | A post filled the lens; the last line was said to an empty arch; you stood in front of your monster | |
| c62.trial | REDO | The judge's hair filled the lens and the dock had its back to us. Bench, dock and constable stand in a triangle. The collar was never there: it is a fence now, in three lines | One question over your monster's horns |
| c62.well | REDO | It plays in the Rest House, where there is no jug and no sill at hand. A little table and a jug; the picture goes black while you shut your eyes | |
| c63.spoon | TRIM | The dog with cardboard horns was missing. It is there, and it lies down at the end. A lamp post cut Wilmot in half | No crowd and no Doris; no string on the dog |
| c63.strike | REDO | Bridget stood in front of Dumpling, whose face was never in the picture. The drawing in the dust is shown. Toll is at the back with his sign | Toll is small, and his sign cannot be read |
| c63.bell | TRIM | "Under the table" was not true, the black ribbon was red, the house pet sat in the middle | |
| c63.photo | TRIM | The photograph showed two other people. It is a portrait now. The last shot of your monster showed its back | |
| c63.museum | REDO | All three cases held the same red lump; your monster stood in front of Otto for the last third. "This tree" was not there: it is a bucket | Otto has his back to us in two wide shots |

Not filmed: the last shot of c60.photo after its final change, the endings after a lost fight, some of the answers, giant cities, reduced motion.

### What changed in the machine (all staged scenes profit)
- `stage.js`: tree tops and lamp posts count as in the way. Passers-by and house pets within 1.25 of an actor are hidden. `['cam',kind,who,{...}]` works without a second person (before, the options were taken for a person and the camera went astray).
- `cinema.js`: `{own:1}` looks at one person from where they are facing, with `back` over their own shoulder. A shot of two people avoids posts in front of the second one. Small round creatures are framed by their face.
- `early.js`: `['thing',kind]` stays for all lines of the narrator, is looked at from above when it is flat, and is gone at the next shot.

## Pace
Measured with `python3 tests/first_hour.py` (a robot on seed "demo": real walking, real `arrive`, `raTick`, `sgStep` and innkeeper; fights are won at once, scenes are over at once). Steps from one person with a mark to the next, start to start, median:

| Player (total steps) | Ribbon 0 | 1 | 2 | 3 | Lost for good, before | after |
|---|---|---|---|---|---|---|
| quick (1774) | 44, now 98 | 121, now 116 | one person, now 231 | one person, now 160 | none by ribbon 3, but both places were held by people left behind for 994 steps | none, 0 steps |
| normal (3998) | 56, now 170 | 76, now 183 | 59, now 209 | 72, now 178 | none | none |
| slow (9070) | now 149 | 173 | 172 | 200 | not measured | none |
| rusher (778) | 51, now 131 | nobody | 120, now 171 | 48, now nobody | c60.hen, gold, photo, well; c61.gold, photo; c62.well; c63.photo | none |
| in the big cities (4161) | now 170 | 142 | 174 | 160 | not measured | none |

- The start: Constable Pellow waits 8 tiles from the first free step, met after 9 steps. Never more than two marks in one town.
- Single gaps ran from 5 to 325 steps. The short ones come when an older scene (c01, c02) or a road scene (lamb, bridge) turns up between two people, or when the robot went late to one person and the next was already waiting.
- Too close: before, two marked people stood on neighbouring tiles for 48 steps, and marked people stood beside a townsperson. After: never, in all five runs. Never beside a Midnight Post resident, before or after.
- c60.lamb and c61.bridge do not start by themselves: the person comes up and waits with a mark. Neither does so while somebody talks, with a panel open, in a battle, in a room, in a town, or within 40 steps of a scene. c62.well comes after a night in a Rest House, 20 steps or more after a scene; c02.roof goes first.

What changed: gaps of 110 to 140 in ch60 to ch63 (lamb 90), wider ribbon windows, and in `rivalarc.js`: one new person at a time, at least `RA_MIN` steps apart before the fifth ribbon; people left behind in another town come after you; nobody stands right beside anybody.

Not fixed, not in this area: the candle memories c03.k1 to c03.k6 have no `at`, so `biolife.js` (`sgNext(['mark'],'bi_...')`) starts them on the open road, two of them often 5 steps apart.

