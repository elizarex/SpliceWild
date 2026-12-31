# SPLICEWILD — PROJECT OVERDRIVE
## Master Development & Production Plan
### Combat, World, NPC, Cinematic and Engine Reconstruction

**Production window:** 12th–14th  
**Proposed development budget:** $200  
**Development studios:** Codex and Claude  
**Current stable release:** 0.4.0  
**Target milestone:** 0.5.0  
**Extended development milestone:** 0.6.0  
**Platforms:** Windows Electron, JavaScript, future Godot support  
**Creative Director:** The Boss  
**Status:** Pre-production

---

# 1. EXECUTIVE VISION

Splicewild should feel like a living, cinematic monster-taming RPG with three independently developed combat experiences, memorable characters, meaningful exploration and a world that responds intelligently to the player's actions.

The next development cycle will prioritize five fundamental objectives.

1. Make every combat system mechanically distinct, responsive and satisfying.
2. Make every story event feel connected to the player's journey.
3. Transform NPCs into believable inhabitants with routines, relationships and recognizable personalities.
4. Direct cutscenes with the composition, pacing, physical acting and dramatic intention of a professionally produced animated feature.
5. Reconstruct the underlying technology into efficient, compartmentalized systems that support continued development without accumulating unnecessary memory usage or technical debt.

The player should understand why something is happening, who is involved, where it is happening and what their actions have contributed to the situation.

The world should invite curiosity instead of interrupting exploration with unexplained cinematics.

---

# 2. PRODUCTION BUDGET

| Department | Allocation |
|---|---:|
| Core engine reconstruction | $16 |
| Brawl combat overhaul | $22 |
| Classic combat overhaul | $15 |
| Deathblow combat overhaul | $17 |
| Monster skeletons and animation | $17 |
| Event system reconstruction | $20 |
| Cinematic direction and choreography | $23 |
| NPC intelligence and behavior | $15 |
| Towns, buildings and environmental storytelling | $10 |
| Animation Studio improvements | $8 |
| UI and settings reconstruction | $8 |
| Audio, music and visual effects | $6 |
| Memory optimization and Godot preparation | $8 |
| Quality assurance and regression testing | $10 |
| Emergency repairs and packaging | $5 |
| **TOTAL** | **$200** |

## 2.1 Budget checkpoints

| Expenditure | Required milestone |
|---|---|
| $25 | Existing game audited and critical failures reproduced |
| $50 | Core combat and event foundations repaired |
| $75 | Three independently functioning battle systems |
| $100 | NPC interaction and event progression overhaul demonstrated |
| $125 | Cinematic showcase sequences completed |
| $150 | Animation, environment and UI improvements integrated |
| $175 | Feature freeze and comprehensive testing |
| $190 | Release candidate and packaging |
| $200 | Hard spending ceiling and development handoff |

These are planning allocations. Actual expenditure will depend on available models, token pricing, external services and debugging requirements.

The complete scope represents a development roadmap extending beyond the three-day sprint. Priority milestones must remain achievable even if optional departments require future production cycles.

---

# 3. STUDIO DIVISION OF LABOR

## 3.1 CODEX — Technical Development Studio

Codex assumes primary responsibility for:

- Battle engine architecture.
- Brawl mechanics.
- Combat physics.
- Collision detection.
- Hitboxes and hurtboxes.
- Monster skeletons.
- Animation interpolation.
- Camera stabilization.
- Classic and Deathblow technical integration.
- Memory management.
- Asset streaming.
- Resource disposal.
- Performance profiling.
- Automated testing.
- Save compatibility.
- Electron packaging.
- Godot compatibility groundwork.

## 3.2 CLAUDE — Creative Development Studio

Claude assumes primary responsibility for:

- Story continuity.
- Event restructuring.
- NPC personalities.
- Dialogue trees.
- Cinematic direction.
- Character blocking.
- Environmental storytelling.
- Town and city identity.
- Quest progression.
- Relationship development.
- Classic tactical design.
- Deathblow choreography.
- Boss introductions.
- Music direction.
- World progression.
- Narrative quality assurance.

## 3.3 Shared responsibility

Both studios must coordinate on:

- Universal animation definitions.
- Event scripting standards.
- Battle entry and exit.
- Camera ownership.
- Settings registration.
- Audio synchronization.
- Monster relationship effects.
- Cutscene transitions.
- Testing and release integration.

Each studio must claim its work before editing shared files. Integration should happen through reviewed branches and predictable interfaces.

The final release candidate must be independently tested by both studios whenever available.

---

# 4. EVENT SYSTEM RECONSTRUCTION
## PROJECT CONSEQUENCE

**Priority — Critical**

The current event system requires a fundamental review. The principal complaint is that cutscenes sometimes begin without meaningful interaction, appropriate geographical context or sufficient connection to the player's progression.

Every existing event must be catalogued and evaluated.

## 4.1 The golden rule of event design

A major event may begin only when its gameplay and narrative requirements have been satisfied.

These requirements may include:

- Meeting a relevant NPC.
- Speaking to an NPC.
- Accepting an assignment.
- Inspecting an object.
- Entering a relevant building.
- Reaching an appropriate location.
- Completing a prerequisite event.
- Obtaining an important item.
- Reaching an appropriate progression milestone.
- Building a relationship with a character.
- Receiving and acknowledging a message.
- Undertaking a specific journey.
- Deliberately participating in an activity.

Random encounters remain possible when they make geographical and narrative sense.

A random event should emerge from something the player is currently doing.

## 4.2 Examples of event correction

| Existing problem | Revised behavior |
|---|---|
| A story scene starts while walking through an unrelated town | The relevant character appears at an appropriate location and invites interaction |
| A villain appears without introduction | Earlier conversations, reports or environmental clues establish their presence |
| An advanced battle starts during early exploration | Progression and readiness requirements delay its availability |
| A character calls the player a friend before meeting them | Dialogue reflects the relationship history |
| A cutscene interrupts shopping | The event waits until shopping is complete |
| An event begins while driving | The player receives a contextual prompt or must park |
| An NPC appears simultaneously in multiple places | A persistent character-location registry controls availability |
| A completed event triggers again | Persistent completion and reward records prevent repetition |
| A dramatic scene starts immediately after another | A pacing controller establishes an appropriate recovery interval |

---

# 5. UNIVERSAL EVENT LIFECYCLE

Every story event should follow an identifiable lifecycle.

| Stage | Purpose |
|---|---|
| 1. Locked | Prerequisites have not been met |
| 2. Available | The event can be discovered |
| 3. Foreshadowed | Relevant clues become visible |
| 4. Encountered | The player meets the initiating character or object |
| 5. Introduced | The situation is explained |
| 6. Accepted | The player agrees or deliberately proceeds |
| 7. Active | Gameplay objectives are underway |
| 8. Escalating | Complications develop |
| 9. Climax | Battle, confrontation or major decision |
| 10. Resolution | The consequences are established |
| 11. Rewarded | Rewards are delivered exactly once |
| 12. Remembered | NPCs and the environment acknowledge the outcome |

Short interactions can omit unnecessary stages.

Major story arcs should take advantage of the complete lifecycle.

## 5.1 Event eligibility requirements

Every event definition must specify:

- Unique event ID.
- Story chapter.
- Required previous events.
- Required NPC encounters.
- Required geographical region.
- Required town or building.
- Optional recommended monster level.
- Required progression milestones.
- Relevant party requirements.
- Weather requirements, if any.
- Time-of-day requirements, if any.
- Repeatability.
- Cooldown.
- Failure conditions.
- Retry conditions.
- Reward conditions.
- Fallback behavior.
- Save and reload behavior.

## 5.2 Event activation categories

| Category | Activation method |
|---|---|
| Personal | Speak to a specific NPC |
| Investigation | Inspect an object or location |
| Contract | Accept an assignment |
| Story | Complete established narrative requirements |
| Travel | Participate in an appropriate journey |
| Relationship | Spend time with a relevant monster or character |
| Emergency | Witness a nearby, understandable incident |
| Discovery | Explore an unusual location |
| Tournament | Register for a competition |
| Random | Satisfy contextual encounter conditions |
| Environmental | Experience a relevant change in the world |
| Consequence | Return after completing a related event |

## 5.3 Event safety restrictions

Ordinary story events must wait while the player is:

- In battle.
- Using an item.
- Shopping.
- Saving.
- Loading.
- Changing equipment.
- Riding in a vehicle.
- Already participating in a cutscene.
- Editing animations.
- Playing an unrelated minigame.
- Inside a settings screen.
- Participating in another protected interaction.

Travel-specific emergencies, including the train incident, receive explicitly authored exceptions.

---

# 6. THE EVENT PACING DIRECTOR

Create a centralized system responsible for narrative pacing.

The director should understand:

- Current location.
- Current objective.
- Recent completed events.
- Time since the previous major cinematic.
- Current story intensity.
- Player readiness.
- Availability of relevant characters.
- Environmental conditions.
- Recent combat.
- Current player activity.

## 6.1 Proposed pacing classifications

| Event type | Suggested minimum recovery |
|---|---:|
| Ambient conversation | None |
| Short NPC interaction | 10 seconds |
| Minor discovery | 30 seconds |
| Side-quest introduction | 60 seconds |
| Substantial cutscene | 3 minutes |
| Major story confrontation | 5 minutes |
| Boss introduction | 5–10 minutes |
| Major tragedy or emotional sequence | Context-dependent |

These are initial tuning values. Deliberately selecting the next mission can bypass ordinary recovery intervals.

## 6.2 Narrative intensity scale

| Level | Description |
|---|---|
| 0 | Peaceful exploration |
| 1 | Ambient activity |
| 2 | Character interaction |
| 3 | Suspicion or discovery |
| 4 | Developing conflict |
| 5 | Significant confrontation |
| 6 | Dangerous situation |
| 7 | Major battle |
| 8 | Emotional climax |
| 9 | Story-changing revelation |
| 10 | Chapter finale |

The director should avoid stacking unrelated high-intensity sequences.

After an emotionally significant event, the player should have an opportunity to explore, recover or speak with their monsters.

---

# 7. NPC RECONSTRUCTION
## PROJECT CITIZEN

Every important NPC should have an identifiable life outside their immediate quest.

## 7.1 NPC character profile

Each recurring NPC receives:

- Name.
- Age.
- Occupation.
- Home.
- Workplace.
- Personality.
- Daily schedule.
- Hobbies.
- Relationships.
- Personal goals.
- Fears.
- Opinions.
- Favorite monsters.
- Disliked activities.
- Relevant story knowledge.
- Current emotional state.
- Memory of previous encounters.
- Current location.
- Availability conditions.
- Unique animation preferences.

## 7.2 NPC archetypes

| Archetype | Behavior |
|---|---|
| Shopkeeper | Maintains inventory and recognizes regular customers |
| Researcher | Investigates local species and abnormalities |
| Police officer | Responds to incidents and investigates crimes |
| Mechanic | Repairs vehicles and discusses local road conditions |
| Teacher | Provides tutorials and progression advice |
| Rival | Develops a competing team and remembers defeats |
| Child | Plays, explores and interacts with friendly monsters |
| Elder | Shares local history and folklore |
| Criminal | Conceals activity and reacts to investigations |
| Journalist | Reports major events and interviews the player |
| Athlete | Trains and participates in competitions |
| Farmer | Responds to weather and local monster activity |
| Collector | Exchanges rare items and information |
| Traveler | Moves between settlements |
| Doctor | Provides treatment and emergency assignments |
| Performer | Participates in festivals and entertainment |
| Ranger | Protects wilderness and investigates disturbances |
| Engineer | Maintains infrastructure and machinery |
| Chef | Teaches recipes and requests ingredients |
| Driver | Offers transport and discusses travel conditions |

---

# 8. NPC DAILY ROUTINES

Important population centers should change throughout the day.

| Time | Typical behavior |
|---|---|
| 05:00–07:00 | Early workers begin their routines |
| 07:00–09:00 | Shops open and commuters travel |
| 09:00–12:00 | Markets, businesses and schools become active |
| 12:00–14:00 | Lunch breaks and public gatherings |
| 14:00–17:00 | Work, shopping and recreational activity |
| 17:00–19:00 | Commuters return home |
| 19:00–22:00 | Restaurants, entertainment and evening encounters |
| 22:00–00:00 | Night workers and unusual activities |
| 00:00–05:00 | Reduced movement and special nighttime encounters |

NPC simulation should operate at different levels of detail depending on distance from the player.

Distant NPCs can maintain a schedule through compact state records rather than continuous movement simulation.

### Important accessibility rule

Essential characters should never become permanently inaccessible because the player missed a narrow time window. Alternative appointment times, waiting facilities or contact options should be available.

---

# 9. NPC MEMORY AND RELATIONSHIPS

Create persistent relationship records for important characters.

## 9.1 Relationship attributes

- Familiarity.
- Trust.
- Respect.
- Affection.
- Rivalry.
- Suspicion.
- Gratitude.
- Fear.
- Professional reputation.
- Shared experiences.

## 9.2 Dialogue evolution

A mechanic might initially say:

> “Looking for something that'll actually survive these roads?”

After purchasing a vehicle:

> “Still driving the Mizuchi? Thought you'd have wrapped it around a tree by now.”

After assisting the mechanic:

> “You helped me when nobody else would. I've got something special out back.”

After resolving the train incident:

> “Saw what happened on the railway. Didn't realize I was selling cars to a hero.”

Dialogue should acknowledge confirmed player actions and avoid referring to events that never happened.

## 9.3 NPC relationship benefits

- New dialogue branches.
- Discounts.
- Private assignments.
- Unique training challenges.
- Secret locations.
- Rare equipment.
- Alternative mission solutions.
- Help during emergencies.
- Personal cinematic sequences.
- Changes to later story events.

---

# 10. NPC CONVERSATION SYSTEM

## 10.1 Standard conversation options

```text
TALK
├── How are things?
├── Ask about this town
├── Ask about local monsters
├── Ask about recent events
├── Ask about work
├── Discuss your team
├── Challenge to a battle
├── Offer assistance
├── Give an item
└── Goodbye
```

Options should depend on the specific character.

A police officer, restaurant owner and schoolchild should have substantially different conversation opportunities.

## 10.2 Conversation presentation

- Translucent dialogue panels.
- Character portraits.
- Animated facial expressions.
- Visible gestures.
- Optional nameplates.
- Context-sensitive response options.
- History and review.
- Adjustable text speed.
- Instant text option.
- Skip previously viewed dialogue.
- Clear indication of consequences where appropriate.

## 10.3 Character acting

Develop reusable animations for:

- Greeting.
- Laughing.
- Shrugging.
- Looking away.
- Checking a watch.
- Folding arms.
- Leaning against a wall.
- Pointing.
- Sitting down.
- Standing up.
- Investigating an object.
- Looking over a shoulder.
- Expressing disbelief.
- Backing away.
- Becoming angry.
- Showing concern.
- Kneeling beside a monster.
- Handing over an item.
- Receiving an item.
- Using a telephone.
- Reading a document.
- Opening a door.
- Carrying equipment.
- Running toward an emergency.
- Comforting another character.

---

# 11. CINEMATIC DIRECTION
## PROJECT SILVER SCREEN

Every major cutscene must be approached as a directed sequence.

The director should establish:

1. What the player needs to understand.
2. What each character currently wants.
3. What information is being withheld.
4. Where tension originates.
5. Which character controls the scene.
6. How the environment contributes.
7. What changes by the end of the sequence.
8. How control returns to the player.

## 11.1 Cinematic production tiers

| Tier | Scope | Suggested duration |
|---|---|---:|
| S | Chapter finales and major confrontations | 45–150 seconds |
| A | Major character and mission sequences | 20–75 seconds |
| B | Side quests and substantial discoveries | 8–30 seconds |
| C | Short conversations and interactions | 3–12 seconds |
| D | Ambient activity | Continuous or contextual |

Duration should serve the dramatic purpose. Avoid padding a scene to meet a numerical target.

## 11.2 Film direction principles

### Establishing geography

The audience must understand where the characters are standing and how locations connect.

### Motivated camera movement

Every camera movement should reveal information, emphasize emotion or follow action.

### Character blocking

Characters should move around the environment naturally instead of standing in a straight line.

### Reaction shots

Important statements deserve visible responses from other characters.

### Silence

Allow a threatening or emotional moment to breathe before introducing dialogue or music.

### Environmental storytelling

Use nearby buildings, vehicles, television reports, damaged props, crowds and weather to communicate information.

### Physical continuity

Characters holding objects must retain them between shots unless the scene explicitly shows the object being released.

### Screen direction

Maintain spatial consistency throughout conversations and fights.

### Player ownership

Use the player's actual outfit, appearance, monster team and equipment wherever appropriate.

---

# 12. CINEMATIC CAMERA LIBRARY

Develop a reusable library of approximately 40 camera compositions.

| Category | Planned shots |
|---|---:|
| Establishing shots | 5 |
| Dialogue framing | 6 |
| Emotional close-ups | 5 |
| Suspense compositions | 5 |
| Action tracking | 6 |
| Environmental reveals | 4 |
| Monster introductions | 4 |
| Transitions | 5 |
| **Total** | **40** |

Specific compositions include:

- Wide town introduction.
- Character silhouette.
- Over-the-shoulder conversation.
- Low-angle confrontation.
- High-angle vulnerability.
- Slow dramatic push-in.
- Side-profile argument.
- Rear tracking shot.
- Foreground obstruction reveal.
- Doorway framing.
- Object close-up.
- Hand movement detail.
- Monster eye close-up.
- Ground-level approach.
- Vehicle interior.
- Train exterior.
- Moving scenery.
- Reaction cutaway.
- Environmental destruction.
- Emotional aftermath.

## 12.1 Camera safety rules

- All temporary camera overrides must expire.
- Camera distance must remain bounded.
- Field of view must remain valid.
- Camera shake must decay.
- Interrupted scenes must restore the previous camera.
- Scene transitions must clear unused rendering targets.
- Camera controls must return correctly after gameplay resumes.
- Reduced-motion settings must be respected.

---

# 13. CINEMATIC SHOWCASE ONE
## THE TOLL BRIDGE — BRIDGET'S LAST SHIFT

**Production tier:** S  
**Theme:** Suspicion, responsibility and the consequences of neglect.  
**Gameplay:** Investigation, conversation, confrontation and boss battle.

Preserve the existing toll gate, Bridget, Toll, encounter outcomes, fusion-related rewards and progression flags.

The following additions are proposed creative enhancements.

## Sequence 1 — The approach

The player drives toward the bridge.

Traffic becomes noticeably scarce.

A damaged warning sign leans toward the roadside. A distant amber light flashes through the trees.

The music gradually recedes.

The player hears the faint mechanical sound of an improperly functioning barrier.

An abandoned vehicle sits near the shoulder.

The road bends, revealing the checkpoint.

### Player control

The player retains control until reaching the designated parking area.

The vehicle stops safely. The player steps outside.

The cinematic has not started.

## Sequence 2 — Environmental investigation

The player may investigate:

- The abandoned vehicle.
- Damage on the barrier.
- A discarded toll receipt.
- Unusual marks on the pavement.
- The checkpoint telephone.
- Bridget's booth.
- A damaged security camera.

Each discovery provides optional information.

The player's lead monster reacts to unusual sounds coming from beneath or beyond the bridge.

## Sequence 3 — Meeting Bridget

Bridget stands beside the checkpoint, visibly exhausted.

The player must approach her and deliberately interact.

Only then does the directed sequence begin.

### Proposed dialogue

**BRIDGET**

> “Road's closed.”

She continues looking toward the bridge.

**PLAYER RESPONSE OPTIONS**

- “What happened?”
- “I need to get through.”
- “Is somebody hurt?”
- “What's making that noise?”
- “I'll come back later.”

Bridget's responses change depending on what the player investigated.

If the player asks about the noise, she stops briefly.

> “You heard it too?”

A distant metallic impact interrupts the conversation.

Bridget looks toward the barrier.

The player's monster steps forward.

## Sequence 4 — The reveal

**Shot 1:** Tight framing on Bridget's expression.

**Shot 2:** Her hand slowly lowers the radio.

**Shot 3:** The barrier vibrates.

**Shot 4:** A loose bolt falls onto the pavement.

**Shot 5:** The player's monster enters a defensive stance.

**Shot 6:** Wide shot of the apparently empty bridge.

A moment of silence.

Something moves.

Toll emerges into view.

Allow the creature's size, movement and sound to establish the danger before displaying its name.

## Sequence 5 — Player decision

- Confront Toll.
- Investigate further.
- Ask Bridget about previous attempts.
- Prepare the team.
- Leave.

The player receives a clear opportunity to save and prepare.

## Sequence 6 — The battle

The bridge becomes the actual arena.

Environmental details include:

- Flashing checkpoint lights.
- Moving barrier arms.
- Wind-blown paperwork.
- Passing clouds.
- Distant traffic.
- Damaged road markings.
- Bridget sheltering behind the booth.
- Camera-safe boundaries.

Classic receives tactical terrain effects.

Brawl receives physical environmental interactions.

Deathblow receives bridge-specific choreography.

## Sequence 7 — The aftermath

Preserve all existing choices involving Toll.

After resolution:

- Bridget responds to the player's decision.
- The barrier opens correctly.
- Traffic gradually resumes.
- The player's monster receives an appropriate reaction.
- Returning later reveals changes to the checkpoint.
- The event cannot repeat accidentally.

### Required tests

- Arrive on foot.
- Arrive in each vehicle.
- Approach from both directions.
- Walk away without speaking.
- Speak and decline.
- Lose and return.
- Win through Classic.
- Win through Brawl.
- Win through Deathblow.
- Save and reload before the confrontation.
- Save and reload after the confrontation.
- Verify bridge connectivity and existing rewards.

---

# 14. CINEMATIC SHOWCASE TWO
## THE TRAIN — SIX PASSENGERS TOO MANY

**Production tier:** S  
**Theme:** A peaceful journey interrupted by an organized criminal operation.  
**Gameplay:** Investigation, suspense, monster intervention, rescue and the existing train action sequence.

The direction should combine the warmth of a colorful monster adventure with grounded crime-drama tension.

The sequence should become unsettling gradually.

## Sequence 1 — Boarding

The player purchases a ticket and selects a destination.

At the station:

- A family discusses its vacation.
- A conductor checks tickets.
- A vendor sells refreshments.
- A passenger struggles with luggage.
- A mechanic inspects the carriages.
- The player's monster watches the passing trains.

Several apparently ordinary passengers board separately.

There is no dramatic villain introduction.

## Sequence 2 — The journey

The train leaves the station.

The camera briefly follows the exterior before returning to the player's carriage.

The player can:

- Walk between accessible carriages.
- Speak to passengers.
- Purchase food.
- Sit down.
- Look through the window.
- Speak to the conductor.
- Interact with their lead monster.
- Investigate unusual activity.

The event remains dormant until the appropriate travel conditions are reached.

## Sequence 3 — Foreshadowing

Subtle details indicate that something is wrong.

- A passenger repeatedly checks the time.
- Someone enters a restricted carriage.
- The conductor receives a confusing radio message.
- A suitcase moves unexpectedly.
- A passenger notices a missing monster carrier.
- The player's monster becomes restless.
- The train's public announcement cuts out.

Optional investigation changes what the player knows when the confrontation begins.

## Sequence 4 — The silence

The train enters a tunnel.

The carriage lights flicker.

The music stops.

The camera follows a paper cup moving across a table as the train slows unexpectedly.

A passenger looks up.

A distant door closes.

The player's monster turns toward the rear of the carriage.

A voice is heard through the adjacent compartment.

The camera remains with the passengers.

## Sequence 5 — The takeover

Six members of Vane's criminal organization reveal themselves.

Each should have a distinct appearance, attitude and narrative function.

| Character | Narrative function |
|---|---|
| The Captain | Controls the confrontation |
| The Enforcer | Creates immediate physical danger |
| The Collector | Interested in the stolen monsters |
| The Technician | Associated with the interrupted train systems |
| The Impatient Recruit | Creates instability within the group |
| The Silent Veteran | Represents the most serious threat |

Their behavior should communicate that they are organized and dangerous.

The player recognizes the danger through character acting, passenger reactions and environmental changes.

## Sequence 6 — The intervention

The lead monster notices an opportunity to protect the player.

Its behavior changes according to anatomy and personality.

- A small monster slips through a confined space.
- A large monster forces room for endangered passengers.
- A winged monster uses the carriage's vertical space.
- A protective monster immediately places itself between the player and the threat.
- A mechanical monster reacts to the disrupted environment.

The existing action minigame begins through a seamless transition.

## Sequence 7 — Gameplay escalation

Preserve the existing train encounter while expanding its objectives.

Possible objectives include:

- Protect passengers.
- Recover stolen monster carriers.
- Locate the conductor.
- Restore communication.
- Reunite separated passengers.
- Reach the next carriage.
- Prevent further theft.
- Confront the remaining members of the group.

The encounter should recognize different outcomes and optional objectives.

## Sequence 8 — Battle transition

The player reaches a major confrontation.

The combat system remains whichever mode the player selected.

- Classic uses carriage-specific tactical conditions.
- Brawl uses physically constrained but playable arena boundaries.
- Deathblow uses hand-authored close-quarters choreography.

The environment should maintain continuity with the train's movement, lighting and damage.

## Sequence 9 — Resolution

The train reaches a station or safe stopping point.

Emergency personnel arrive.

Passengers react to the player's performance.

The player's monster receives a quiet moment of recognition.

Evidence establishes the connection to Vane.

A surviving passenger, investigator or journalist may become a recurring character.

## Sequence 10 — Long-term consequences

- News reports acknowledge the incident.
- Train passengers recognize the player.
- Railway staff remember the outcome.
- Security visibly changes.
- Captured evidence opens further investigations.
- Future journeys reference the event.
- The complete takeover does not repeat without narrative justification.

---

# 15. CINEMATIC SHOWCASE THREE
## TANSY'S OPENING — THE FIRST MORNING

**Production tier:** S

The opening needs to establish the island, the player's identity and the emotional importance of monsters.

### Proposed sequence

1. Morning light crosses the island.
2. Wild monsters begin their routines.
3. A train passes through the countryside.
4. A market opens.
5. A researcher arrives at the laboratory.
6. The camera approaches the player's hometown.
7. The player wakes.
8. Character creation occurs through the established confirmation hook.
9. Clothing and appearance are reflected immediately.
10. Tansy's introduction establishes her experience and personality.
11. The player meets the starter monsters individually.
12. Each starter demonstrates recognizable behavior.
13. The player chooses a partner.
14. The selected monster reacts.
15. The first objective is introduced through conversation.
16. The player receives control.

### Preservation requirements

- Continue skips character creation.
- Existing saves remain compatible.
- Character creation remains free.
- No automatic purchases.
- No changes to shop prices.
- Island names remain unchanged.
- Seeded world generation remains unchanged.

---

# 16. EXISTING EVENT AUDIT

The first production task is to inventory every existing event, film, encounter and cutscene from the actual release branch.

Each event receives a review sheet.

## EVENT REVIEW TEMPLATE

**Event name:**  
**Event ID:**  
**Current location:**  
**Current chapter:**  
**Initiating NPC:**  
**Current trigger:**  
**Required player progression:**  
**Recommended monster level:**  
**Narrative purpose:**  
**Relevant previous events:**  
**Current gameplay objective:**  
**Current outcome:**  
**Current reward:**  
**Repeatable:**  
**Failure recovery:**  
**Known problems:**  
**Required changes:**  
**New cinematic tier:**  
**Required props:**  
**Required animations:**  
**Required camera shots:**  
**Required dialogue:**  
**Save compatibility verified:**  
**Classic verified:**  
**Brawl verified:**  
**Deathblow verified:**  
**Final recommendation:** KEEP / REFINE / REBUILD / RETIRE

## 16.1 Twelve-pass event review

1. Inventory.
2. Trigger validation.
3. Progression validation.
4. Geographic validation.
5. NPC continuity.
6. Dialogue rewriting.
7. Character blocking.
8. Environmental integration.
9. Camera direction.
10. Animation and sound.
11. Failure and save recovery.
12. Independent playtesting.

Existing events should be repaired before adding large quantities of new content.

---

# 17. NEW EVENT EXPANSION TARGET

Following the audit, establish a production library of 150 additional event concepts.

| Category | Events |
|---|---:|
| Character-driven story quests | 20 |
| Monster relationship events | 20 |
| Cinematic battle encounters | 20 |
| Criminal investigations | 12 |
| Town-specific mysteries | 12 |
| Transportation events | 8 |
| Environmental emergencies | 8 |
| Action minigames | 12 |
| Rival encounters | 10 |
| Research assignments | 8 |
| Camp and friendship events | 8 |
| Secret boss encounters | 6 |
| Postgame discoveries | 6 |
| **Total** | **150** |

## 17.1 Example event concepts

| Event | Activation | Gameplay |
|---|---|---|
| The Empty Platform | Speak to a railway employee | Investigation |
| Engine Trouble | Visit a mechanic after purchasing a vehicle | Driving challenge |
| Someone Else's Monster | Meet a distressed owner | Tracking and relationship |
| The Last Delivery | Accept a delivery contract | Timed travel |
| Midnight Frequency | Inspect a malfunctioning radio | Mystery |
| False Champion | Attend a local tournament | Battle and investigation |
| Something Below | Investigate unusual bridge sounds | Underground encounter |
| The Missing Portrait | Speak to a museum curator | Exploration |
| Wrong Address | Receive an incorrectly delivered package | Branching story |
| The Quiet House | Ask neighbors about an abandoned building | Suspense |
| Old Debts | Revisit a previously assisted NPC | Relationship consequence |
| The Unfinished Match | Meet a retired trainer | Cinematic battle |
| Stray Voltage | Visit a malfunctioning laboratory | Environmental puzzle |
| A Friend of a Friend | Reach a relationship milestone | Character introduction |
| The Passenger List | Investigate evidence after the train event | Criminal investigation |
| The Spare Key | Gain a shopkeeper's trust | Hidden exploration |
| The Other Side of Town | Meet a nighttime worker | Urban discovery |
| The Champion's Breakfast | Visit a restaurant after a tournament | Social encounter |
| The Monster That Wouldn't Fight | Speak to a concerned researcher | Emotional story |
| One Last Lap | Complete the existing racing challenge | Driving rivalry |

These are expansion concepts awaiting approval and integration with established lore.

---

# 18. COMBAT SYSTEM IDENTITY

All three combat systems must remain distinct.

| Design element | Classic | Brawl | Deathblow |
|---|---|---|---|
| Genre | Tactical RPG | Arena fighter | Command-combination RPG |
| Primary skill | Strategy | Execution | Rhythm |
| Decision structure | Turn selection | Continuous control | Sequence construction |
| Resource | Technique points | Super meter | Action points |
| Movement | Tactical | Free movement | Choreographed |
| Defense | Preparation | Active reactions | Timed responses |
| Team system | Formations | Tags and assists | Partner combinations |
| Camera | Tactical framing | Real-time tracking | Cinematic direction |
| UI | Command panels | Fighting HUD | Timing interface |
| Progression | Tactical mastery | Technical mastery | Technique discovery |

The permanent monster collection remains shared.

Temporary combat rules, meters, input systems and presentation remain isolated.

---

# 19. CLASSIC DEVELOPMENT REQUIREMENTS

## PROJECT GRANDMASTER

### Core features

- Tactical initiative timeline.
- Independent turn scheduler.
- Technique point economy.
- Formation management.
- Tactical stances.
- Elemental interaction previews.
- Status effect descriptions.
- Enemy intent options.
- Action priority preview.
- Environmental conditions.
- Strategic switching.
- Interception commands.
- Preparation actions.
- Counter orders.
- Team protection.
- Resource conservation.
- Tactical boss encounters.
- Optional battle speed settings.
- Automatic battle summaries.
- Independent difficulty settings.

### Classic combat loop

1. Evaluate battlefield conditions.
2. Inspect initiative.
3. Select a command.
4. Preview expected consequences.
5. Confirm action.
6. Resolve priority.
7. Execute animation.
8. Apply effects.
9. Update conditions.
10. Begin the next decision.

### Production targets

- 120 technique definitions.
- 10 tactical stances.
- 12 boss archetypes.
- 15 additional tactical conditions.
- 10 challenge formats.

Classic must remain fully playable without rhythm inputs or real-time defensive demands.

---

# 20. BRAWL DEVELOPMENT REQUIREMENTS

## PROJECT INSTINCT

### Critical fixes

- Super camera instability.
- Excessive zoom.
- Kaleidoscope rendering failure.
- Invalid camera transitions.
- Excessive KO slowdown.
- Excessive super slowdown.
- Long-range grab detection.
- Incorrect melee contact.
- Guard displacement.
- Missed buffered inputs.
- Inconsistent hitstun.
- Excessive airborne tracking.

### New gameplay mechanics

- Ground grabs.
- Air grabs.
- Anti-air catches.
- Grab conversions.
- Directional throws.
- Technical throw escapes.
- Mid-combo defensive actions.
- Light and Heavy simultaneous cancel.
- Super interruption.
- Sidestepping.
- Ducking.
- Weaving.
- Counterattacks.
- Air recovery.
- Wall recovery.
- Ground bounce.
- Wall rebound.
- Tag extensions.
- Assist interceptions.
- Partner rescues.
- Armor-breaking techniques.
- Environmental attacks.
- Charged attacks.
- Precision reversals.

### Proposed combat timing

| Mechanic | Target |
|---|---:|
| Light attack startup | 6–9 frames |
| Heavy attack startup | 13–20 frames |
| Standing grab startup | 10 frames |
| Air grab startup | 8 frames |
| Perfect guard | Approximately 100 ms |
| Throw escape | Approximately 180 ms |
| Input buffer | 180–240 ms |
| KO slowdown | Maximum 1 second |
| Super introductory slowdown | Maximum 1 second |
| Camera recovery | 250–400 ms |

All values require testing with the actual monster rigs and animations.

### Combo protection

- Progressive damage scaling.
- Limited juggle budget.
- Increased gravity during extended combos.
- Limited wall rebounds.
- Limited ground rebounds.
- Reduced repeated-move effectiveness.
- Shared scaling through tag transitions.
- Recovery opportunities.
- No infinite meter refunds.
- No permanent stun loops.

---

# 21. DEATHBLOW DEVELOPMENT REQUIREMENTS

## PROJECT CRESCENDO

### Core features

- Action-point construction.
- Planned attack sequences.
- Learned combinations.
- Technique discovery.
- Rhythm-based execution.
- Defensive additions.
- Precision scoring.
- Mastery progression.
- Elemental finishers.
- Anatomy-specific choreography.
- Partner Deathblows.
- Weapon-specific combinations.
- Timing calibration.
- Sequence rehearsal.
- Optional assisted execution.

### Proposed AP costs

| Command | AP |
|---|---:|
| Light | 1 |
| Heavy | 2 |
| Technique | 3 |
| Launcher | 2 |
| Pursuit | 1 |
| Feint | 1 |
| Grapple | 2 |

### Timing targets

| Rating | Accuracy |
|---|---:|
| Perfect | ±45 ms |
| Excellent | ±85 ms |
| Good | ±135 ms |
| Acceptable | ±200 ms |
| Miss | Outside accepted timing |

### Proposed library

- 12 beginner techniques.
- 20 intermediate techniques.
- 24 advanced techniques.
- 24 elemental combinations.
- 24 anatomy-specific combinations.
- 16 weapon combinations.
- 12 partner combinations.
- 8 legendary techniques.
- 10 secret techniques.

**Total production target — 150 Deathblows.**

---

# 22. SUPER CLASH AND CINEMATIC COMBAT

Develop separate interactive contests appropriate to the attack being performed.

| Contest | Application |
|---|---|
| Rush prediction | Rapid close-range assault |
| Six-beat precision | Standard cinematic super |
| Seventh-beat climax | Advanced ultimate |
| Grapple struggle | Major throw |
| Counter duel | Defensive reversal |
| Energy clash | Compatible ranged supers |
| Partner intervention | Team ultimate |

## Presentation

- Animated input lanes.
- Opposing portraits.
- Visible timing rings.
- Gold precision highlights.
- Individual input sounds.
- Advantage indicators.
- Cinematic reaction shots.
- Success and failure choreography.
- Optional simplified controls.
- Reduced-motion presentation.

Full contests should have cooldowns and abbreviated repeat versions to prevent ordinary fights becoming excessively long.

---

# 23. MONSTER SKELETON AND ANIMATION RECONSTRUCTION

## Universal rig requirements

- Root.
- Pelvis.
- Lower spine.
- Middle spine.
- Upper spine.
- Neck.
- Head.
- Jaw.
- Eyes.
- Ears.
- Clavicles.
- Shoulders.
- Elbows.
- Wrists.
- Hands.
- Fingers.
- Hips.
- Knees.
- Ankles.
- Feet.
- Toes.
- Tail chains.
- Wing chains.
- Additional anatomy-specific joints.

### Animation technology

- Foot planting.
- Inverse kinematics.
- Elbow and knee constraints.
- Wrist alignment.
- Shoulder articulation.
- Pelvic rotation.
- Weight transfer.
- Spine compression.
- Motion blending.
- Root-motion limits.
- Secondary motion.
- Breathing.
- Directional reactions.
- Landing compression.
- Physical contact synchronization.
- Animation retargeting.

### Initial production library

| Category | Clips |
|---|---:|
| Movement | 16 |
| Normal attacks | 24 |
| Heavy attacks | 16 |
| Ground throws | 10 |
| Air throws | 8 |
| Counters | 12 |
| Defensive movement | 14 |
| Hit reactions | 24 |
| Knockdowns and recovery | 12 |
| Super introductions | 12 |
| Team interactions | 12 |
| Victory and defeat | 10 |
| **Total** | **170** |

Monsters remain the combatants. Human trainers should participate through direction, reactions, story sequences and appropriate non-monster gameplay.

---

# 24. ANIMATION STUDIO 2.0

## Editor production requirements

### Timeline

- Multiple characters.
- Animation layers.
- Camera tracks.
- Sound tracks.
- Effect tracks.
- Expression tracks.
- Keyframe grouping.
- Curve editing.
- Frame snapping.
- Onion skinning.

### Detection

- Persistent fighter identity.
- Separate opponent tracking.
- Occlusion handling.
- Manual skeleton correction.
- Confidence indicators.
- Knee direction constraints.
- Elbow direction constraints.
- Foot contact analysis.
- Camera movement compensation.
- Correctable reference anchors.

### Combat authoring

- Hitbox editing.
- Hurtbox editing.
- Active frame adjustment.
- Cancel windows.
- Impact markers.
- Throw contact anchors.
- Root-motion curves.
- Two-fighter preview.
- Damage simulation.
- Environmental collision preview.

### File production

- JSON import and export.
- Animation presets.
- GLB model support.
- Video references.
- Blender-assisted conversion.
- FBX-assisted conversion.
- Batch retargeting.
- Automatic drafts.
- Undo history.
- Animation validation.

Actual training of pose-detection models requires appropriately labeled examples, working training infrastructure and measurable validation. Manual corrections should be preserved as potential calibration data.

---

# 25. WORLD AND CITY REFURBISHMENT

Each settlement should receive a recognizable economic, architectural and cultural identity.

## Settlement audit

Record:

- Settlement name.
- Population.
- Architecture.
- Principal industry.
- Local history.
- Monster population.
- Shops.
- Transportation.
- Landmarks.
- Important NPCs.
- Existing events.
- Hidden discoveries.
- Missing interiors.
- Missing interactions.
- Opportunities for future development.

## Building requirements

Every accessible building should provide at least one meaningful interaction.

Possible content includes:

- Conversations.
- Lore documents.
- Computers.
- Hidden items.
- Training challenges.
- Monster encounters.
- Research.
- Shopping.
- Recipes.
- Equipment.
- Side quests.
- Relationships.
- Environmental puzzles.
- Optional battles.
- Story clues.

Avoid placing identical battle encounters inside every building. Variety and environmental logic should determine the content.

## Computer interactions

- Local news.
- Research databases.
- Personal correspondence.
- Delivery schedules.
- Tournament records.
- Monster sightings.
- Archived photographs.
- Public transportation information.
- Missing-person reports.
- Local folklore.
- Investigation evidence.
- Optional puzzle interfaces.

---

# 26. CAMP AND RELATIONSHIP EXPANSION

## Monster conversations

Players should be able to discuss:

- Recent battles.
- Favorite foods.
- Current location.
- Other team members.
- Previous defeats.
- Fears.
- Training.
- Exploration.
- Weather.
- Memories.
- Recent story events.
- The monster's original capture.
- Equipment preferences.
- Rival encounters.
- Future plans.

## Camp activities

- Fetch.
- Obstacle courses.
- Hide and seek.
- Reaction training.
- Target practice.
- Swimming.
- Racing.
- Treasure hunting.
- Balance challenges.
- Cooking.
- Grooming.
- Sparring.
- Team coordination.
- Photography.
- Free exploration within camp boundaries.

## Relationship consequences

- Personalized idle animations.
- Special greetings.
- Unique battle introductions.
- Cooperative techniques.
- Emotional story moments.
- Rescue sequences.
- Camp discoveries.
- Individual monster memories.
- Special victory celebrations.

---

# 27. UI AND SETTINGS RECONSTRUCTION

All settings should be managed through a single validated registry.

## Settings categories

1. General.
2. Display.
3. Audio.
4. Controls.
5. Accessibility.
6. Classic.
7. Brawl.
8. Deathblow.
9. Cinematics.
10. Animation Studio.
11. Performance.
12. Save management.

## Cinematic settings

- Full cinematics.
- Short cinematics.
- Minimal cinematics.
- Skip previously viewed scenes.
- Automatic dialogue.
- Dialogue speed.
- Subtitle size.
- Camera shake intensity.
- Camera movement intensity.
- Letterboxing.
- Flash reduction.
- Film grain.
- Cinematic music volume.
- Ambient sound volume.

## Settings verification

Every setting must:

- Have a valid default.
- Apply immediately when appropriate.
- Persist after restarting.
- Restore after loading.
- Support category reset.
- Avoid unrelated gameplay changes.
- Support keyboard and mouse.
- Remain readable at relevant resolutions.
- Respect accessibility requirements.
- Receive a functional test.

---

# 28. ENGINE ARCHITECTURE
## PROJECT LIGHTHOUSE

The game should gradually move toward independently managed components.

| Module | Responsibility |
|---|---|
| Core | Time, math, randomness and lifecycle |
| World | Geography and active regions |
| NPC | Identity, schedules and relationships |
| Events | Eligibility, objectives and progression |
| Cinematics | Direction, timelines and scene ownership |
| Animation | Skeletons, poses and blending |
| Classic | Turn-based tactical combat |
| Brawl | Real-time physical combat |
| Deathblow | AP and rhythm combat |
| Camera | Shot selection and transitions |
| Effects | Particles and visual presentation |
| Audio | Music, ambience and effects |
| UI | Menus and presentation |
| Settings | Configuration and validation |
| Saves | Persistence and migration |
| Resources | Loading, caching and disposal |
| Diagnostics | Testing and profiling |
| Platform | Browser, Electron and Godot adapters |

### Ownership requirements

- One active battle controller.
- One active camera director.
- One event lifecycle owner.
- One settings registry.
- One save coordinator.
- Explicit resource ownership.
- Explicit cleanup after every scene.
- No uncontrolled accumulation of global function overrides.
- No duplicated reward processing.

---

# 29. MEMORY AND PERFORMANCE OPTIMIZATION

## Proposed managed-memory targets

| Category | Target |
|---|---:|
| Persistent game data | 24 MB |
| World data | 64 MB |
| Monster geometry | 32 MB |
| Animation data | 24 MB |
| UI | 16 MB |
| Audio buffers | 48 MB |
| Combat resources | 32 MB |
| Temporary effects | 16 MB |
| Working buffers | 32 MB |
| **Total** | **288 MB** |

These figures require profiling. Electron, Chromium, GPU and operating-system allocations must be measured separately.

## Optimization requirements

- Lazy loading.
- Regional world streaming.
- Shared monster geometry.
- Instanced scenery.
- Material caching.
- Texture reuse.
- Animation caching.
- Packed numeric data.
- Limited particle pools.
- Limited afterimages.
- Reusable collision structures.
- Reduced distant NPC simulation.
- Audio streaming.
- Explicit scene disposal.
- Memory leak detection.
- Frame-time monitoring.
- Shader preparation.
- Quality profiles.

## Performance targets

- Stable 60 FPS on supported hardware.
- Consistent input handling across frame rates.
- No sustained memory growth across repeated encounters.
- No unnecessary loading of inactive combat systems.
- No permanent rendering resources left behind by cinematics.
- No visible freezing caused by ordinary NPC or event updates.

---

# 30. GODOT COMPATIBILITY
## PROJECT BRIDGE

Maintain JavaScript and Electron as supported production platforms while creating portable content definitions.

| Resource | Shared format |
|---|---|
| Monsters | JSON |
| Moves | JSON |
| Equipment | JSON |
| Balance | JSON |
| Animation timelines | Versioned JSON |
| Models | GLB/glTF |
| Dialogue | JSON |
| Cinematics | Timeline JSON |
| Event conditions | Declarative JSON |
| Audio | OGG/WAV |
| Textures | PNG/WebP |
| Saves | Versioned JSON |

### Godot development milestones

1. Import one monster.
2. Import equipment.
3. Reproduce a skeletal animation.
4. Import an environment.
5. Execute a shared cinematic timeline.
6. Resolve a shared Classic command.
7. Demonstrate a basic Brawl exchange.
8. Read a compatible saved-game export.
9. Demonstrate an NPC conversation.
10. Complete a small playable vertical slice.

A complete Godot migration remains a future development project.

---

# 31. QUALITY ASSURANCE AND REGRESSION

## Planned testing library

| Department | Scenarios |
|---|---:|
| Core battle lifecycle | 60 |
| Classic | 100 |
| Brawl | 150 |
| Deathblow | 100 |
| Team mechanics | 60 |
| Animation | 80 |
| Camera | 60 |
| Settings | 120 |
| Save compatibility | 50 |
| Event eligibility | 150 |
| NPC continuity | 100 |
| Cinematic transitions | 100 |
| World and vehicles | 50 |
| Performance and memory | 40 |
| Electron packaging | 30 |
| Godot data compatibility | 30 |
| **TOTAL** | **1,280** |

These are planned scenarios for the continuing QA library.

## Mandatory release checks

- [ ] New Game works.
- [ ] Continue skips character creation.
- [ ] Existing save files load.
- [ ] All six save slots operate independently.
- [ ] Corrupted-save recovery works.
- [ ] Existing island names remain unchanged.
- [ ] Seeded world generation remains compatible.
- [ ] Classic never silently switches modes.
- [ ] Brawl never silently switches modes.
- [ ] Deathblow never silently switches modes.
- [ ] Settings persist after restarting.
- [ ] Combat rewards are delivered once.
- [ ] Cutscene rewards are delivered once.
- [ ] NPCs appear in appropriate locations.
- [ ] Major events require appropriate activation.
- [ ] Event prerequisites survive reload.
- [ ] Toll gate works from both directions.
- [ ] Train incident resolves correctly.
- [ ] Vehicle ownership survives reload.
- [ ] Camera recovers after supers.
- [ ] Camera recovers after interrupted scenes.
- [ ] No combat animation leaves a fighter permanently immobilized.
- [ ] No ordinary event interrupts protected gameplay.
- [ ] Both story endings remain reachable.
- [ ] Offline Windows executable launches.
- [ ] Windows installer builds correctly.
- [ ] Long sessions show no sustained memory leak.

---

# 32. THREE-DAY PRODUCTION SCHEDULE

## DAY ONE — THE 12TH
### REPAIR AND RECONSTRUCTION

**Budget target — $65**

### Codex

- Establish performance baselines.
- Reproduce camera failures.
- Repair hitboxes.
- Correct KO and super slowdown.
- Implement air grabs.
- Improve super cancellation.
- Establish combat lifecycle separation.
- Audit resource ownership.
- Build critical regression tests.

### Claude

- Inventory all existing events.
- Identify unjustified automatic scenes.
- Establish NPC interaction prerequisites.
- Audit geographical and progression requirements.
- Review NPC continuity.
- Design the revised toll bridge scene.
- Design the revised train scene.
- Audit Classic and Deathblow.

### End-of-day demonstration

- Stable Brawl camera.
- Ground and air grab combinations.
- Functional Classic battle.
- Functional Deathblow battle.
- Event that waits for NPC interaction.
- An event that correctly rejects an inappropriate location.
- Initial memory and performance report.

---

## DAY TWO — THE 13TH
### CHARACTER, CINEMA AND COMBAT IDENTITY

**Budget target — $75**

### Codex

- Combat mechanics expansion.
- Skeleton refinement.
- Throw contact synchronization.
- Classic technical integration.
- Deathblow timing integration.
- Cinematic camera improvements.
- Resource pools.
- Animation Studio improvements.
- Godot-compatible definitions.

### Claude

- Direct revised toll bridge sequence.
- Direct revised train sequence.
- Improve Tansy's opening.
- Introduce NPC routines.
- Expand dialogue branches.
- Establish environmental storytelling.
- Integrate Classic tactical choices.
- Integrate Deathblow discovery.
- Refurbish priority story events.

### End-of-day demonstration

- One complete investigation event.
- One substantial cinematic battle.
- One relationship-driven interaction.
- One train sequence.
- One toll bridge sequence.
- The same monsters fighting through all three distinct combat systems.

---

## DAY THREE — THE 14TH
### INTEGRATION, DESTRUCTION TESTING AND RELEASE

**Budget target — $60**

### Codex

- Memory profiling.
- Performance optimization.
- Collision stress testing.
- Combat regression.
- Settings validation.
- Save migration testing.
- Electron packaging.
- Release verification.

### Claude

- Story progression checks.
- NPC continuity review.
- Cinematic review.
- Dialogue proofreading.
- Event interruption tests.
- Alternate outcome testing.
- Environmental review.
- Release documentation.

### Joint responsibilities

- Resolve merge conflicts.
- Review each other's changes.
- Freeze optional features.
- Verify the release candidate.
- Record comparison footage.
- Prepare rollback materials.
- Report unfinished features honestly.
- Obtain final release approval.

---

# 33. RELEASE PRIORITIES

## P0 — Critical

- Camera stability.
- Correct combat hitboxes.
- Functional battle-mode selection.
- Event activation requirements.
- NPC interaction requirements.
- Save compatibility.
- No duplicate rewards.
- No progression softlocks.
- Settings reliability.
- Working Windows executable.

## P1 — Major improvements

- Air grabs.
- Super cancellations.
- Classic tactical commands.
- Deathblow combination discovery.
- Revised toll bridge cinematic.
- Revised train cinematic.
- Improved character acting.
- NPC memory.
- Animation refinement.
- Memory management.

## P2 — Extensive additions

- Additional move libraries.
- New side quests.
- City refurbishment.
- Environmental combat.
- Advanced NPC schedules.
- Expanded camp activities.
- Additional cinematics.
- Training mode.
- Animation Studio expansion.
- Godot prototype.

## P3 — Future milestones

- Full Godot migration.
- Complete cinematic refurbishment.
- Advanced simulation of every settlement.
- Expanded postgame campaigns.
- Replay theatre.
- Full production move library.
- Large-scale tournament systems.

---

# 34. FINAL DELIVERABLES

The production sprint should leave behind:

1. Integrated development branch.
2. Reviewed release candidate.
3. Windows portable executable.
4. Windows installer.
5. Existing stable version preserved.
6. Combat comparison footage.
7. Cinematic comparison footage.
8. Event inventory.
9. NPC relationship documentation.
10. Settings verification report.
11. Save compatibility report.
12. Performance benchmark report.
13. Memory usage report.
14. Regression test results.
15. Updated animation definitions.
16. Portable content specifications.
17. Known issues register.
18. Remaining production backlog.
19. Rollback instructions.
20. Development handoff for both studios.

---

# 35. EXECUTIVE ACCEPTANCE CRITERIA

The Creative Director should be able to answer yes to the following questions before approving the milestone.

### World

- Does the world make sense?
- Do characters belong where they appear?
- Does exploration feel rewarding?
- Do towns have recognizable identities?
- Do the player's actions have consequences?

### Events

- Does the player understand why an event started?
- Has the player met the relevant characters?
- Is the event appropriate for the player's progression?
- Can the player decline or prepare when appropriate?
- Does the world remember the result?

### Cinematics

- Is every important shot intentional?
- Do characters physically express emotion?
- Are monsters treated as living participants?
- Is tension established before confrontation?
- Does the camera support the action?
- Does gameplay resume naturally?

### Combat

- Does Classic reward intelligence?
- Does Brawl reward execution?
- Does Deathblow reward rhythm and discovery?
- Does each system have its own identity?
- Can players trust the controls?
- Are attacks physically convincing?

### Technology

- Can the game run for hours without degrading?
- Can settings be changed without breaking unrelated systems?
- Can existing players continue their saves?
- Can future content be added without rewriting the entire game?
- Can the project gradually transition toward Godot?

---

# 36. FINAL DIRECTIVE TO BOTH STUDIOS

Splicewild should be developed with the discipline of a professional production.

Every punch should have weight.

Every monster should have personality.

Every NPC should have a reason to exist.

Every event should have a cause.

Every cutscene should have a director.

Every environment should tell a story.

Every combat system should have its own identity.

Every setting should work.

Every save should be protected.

Every feature should justify its cost.

**The player should feel that the world was already alive before they arrived and will continue to change because they were there.**

---

**END OF MASTER PRODUCTION PLAN**

**PROJECT OVERDRIVE**  
**Proposed budget:** $200  
**Production window:** 12th–14th  
**Development studios:** Codex and Claude  
**Creative approval:** The Boss  
**Current status:** Planning only

No development work, external spending, agent deployment or scheduling has been initiated.