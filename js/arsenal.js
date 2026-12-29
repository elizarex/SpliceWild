/* One hundred weapons in twenty families. The family decides how it is held, how it moves and what rhythm it plays;
   the perks after it decide what it does. Every description is written from the numbers, so the two cannot disagree. */
const FAM={
  pistol:{n:'Pistol',far:1,t:'Shoots. Quick, even beats.',beat:b=>b.map(x=>x*.85)},
  auto:{n:'Automatic',far:1,t:'Shoots. One slow beat, then a rattle of fast ones.',beat:b=>[b[0],...Array(Math.min(6,b.length+1)).fill(0).map(()=>330)]},
  shotgun:{n:'Shotgun',far:1,t:'Shoots. Two heavy beats with a pump between them.',beat:b=>[720,860]},
  sniper:{n:'Long rifle',far:1,t:'Shoots. A single beat, and a narrow one. All of it or none of it.',beat:b=>[1150]},
  launcher:{n:'Launcher',far:1,t:'Shoots. Load on the first beat, fire on the second.',beat:b=>[940,700]},
  bow:{n:'Bow',far:1,t:'Shoots. A long draw, then quick releases.',beat:b=>b.map((x,i)=>i?x*.72:980)},
  staff:{n:'Staff',far:1,t:'Casts from a distance. Slow, regular beats.',beat:b=>b.map(()=>720)},
  thrown:{n:'Throwing weapon',far:1,t:'Thrown, and it comes back. Beats go out long and come back short.',beat:b=>b.map((x,i)=>i%2?430:800)},
  yoyo:{n:'Yo-yo',far:1,t:'Swings on a string. Beats that speed up.',beat:b=>b.map((x,i)=>Math.max(340,860-i*150))},
  drone:{n:'Drone',far:1,t:'Flies beside you and shoots on its own.',beat:b=>b},
  gauntlet:{n:'Gauntlets',t:'Worn on both hands. One extra beat, and all of them quick.',beat:b=>[...b.map(x=>x*.72),420]},
  whip:{n:'Whip',reach:1.25,t:'Strikes from three steps away. Long beat, short crack.',beat:b=>b.map((x,i)=>i%2?390:880)},
  waver:{n:'Light waver',t:'A blade of light that hums. Smooth, level beats.',beat:b=>{const m=b.reduce((a,x)=>a+x,0)/b.length*.88;return b.map(()=>m)}},
  hammer:{n:'Hammer',t:'Few beats, slow ones, and each lands like a door.',beat:b=>b.slice(0,Math.max(2,b.length-1)).map(x=>x*1.25)},
  spear:{n:'Spear',reach:.55,t:'Keeps its distance. Quick jabs, then one long one.',beat:b=>b.map((x,i)=>i===b.length-1?960:x*.78)},
  scythe:{n:'Scythe',reach:.2,t:'Wide sweeps that gather speed.',beat:b=>b.map((x,i)=>Math.max(400,1000-i*190))},
  dagger:{n:'Daggers',t:'Two extra beats, all of them very fast.',beat:b=>[...b,0,0].map((x,i)=>i?360:620)},
  saw:{n:'Power tool',t:'Pull the cord on the first beat. Then hold on.',beat:b=>[1000,...Array(b.length+1).fill(320)]},
  shield:{n:'Shield',t:'You can hit people with it, too. Steady beats.',beat:b=>b.map(x=>x*1.05)},
  odd:{n:'Odd thing',t:'Never meant to be a weapon. Its beats run backwards.',beat:b=>b.slice().reverse()}
};
const pc=v=>Math.round(v*100)+'%';
/* what each perk says. The rules for them are in battle.js */
const ARMPERK={
  crit:v=>`Critical hits come ${pc(v)} more often`,perfect:v=>'Perfect hits count for more',win:v=>v>0?'Wider timing window':'Tighter timing window',riposte:v=>`A perfect block slashes back for ${pc(v*2)} of the blow`,drain:v=>`Heals the holder for ${v}% of the damage`,
  fxs:v=>v.map(([k,n])=>`${n}% chance to ${{burn:'burn',venom:'poison',chill:'chill',shock:'shock',atkDn:'lower attack',defDn:'lower defense',spdDn:'lower speed'}[k]}`).join(', '),
  split:v=>`Breaks every attack into ${v} hits`,open:v=>`The first attack after coming in deals +${pc(v)}`,ramp:v=>`Each attack in a row deals ${pc(v)} more, up to four times. Guarding or a broken combo resets it`,ammo:v=>`After ${v} attack${v>1?'s':''} it has to reload, and that attack is weak`,
  rage:v=>`+${pc(v)} damage below half health`,hunt:v=>`+${pc(v)} damage to anything below half health`,full:v=>`+${pc(v)} damage at full health`,bulk:()=>'Hits with defense instead of attack, whichever is higher',quick:v=>`+${pc(v)} damage when the holder is faster`,slow:v=>`+${pc(v)} damage when the holder is slower`,giant:v=>`+${pc(v)} damage to anything huge`,
  pierce:()=>'Never resisted, and goes straight through a guard',crack:()=>'Smashes shields and half ignores a guard',bounce:v=>`Comes back for another ${pc(v)} of the damage`,drone:v=>`Takes a small shot of its own at the end of every turn`,gain:v=>`A full combo gives back ${v} energy`,leech:v=>`Steals ${v} energy with every attack`,tire:v=>`Costs the other side ${v} energy with every attack`,
  ward:v=>`A full combo raises a shield worth ${pc(v)} of health`,wall:v=>`Takes ${pc(v)} less damage`,deflect:v=>`${pc(v)} chance to send a shot or a spell straight back`,spirit:v=>`Fills the Spirit bar ${v} faster with every full combo`,gamble:()=>'Damage is anyone\'s guess: half to nearly double',elem:v=>`Counts as ${v} too, whenever that hits harder`,kin:v=>`+${pc(v)} damage with moves of the holder's own type`,
  mend:v=>`A full combo heals ${v}% of health`,cruel:v=>`+${pc(v)} damage to anything burned, poisoned, chilled or shocked`,again:v=>`${pc(v)} chance to attack a second time`,grit:()=>'Once a battle, holds on with 1 health instead of falling',reap:v=>`Finishes off anything left below ${pc(v)} health`,thorn:v=>`Sends back ${pc(v)} of every blow`,recoil:v=>`Costs the holder ${v}% of the damage it deals`,
  bond:v=>`Up to +${pc(v)} damage, the fonder of you the holder is`,brace:v=>`+${pc(v)} damage on the turn after a guard`,late:v=>`+${pc(v)} damage for every turn the battle has lasted, up to eight`,flaw:v=>`A flawless combo deals +${pc(v)}`
};
const ARMS=[];
/* id|name|family|where it is from|price|atk def spd hp in %|perks|colors: body, trim, glow */
`
sixpence|Sixpence|pistol|A six-shooter that was only ever given five bullets|420|14 0 8 0|crit:.12 ammo:5|.3 .3 .36/.62 .4 .24/1 .8 .4
bubbler|Bubble Blaster|pistol|Won at a fair, never handed back|360|8 0 6 0|elem:Water fx:spdDn,40|.3 .75 .95/1 .5 .7/.6 .9 1
larks|Twin Larks|pistol|A matched pair. They bicker|560|12 0 12 0|split:4 quick:.12|.92 .86 .72/.3 .5 .4/1 .9 .5
flaregun|Flare Gun|pistol|A lifeboat. The boat was fine|480|14 0 0 0|elem:Fire fx:burn,35|.95 .4 .15/.2 .2 .25/1 .5 .2
goose|The Golden Goose|pistol|A museum with a broken window|900|18 0 0 0|gamble:1 crit:.08|1 .8 .28/.95 .92 .85/1 .9 .4
chatterbox|Chatterbox|auto|A toy factory, before the inspection|620|12 0 6 0|split:4 spirit:10|.95 .3 .35/.95 .85 .3/1 .9 .5
nailgun|Finishing Touch|auto|Somebody's kitchen, half done|540|12 0 0 0|elem:Metal split:3 fx:defDn,25|.95 .75 .15/.25 .25 .28/.9 .95 1
hornet|Hornet's Office|auto|Six barrels and no windows|980|22 6 -16 0|split:4 ramp:.08|.32 .34 .4/.95 .75 .15/1 .8 .4
popcorn|Popcorn Popper|auto|The Splicewild Odeon, back row|460|10 0 4 0|split:3 fx:burn,15 mend:3|.85 .2 .22/.98 .95 .88/1 .85 .5
typewriter|The Typewriter|auto|A reporter who got tired of asking|760|16 0 4 0|perfect:.22 fx:atkDn,25|.16 .17 .2/.85 .85 .8/1 .95 .8
doormaster|Doormaster|shotgun|Opens anything once|700|32 0 0 0|crack:1 ammo:4|.35 .22 .14/.4 .42 .48/1 .75 .35
partypopper|Party Popper|shotgun|A birthday that is still talked about|440|14 0 4 0|spirit:18 fx:shock,20|.95 .45 .7/.4 .85 .95/1 .8 1
rocksalt|Rock Salt|shotgun|A farmer who has had enough|520|18 6 0 0|elem:Earth giant:.25|.62 .46 .3/.7 .7 .72/1 .95 .85
sawedoff|Sawed-Off Secret|shotgun|Under the counter, behind the biscuits|640|16 0 6 0|open:.4|.24 .17 .13/.62 .6 .58/1 .7 .3
dragonbreath|Dragon's Hiccup|shotgun|Confiscated from a small dragon|780|24 0 0 0|elem:Fire fx:burn,40 recoil:8|.7 .15 .1/1 .7 .2/1 .45 .12
goodbye|The Long Goodbye|sniper|Left on a rooftop with a note|1100|22 0 -6 0|pierce:1 brace:.35|.2 .24 .22/.4 .3 .2/1 .4 .3
whisper|Whisper|sniper|Nobody heard where it came from|880|18 0 4 0|hunt:.4|.16 .16 .22/.35 .38 .5/.7 .8 1
stargazer|Stargazer|sniper|Built from a telescope and a grudge|960|18 0 0 0|elem:Magic crit:.2|.2 .18 .42/1 .85 .4/.75 .7 1
haystack|Needle in a Haystack|sniper|A very patient beekeeper|760|14 0 4 0|elem:Grass fx:venom,50|.8 .66 .3/.3 .5 .24/.6 1 .4
goodreason|One Good Reason|sniper|One shot. Then a long think|1300|62 0 0 0|flaw:.2 ammo:1|.78 .78 .82/.5 .1 .14/1 .3 .3
loveletter|Love Letter|launcher|Signed, sealed, airborne|900|25 0 4 0|crack:1 bond:.3|.95 .4 .55/.98 .94 .9/1 .5 .65
cabbage|Cabbage Cannon|launcher|The losing side of a food fight|480|16 4 0 0|elem:Grass fx:atkDn,35|.35 .42 .32/.7 .7 .5/.6 1 .4
pinata|Pinata Launcher|launcher|Nobody checked what was in it|580|16 0 0 0|gamble:1 gain:1|.95 .55 .2/.4 .8 .9/1 .6 .9
depth|Depth Charger|launcher|The bottom of the harbor|820|20 6 -8 0|elem:Water tire:2|.22 .34 .42/.9 .6 .2/.4 .75 1
moonshot|Moonshot|launcher|One small step, then a crater|1400|29 0 -6 0|late:.06 giant:.2|.88 .9 .95/.9 .4 .2/.8 .85 1
longbow|Widow's Willow|bow|Cut from a tree that asked for it|520|16 0 4 0|brace:.35|.5 .35 .22/.85 .8 .7/.9 .95 1
cupid|Cupid's Overtime|bow|He was let go. He kept the bow|740|12 0 8 0|drain:14 bond:.2|.98 .92 .88/1 .4 .55/1 .6 .75
crossword|Crossword|bow|Seven letters: it hurts|860|20 0 -6 0|pierce:1 crit:.08|.3 .22 .16/.65 .66 .72/1 .95 .8
heartstrings|Heartstrings|bow|Half harp, all heart|700|10 4 4 0|mend:6 spirit:8|1 .82 .35/.95 .95 1/1 .9 .6
frostfletch|Frostfletch|bow|A glacier that let go of it|680|14 0 6 0|elem:Magic fx:chill,35|.6 .85 1/.95 .98 1/.6 .9 1
candlewick|Candlewick|staff|It has been burning since before you came in|460|12 4 0 0|elem:Fire fx:burn,25|.96 .93 .84/.55 .38 .24/1 .6 .2
crook|The Shepherd's Crook|staff|He counted sheep. They counted back|540|8 10 0 4|ward:.12|.6 .42 .26/.98 .96 .92/.8 1 .8
conductor|Storm Conductor|staff|An orchestra struck twice|820|16 0 6 0|elem:Cyber fx:shock,30|.18 .18 .24/.95 .85 .4/.5 .9 1
cometwand|Comet on a Stick|staff|Fell in somebody's soup|900|16 0 4 0|elem:Magic kin:.18|.24 .2 .46/1 .88 .4/.8 .7 1
broom|The Old Broom|staff|Sweeps clean. Has opinions about dust|420|10 0 12 0|elem:Wind again:.18|.55 .38 .22/.9 .76 .36/.8 1 .9
returner|Many Happy Returns|thrown|It always comes back. So does the bill|440|10 0 4 0|bounce:.28|.72 .4 .2/.95 .85 .6/1 .9 .6
papermoon|Paper Moon|thrown|A stage show, second act|680|14 0 10 0|bounce:.2 crit:.12|.95 .93 .8/1 .8 .35/1 .95 .7
fiftyone|A Deck of Fifty-One|thrown|You will find out which card is missing|600|12 0 8 0|gamble:1 split:3|.97 .97 .95/.85 .15 .2/1 .9 .9
quietstars|Quiet Stars|thrown|A school with no sign on the door|640|12 0 16 0|split:3 quick:.2|.42 .46 .56/.6 .66 .76/.7 .8 1
hubcap|Lost Hubcap|thrown|A car that is still looking for it|380|14 4 0 0|elem:Metal crack:1 bounce:.15|.75 .78 .84/.5 .52 .58/.9 .95 1
walkdog|Walk the Dog|yoyo|A playground, undefeated|420|10 0 8 0|ramp:.12|.95 .3 .3/1 .95 .9/1 .8 .6
catscradle|Cat's Cradle|yoyo|The cat wants it back|520|10 0 10 0|fx:spdDn,50 leech:1|.55 .35 .75/.95 .7 .9/.9 .6 1
sleepingsun|Sleeping Sun|yoyo|Spins in place. Do not touch it|720|14 0 0 0|elem:Fire fx:burn,20 ramp:.08|1 .6 .15/1 .9 .4/1 .6 .2
grudgestring|Grudge on a String|yoyo|You let it go. It came back|600|14 0 4 0|rage:.35|.2 .12 .22/.75 .15 .3/.8 .2 .6
planetoid|Pocket Planetoid|yoyo|Has its own weather|980|22 6 0 0|giant:.2 late:.05|.3 .5 .75/.85 .7 .5/.6 .8 1
buzzbother|Buzz and Bother|drone|Two drones, one brain cell|680|10 0 6 0|drone:.26|.35 .38 .44/1 .75 .2/.4 1 .6
papercrane|The Thousandth Crane|drone|Someone folded the other 999|720|6 4 8 0|drone:.18 mend:4|.98 .97 .95/.95 .35 .4/1 .8 .8
wisp|Lantern Wisp|drone|Followed you home. Lives here now|640|8 0 6 0|drone:.2 elem:Fire fx:burn,15|.25 .3 .28/.9 .7 .3/.5 1 .8
gooddog|Good Dog Mk II|drone|There was a Mk I. He was good too|1050|8 6 0 0|drone:.18 grit:1|.85 .86 .9/.95 .55 .2/.4 .8 1
evilkettle|The Evil Kettle|drone|It screams, then you scream|560|14 0 0 0|drone:.32 recoil:5|.7 .72 .76/.2 .2 .22/1 .5 .3
brasstacks|Brass Tacks|gauntlet|Where every conversation ends up|380|14 0 8 0|quick:.18|.9 .68 .28/.35 .22 .15/1 .85 .4
rocketmitts|Rocket Mitts|gauntlet|Boxing, but in a hurry|820|16 0 10 0|open:.35|.85 .18 .16/.95 .95 .95/1 .6 .2
stonepalms|Stone Palms|gauntlet|Two statues that shook hands|660|6 20 -8 0|bulk:1|.6 .58 .54/.4 .5 .4/.8 .9 .7
leftwrite|Left and Write|gauntlet|One of them can spell|540|12 0 6 0|again:.2|.2 .3 .6/.95 .9 .8/.6 .75 1
thundermitts|Thunder Mitts|gauntlet|Do not clap|760|16 0 4 0|elem:Cyber fx:shock,25|.22 .24 .34/.95 .8 .25/.5 .9 1
lastword|The Last Word|whip|It has never lost an argument|460|14 0 8 0|leech:1|.4 .22 .12/.8 .6 .3/1 .85 .5
thornlash|Thornlash|whip|A rose garden with a temper|560|14 4 0 0|elem:Grass thorn:.12|.2 .45 .2/.9 .25 .4/.6 1 .4
livewire|Live Wire|whip|The back of a substation|700|16 0 4 0|elem:Cyber fx:shock,35|.12 .12 .14/.95 .75 .15/.5 .95 1
ribbondancer|Ribbon Dancer|whip|Bronze medal. She was robbed|620|10 0 18 0|flaw:.25|.95 .35 .5/1 .95 .95/1 .6 .75
chaincommand|Chain of Command|whip|A ship that mutinied|640|16 4 -4 0|tire:1 fx:atkDn,40|.5 .52 .58/.3 .3 .34/.9 .9 1
bluewaver|Blue Waver|waver|A desert hermit's sock drawer|1200|18 6 6 0|deflect:.35|.75 .78 .82/.2 .2 .24/.25 .55 1
redwaver|Red Waver|waver|Issued with a cape and breathing problems|1200|24 0 4 0|rage:.35|.18 .18 .2/.6 .6 .64/1 .16 .14
twinwaver|Twin Waver|waver|Two ends. No safe place to hold it|1500|18 0 8 0|split:2 deflect:.2|.2 .2 .24/.7 .7 .75/1 .3 .75
prismwaver|Prism Waver|waver|Every color it could think of|1800|18 0 0 0|pierce:1 kin:.15|.95 .95 .98/1 .85 .4/1 1 1
flickerwaver|Flicker Waver|waver|Assembled without reading the instructions|980|20 0 0 0|gamble:1 crit:.14|.3 .24 .2/.7 .4 .2/1 .5 .12
gavel|Order, Order|hammer|A judge who took early retirement|580|16 6 0 0|fx:atkDn,40 crack:1|.45 .24 .14/1 .82 .35/1 .85 .5
meteormaul|Meteor Maul|hammer|Still warm|1050|34 0 -6 0|giant:.35|.32 .26 .3/1 .45 .15/1 .5 .15
mallet|The High Striker|hammer|Ring the bell, win a fish|520|16 0 0 0|flaw:.35|.9 .2 .22/1 .85 .35/1 .85 .4
anvilstick|Anvil on a Stick|hammer|Exactly what it says|600|22 18 -26 0|slow:.35|.24 .25 .28/.55 .38 .24/.8 .85 .95
squeaky|Squeaky Hammer|hammer|Undefeated at parties|300|6 0 6 0|spirit:20 gain:1|1 .85 .2/.95 .25 .3/1 .7 .8
pitchfork|Mob Rules|spear|The front of the crowd|400|14 0 4 0|drain:10|.55 .38 .22/.6 .62 .68/1 .7 .4
lighthouse|Lighthouse Lance|spear|Keeps ships off the rocks. Keeps you off it|860|18 4 0 0|pierce:1 win:14|.95 .94 .9/.85 .2 .2/1 .95 .6
rainyday|Rainy Day|spear|Left on a train by a very polite killer|640|12 12 4 0|wall:.12|.14 .15 .2/.6 .42 .25/.8 .9 1
harpoon|Call Me Later|spear|A whaler with commitment problems|720|18 0 0 0|elem:Water giant:.25|.45 .48 .54/.75 .62 .42/.5 .8 1
flagpole|Flag on the Play|spear|Planted on a hill nobody wanted|600|14 6 0 0|late:.05|.85 .85 .88/.9 .25 .3/1 .9 .7
fieldhand|Field Hand|scythe|Paid by the acre|480|16 0 4 0|hunt:.25 drain:6|.55 .4 .26/.72 .76 .84/1 .85 .5
regret|Crescent Regret|scythe|The moon, on a bad night|1300|22 0 0 0|elem:Dark reap:.16|.16 .12 .24/.75 .7 1/.7 .5 1
papercut|The Paper Cut|scythe|Folded from a final notice|620|12 0 14 0|crit:.18|.98 .98 .96/.9 .3 .3/1 1 .95
harvest|Winter Harvest|scythe|Nothing grew. It came anyway|900|18 4 0 0|fx:chill,30 cruel:.25|.4 .5 .62/.75 .93 1/.6 .9 1
sickle|Midnight Oil|scythe|Works nights|660|14 0 8 0|leech:1 full:.2|.1 .1 .14/.95 .8 .35/1 .8 .4
butterknives|Butter Knives|dagger|Breakfast went badly|280|10 0 12 0|split:3|.8 .83 .9/.95 .92 .85/1 .95 .8
fangfable|Fang and Fable|dagger|A bedtime story with teeth|720|14 0 8 0|fx:venom,35|.92 .9 .8/.2 .4 .25/.6 1 .4
scissors|Running With Scissors|dagger|You were told|640|24 0 10 0|recoil:8|.85 .2 .25/.82 .86 .94/1 .6 .6
openers|Letter Openers|dagger|From the desk of somebody important|560|12 0 14 0|open:.35|.9 .7 .3/.25 .2 .45/1 .9 .5
icicles|Two Icicles|dagger|They will melt. You will not notice in time|600|12 0 10 0|elem:Magic fx:chill,25|.7 .9 1/.5 .7 .9/.6 .9 1
lumberjill|Lumber Jill|saw|Jill wants it back. Jill can ask|900|26 0 0 0|split:4 giant:.15|.95 .45 .1/.3 .3 .33/1 .75 .3
pizzacutter|Slice of Life|saw|The pizzeria closed the same night|520|12 0 4 0|split:3 mend:4|.82 .85 .92/.8 .2 .18/1 .85 .5
buzzkill|Buzzkill|saw|Ended a party in four seconds|740|18 0 0 0|fx:defDn,40|.7 .73 .8/.95 .75 .15/1 .8 .4
drillsergeant|Drill Sergeant|saw|Drop and give it twenty|860|24 6 0 0|crack:1 brace:.3|.32 .38 .26/.85 .7 .3/1 .9 .6
lawnorder|Lawn Order|saw|The suburbs, at seven on a Sunday|680|16 0 0 0|elem:Grass ramp:.1|.8 .16 .16/.25 .27 .28/.6 1 .4
manhole|Manhole Cover|shield|The street is down one|460|6 26 0 4|bulk:1|.4 .4 .42/.55 .55 .58/.8 .8 .9
mirrorshield|The Bigger Person|shield|A mirror that always wins|980|6 14 0 0|deflect:.3 riposte:.3|.8 .88 .96/1 .84 .4/.8 .95 1
potlid|Pot Lid|shield|Soup is late|260|4 10 0 0|ward:.08|.78 .8 .84/.2 .2 .22/1 .95 .8
turtledoor|The Turtle's Front Door|shield|He is out. He will notice|720|6 18 -8 6|thorn:.22|.35 .5 .25/.8 .7 .4/.7 1 .5
riotact|The Riot Act|shield|Read aloud, then swung|780|8 16 0 0|wall:.1 fx:atkDn,30|.2 .26 .4/.9 .92 .95/.6 .8 1
pencil|Number Two Pencil|odd|An exam nobody finished|360|14 0 6 0|elem:Mental crit:.1|1 .8 .25/.95 .6 .6/1 .9 .6
tuna|Frozen Tuna|odd|Aisle nine|420|18 4 -4 0|elem:Water fx:chill,30|.4 .5 .62/.85 .9 .95/.6 .9 1
megaphone|The Megaphone|odd|A coach who lost his voice and found this|500|10 0 0 0|fx:spdDn,45 tire:1|.95 .35 .15/.95 .95 .92/1 .9 .5
deckchair|Deck Chair|odd|Row three, by the ring|440|14 12 0 0|grit:1|.25 .45 .75/.95 .95 .9/1 .9 .7
spoon|The Big Spoon|odd|Holds you all night|520|10 6 0 6|mend:8|.85 .87 .92/.6 .62 .7/1 .95 .8
`.trim().split('\n').forEach(l=>{const[id,n,fam,o,p,st,pk,col]=l.split('|'),w={n,o,p:+p,st:{},fam};if(!FAM[fam])throw Error(id);st.split(' ').forEach((v,i)=>{if(+v)w.st[['atk','def','spd','hp'][i]]=+v/100});w.pk=[];
  for(const q of pk.split(' ')){const[k,v]=q.split(':');if(k==='fx'){const[a,b]=v.split(',');(w.fxs=w.fxs||[]).push([a,+b]);if(!w.pk.includes('fxs'))w.pk.push('fxs')}else{if(!ARMPERK[k])throw Error(id+' '+k);w[k]=isNaN(v)?v:+v;w.pk.push(k)}}
  w.col=col.split('/').map(c=>c.split(' ').map(Number));if(FAM[fam].far)w.far=1;if(FAM[fam].reach)w.reach=FAM[fam].reach;if(id==='megaphone')w.far=1;if(fam==='sniper')w.win=(w.win||0)-26;
  w.t=`${FAM[fam].n}. ${id==='megaphone'?'Shouts from a distance. Its beats run backwards.':FAM[fam].t} ${w.pk.map(k=>ARMPERK[k](w[k])).join('. ')}.`;ARMS.push(id);Object.defineProperty(SWORDS,id,{value:w})});
const armBeats=(sw,m)=>{const b=beatsOf(m);return sw.fam?FAM[sw.fam].beat(b).map(x=>Math.round(Math.max(320,x))):b};
/* everything a weapon knows about the moment it is used in */
function armEdge(A,D,m,turn){
  const w=swordOf(A);let k=1;if(!w.fam)return 1;const h=b=>b.c.hp/maxHp(b.c),s=eff(A,'spd')-eff(D,'spd');
  if(w.rage&&h(A)<.5)k*=1+w.rage;if(w.hunt&&h(D)<.5)k*=1+w.hunt;if(w.full&&h(A)>=1)k*=1+w.full;if(w.quick&&s>0)k*=1+w.quick;if(w.slow&&s<0)k*=1+w.slow;if(w.giant&&D.c.g&&D.c.g.sz&&Math.max(...D.c.g.sz)>=1.35)k*=1+w.giant;
  if(w.cruel&&D.status)k*=1+w.cruel;if(w.bond)k*=1+w.bond*clamp((A.c.love||0)/500,0,1);if(w.late)k*=1+w.late*Math.min(8,turn||0);if(w.open&&!A.shots)k*=1+w.open;if(w.ramp)k*=1+w.ramp*Math.min(4,A.run||0);if(w.brace&&A.braced)k*=1+w.brace;if(w.ammo&&(A.shots||0)%(w.ammo+1)===w.ammo)k*=.4;return k;
}
