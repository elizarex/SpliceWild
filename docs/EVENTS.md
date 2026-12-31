# Events that start by themselves
Made from the source on 31 December. All of them go through `js/eventdirector.js` (prefix xd).

- **Gate** `xdWhy()`: '' means now is fine. It says no in a fight, menu, shop, talk, save, vehicle, bus, race, small game, the studio, another scene and the Underneath. Waiting is not losing: it is due again later.
- **Rest** `S.xd.rest`: 180 seconds after a scene with a film or a fight, 45 after a small one, 20 after any fight. It only runs down while you walk. What the player starts never waits.
- **Reason**: a person with a mark, or your own monster ("See what X found"), and a line in the goal box with who, where and why. New one: add a line to `XD_WHY`.
- Requirements stay in the event itself (`if`, `gap`, `at`).

| id | trigger | place | needs | verdict |
|---|---|---|---|---|
| story.lab (S.story 1) | walking up to the lab | lab, first day | no monster yet | KEEP: the opening |
| c01.rhyme | walking | any town | rib:[0,7] | GATE + REFINE: a person waits. "She is skipping to a rhyme that you do not like" |
| c01.man | walking | any road | rib:[0,3],pre:1,has:['c01.rhyme'] | GATE + REFINE: a person waits. "He has not moved, and neither has his coat" |
| c01.stub | entering | lab | rib:[0,2],has:['c01.rhyme'] | GATE + REFINE: a person waits. "Something here was not here yesterday" |
| c01.ash | walking | town or road | rib:[1,99] | GATE + REFINE: a person waits. "Somebody is clapping, slowly, and seems to mean it" |
| c01.duel | walking | any road | rib:[1,99],has:['c01.ash'] | GATE + REFINE: a person waits. "It is about who is better" |
| c01.door | entering | ['rest','shop'] | rib:[1,3],has:['c01.man'],pre:1 | GATE + REFINE: a person waits. "There is a draught, and no window" |
| c02.cellar | walking | any town | rib:[2,99],has:['c01.rhyme'] | GATE + REFINE: a person waits. "A drain has fallen through into a room that is on no plan" |
| c02.fire | walking | any road | rib:[2,99],has:['c01.duel'] | GATE + REFINE: a person waits. "There is a fire on the hill, and burnt toast" |
| c02.road | walking | any road | rib:[2,3],has:['c01.door'],pre:1 | GATE + REFINE: own monster shows it. "There is something in the road ahead" |
| c02.letter | walking | town or road | rib:[3,99],has:['c02.fire'] | GATE + REFINE: a person waits. "It is a letter from home" |
| c02.roof | after sleeping | a Rest House bed | rib:[3,99],has:['c02.letter'] | KEEP: you chose to go to bed |
| c03.rite | after sleeping | a Rest House bed | rib:[3,99],has:['c03.k6'] | KEEP: you chose to go to bed |
| c04.list | walking | town or road | rib:[4,99],has:['c03.rite','c02.letter'] | GATE + REFINE: a person waits. "Something is wrong with the sky, and it is private" |
| c04.back | walking | any road | rib:[4,99],has:['c04.list'] | GATE + REFINE: a person waits. "You can hear a great many things breathing" |
| c60.lamb | walking | any road | rib:[0,3],has:['c60.licence'] | GATE + REFINE: a person waits. "He would like you to turn round and take up the cello" |
| c62.well | after sleeping | a Rest House bed | rib:[2,6],has:['ev_well'] | KEEP: you chose to go to bed |
| bond.mom_plate | talking to them | home | 0 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.tansy_book | talking to them | lab | 0 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.lead_feet | entering | home | 0 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| bond.dad_pocket | talking to them | home | 1 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.mom_frame | talking to them | home | 1 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.crust_leek | walking | outside | 1 ribbons, 40 steps since the last | GATE + REFINE: crust waits |
| bond.pim_bed | walking | outside | 1 ribbons, 40 steps since the last | GATE + REFINE: pim waits |
| bond.tansy_tea | talking to them | lab | 2 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.hob_winter | walking | outside | 2 ribbons, 40 steps since the last | GATE + REFINE: hob waits |
| bond.otto_door | entering | stadium | 2 ribbons, 40 steps since the last | GATE + REFINE: otto waits |
| bond.lead_half | walking | outside | 2 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| bond.dad_photo | talking to them | home | 3 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.tansy_scarf | talking to them | lab | 3 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.rook_floor | entering | stadium | 3 ribbons, 40 steps since the last | GATE + REFINE: rook waits |
| bond.lead_wave | walking | outside | 3 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| bond.mom_fifth | talking to them | home | 4 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.dad_song | talking to them | home | 4 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.crust_forty | walking | outside | 4 ribbons, 40 steps since the last | GATE + REFINE: crust waits |
| bond.lead_door | entering | home | 4 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| bond.tansy_drawing | talking to them | lab | 5 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.pim_voice | walking | outside | 5 ribbons, 40 steps since the last | GATE + REFINE: pim waits |
| bond.otto_names | entering | stadium | 5 ribbons, 40 steps since the last | GATE + REFINE: otto waits |
| bond.ilse_bill | entering | stadium | 5 ribbons, 40 steps since the last | GATE + REFINE: ilse waits |
| bond.hob_hand | walking | outside | 6 ribbons, 40 steps since the last | GATE + REFINE: hob waits |
| bond.vale_soup | walking | outside | 6 ribbons, 40 steps since the last | GATE + REFINE: vale waits |
| bond.dad_garden | talking to them | home | 6 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.lead_wrist | entering | any | 6 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| bond.mom_pencil | talking to them | home | 7 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.tansy_verse | talking to them | lab | 7 ribbons, 40 steps since the last | KEEP: you talk to them |
| bond.lead_stairs | walking | outside | 7 ribbons, 40 steps since the last | GATE + REFINE: own monster shows it |
| c30.badlands | walking, 70 steps in one landscape | badlands | the landscape itself | GATE + REFINE: own monster shows it |
| c30.marsh | walking, 70 steps in one landscape | marsh | the landscape itself | GATE + REFINE: own monster shows it |
| c30.meadow | walking, 70 steps in one landscape | meadow | the landscape itself | GATE + REFINE: own monster shows it |
| c30.storm | walking, 70 steps in one landscape | storm | the landscape itself | GATE + REFINE: own monster shows it |
| c31.amber | walking, 70 steps in one landscape | amber | the landscape itself | GATE + REFINE: own monster shows it |
| c31.frost | walking, 70 steps in one landscape | frost | the landscape itself | GATE + REFINE: own monster shows it |
| c31.gloom | walking, 70 steps in one landscape | gloom | the landscape itself | GATE + REFINE: own monster shows it |
| c31.reef | walking, 70 steps in one landscape | reef | the landscape itself | GATE + REFINE: own monster shows it |
| c32.bone | walking, 70 steps in one landscape | bone | the landscape itself | GATE + REFINE: own monster shows it |
| c32.canopy | walking, 70 steps in one landscape | canopy | the landscape itself | GATE + REFINE: own monster shows it |
| c32.ember | walking, 70 steps in one landscape | ember | the landscape itself | GATE + REFINE: own monster shows it |
| c32.glass | walking, 70 steps in one landscape | glass | the landscape itself | GATE + REFINE: own monster shows it |
| omen (7) | first step outside after a ribbon | outside | the ribbon | GATE: was lost if you were busy, now it waits |
| rally flyer | walking | outside | 1 ribbon or 4 towns | GATE |
| under.call | walking, 25 steps | outside, after the end | the ending | GATE: has its own lead-in (the humming) |
| city favours (czWatch) | being at the place, at the hour | the city | you accepted the favour | GATE: no rest needed, you asked for it |
| venues in/post/deep (ch20 to ch23) | entering | that venue | what you have done there | GATE: at once if nothing big just happened, else by a button |
| venues after a game | you played | that venue | the game | KEEP |
| Encore finale | going through the stage door | Encore | the story of the band | KEEP: you walked on |
| c03 to c63 with a person or a mark (about 110) | talking, looking | where they stand | listed in each chapter | KEEP: the player starts them |
| bonds after the end (Vale) | entering | Spliceleague | the ending | KEEP |
| morning after | waking up with a hangover | the bed | drinks | KEEP: small |
| trainer who sees you | walking into view | in front of them | not beaten yet | KEEP: classic |
| egg hatches | walking | anywhere on foot | enough steps | KEEP: only on foot |
| Crimson Express | boarding | the train | a ticket | KEEP: authored, on the train |
| drive and race films | starting the drive | the car | you started it | KEEP: authored |
| rl.van, tales, small games | talking, accepting | their place | you started it | KEEP |
| toll gate | talking to Bridget | the gate | on foot, a living team | REFINE: approach, three things to look at, five answers, a way out |
