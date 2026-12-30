# Where things are
`S` is the save, `W` the world you are in, `P` the player's body, `B` a battle on screen, `BW` a Brawl, `room` the room you are in, `mode` is `title world talk battle pause`.

| What | Files |
|---|---|
| Rules, types, moves, species | `data.js types5.js moves5.js creature.js battle.js dex.js dex3.js dex4.js dex5.js dex6.js voidex.js` |
| The island, land, sky, plants | `world.js land.js scene.js view.js wildlands.js bio*.js dress.js` |
| Models and drawing | `ps1.js models.js beasts.js bodies*.js act.js saturn.js portrait.js` |
| Fights: classic, Deathblow, Brawl | `arena.js director.js dodge.js` / `deathblow.js bloodrush.js` (openings, Hold, last string; `bloodrush.css`) / `brawl.js brawlfu.js` ; extras `combatx*.js` |
| Fight films | `stunt.js kata.js kata5.js films*.js spark.js` |
| Weapons | `arms.js arms5.js arsenal.js dealers.js` |
| Rooms, shops, cities | `rooms.js places.js megacity.js cityrooms.js skyway.js city*.js halls.js hl*.js` |
| Food, camp, pubs | `foods.js kitchen.js cookgames.js camp.js nightlife.js nlrooms.js nltext.js` |
| Trains, cars, race | `metro.js redline.js roadrace.js wheels.js` |
| The city bus: route, timetable, riding | `bus.js bus_model.js bus_text.js` |
| Story | `saga.js ch*.js stage.js film.js tales*.js strings.js lore.js bonds.js dread.js rivalarc.js` |
| People and their timetables | `cast*.js sched.js folk.js circuit.js` |
| The Underneath (post-game) | `under.js undertext.js undermem.js underend.js` |
| Sound and music | `ui.js (snd) sfx.js clips.js throats*.js voice.js music.js biosound.js` |
| Interface | `ui.js skin_hud.js skin_menu.js nobox.js *.css` |
| Start, saving, stitching | `game.js guard.js late.js index.html` |

Start reading at `game.js`, then `world.js` and `scene.js`.
