# The first hour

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
