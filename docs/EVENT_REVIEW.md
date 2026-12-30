# Event and film review

Run from the game root. The browser checks use Edge, playwright-core and Three r128 under tests. They open an isolated profile. Use a disposable save for manual reviews.

| Check | Scope | What the result means |
|---|---|---|
| node tests/check_story.js | Chapter scripts | References, cues and script structure |
| node tests/stageaudit.cjs | Each chapter event, normal, skip and alternate | Accelerated playback, simulated combat results and alternative choices. Checks control and cleanup. Rendering is disabled. |
| node tests/direction.cjs | 30 field battles before and after combat, five insert props | Samples rendered shots in Edge, tests early advance and skip. Pass an existing directory to save sample frames. |
| node tests/sideaudit.cjs | Field notes, investigations, side quests, trades, secrets and post | Exercises callbacks and replay protection with scripted decisions. The arcade sweep cancels each game. |
| node tests/nightaudit.cjs | Five finales, Encore, parking-lot duel and 26 scheduled jobs | Mocked shows and fights, hour boundaries, cancellation and rematch payments |
| node tests/venueaudit.cjs | Six relationships, 18 dates and 16 venues | Scripted answers, venue tier transitions, champion rematches and control return |
| node tests/lifeaudit.cjs | Bonds, verses, camp and city | Branch and callback checks with scripted outcomes |
| node tests/recovery.cjs | Interrupted starter, Strings, memory windows | Reload, forced loss and retry, exactly one kit, return to league checkpoint, teardown of seven detached memories |
| node tests/field.cjs .. | Integrated field systems | Includes a real turn, simulated victory, camp cleanup, playback and save checks |
| python tests/qa_all.py | Existing game regression | Requires historical builds for the old group |

## Art review

Walk to the resident first. Watch the camera turn to the speaker, then check the transition from the live street to the constructed set. The sets use world models and chapter-specific evidence. They do not recreate every seed's street layout. Check the evidence against the line that names it. On the return shot, watch the companion look back to the player.

For crowded shots, check faces above captions and listen for a change of speaker before the reaction. Repeat with reduced motion. Try advancing immediately, skipping mid-action, and entering a second conversation right after the fade. Verify movement, sound, menu controls and a single reward after Continue.

The chapter sweep does not certify every combination of choices, save history, party, town layout or input timing. Fight outcomes in the scripted sweeps do not measure combat difficulty. Each new event family needs its own registration and coverage check.
