# Island expansion review

Start each pass on a topic branch from current main. Pick one player journey, record the seed and window size, and capture the starting view. Keep the same camera for comparison.

## Author a chapter

* Field notes use ten entries per chapter. Slots 0–2 are filmed battles, 3–4 are arcade challenges, 5–7 are pair, tag and assist battles, and 8–9 are partner conversations. Preserve published indices because saves key outcomes by index.
* Give the resident a concrete problem, an action that solves it and a consequence the player can recognize. Test both answers and revisit the recorded ending. Let normal story interactions take priority.
* Keep randomness local. Append recipes and validate every ingredient and cooking step. Keep earlier favourites stable.
* Use the opening hook for extra acting. Check the scene with motion reduced and with Escape held across the return to play.

## Regression gates

Run from the repository root in Git Bash. Edge tests need Playwright Core and Three 0.128.0 under tests. The Python suite needs Playwright and Chromium.

```sh
set -e
cat $(grep -o 'js/[a-z0-9_]*\.js' index.html) | node --check
node tests/hash.js 165 data lines creature dex voidex dex3 dex4 world
node tests/check_story.js
node tests/field.cjs ..
python tests/qa_all.py
```

Expect world signature 2261365077 1060267928 504576573 300. Record skipped save fixtures separately. Use historical saves in isolated browser profiles. Check identity, island, inventory, chapter progress and a second save after loading.

## Play review

1. Check the night market, quest order, name labels and shadows in a crowded town. Open Bag, use the last tonic and switch to an empty tab. Compare header heights at 1095×906 and 1536×730.
2. With four fit monsters, check the collapsed tiles and reveal each command by focus and pointer. Try a cooling assist, a fainted partner, a swap and a pause. Win and lose a pair battle naturally. The automated handoff test forces victory after a real turn.
3. Play each arcade route to the target, then retry after timeout. Walk out of each camp game and verify the camera, movement and music. Repeat Talk after a save.
4. Record outcomes, screenshots, timings, known gaps and exact commit in the PR. Block release on new save damage, duplicate rewards, missing controls or changed world signature. Claude or the Boss reviews and merges.

## Menu references for the team

* [Menu navigation demonstration at the uploader's 2m25 marker](https://www.youtube.com/watch?v=PreyDSrJ3ik&t=145s)
* [Gameplay with the ability tutorial](https://www.youtube.com/watch?v=FNksGf_3wRE)

The two researchers found the video descriptions. Playback was unavailable. The layout reference is the Boss's supplied still. The timings below are SpliceWild design choices.

Look for a steady command column, immediate selection feedback and party information that stays readable when focus changes. The rail enters over 190 ms, the information panel over 240 ms and the party follows in a short stagger. Reduced motion skips these entrances. Check item confirmations separately with two consecutive uses. Notices should stack tightly and leave the controls reachable.
