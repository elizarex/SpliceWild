/* Round nine, second half: two hundred from sixty real animals. Prefix dx.
   Each block is one animal: a heading with the look that they share, then its forms. A + is what the one above it grows into; the others are cousins that went another way.
   t torso, h head, a arms, l legs, e ear, i tail, b back, f fluff, w wear, y eye, m mouth, p coat, o tone. Moves, stats and traits are dealt on a stream of their own. */
const DX_KEY={t:'torso',h:'head',a:'arms',l:'legs',e:'ear',i:'tail',b:'back',f:'fluff',w:'wear',y:'eye',m:'mouth',p:'pat',o:'tone'};
const DX_TEXT=`
@barreleye|t:finny h:dome a:pecs l:none i:caudal y:goggle m:smile p:counter o:deep
Fish,bowl|Water Mental|reef||206 150 .9|E|Brings its own bowl. Will not be lent.
+See,threw|Mental Water|gloom|t:torpedo i:lunate y:sleepy|222 300 1.1|G|You can watch it have the idea. You cannot stop it.
+Planet,arian|Magic Mental|glass|t:torpedo i:veil b:rays p:galaxy o:deep y:star|250 44 1.4|H|There is a small sky in its head. It is usually raining.
Head,lamprey|Electric Water|glass|t:walkfish l:longfeet i:none y:led m:grin p:circuit o:neon|52 200 1|F|Works nights. Has never found the switch.
@gulper eel|t:wyrm h:gulp a:none l:none i:whip y:dot m:open p:plain o:ink
Gulp,eel|Dark Water|gloom||262 330 .9|E|A mouth that hired a tail.
+Swallow,hole|Dark Water|gloom|i:lure2 p:counter y:goggle|276 180 1.25|T|Asks if you would like to come in.
+Bottom,less|Dark Mental|gloom|t:torpedo a:pecs i:veil p:galaxy y:many o:void|250 190 1.7|T|Things have been posted into it since the last ice age.
Sock,eel|Normie Water|marsh|p:stripes o:candy y:round|354 210 .85|F|There is only ever one of them. Nobody knows where the other goes.
@tripod fish|t:tripod h:fishy a:none l:trilegs e:fin i:caudal y:goggle m:cat p:counter o:pale
Tri,podge|Water Normie|bone||32 190 .95|T|Stands perfectly still and hopes that this counts as a career.
+Papa,razzle|Electric Water|bone|h:needler b:packs y:visor p:chevron o:steel|44 280 1.15|H|It got your good side. It has sold it.
Tent,pole|Metal Water|frost|t:torpedo a:pecs l:none e:none i:lunate b:sail o:chrome y:dot p:bands|210 12 1.1|S|Holds things up. Mostly traffic.
@goblin shark|t:torpedo h:spade a:pecs l:none i:lunate y:dot m:fang p:counter o:pale
Gobb,lin|Water Dark|reef||350 330 .85|F|The front of it has already met you.
+Go,blunder|Dark Water|reef|y:fierce b:rays o:blood|356 220 1.2|H|Two jaws. The second one is for afterwards.
+Hob,gobbler|Dark Fire|ember|t:kaiju a:claws l:talons b:spikes y:slit p:flames o:blood|8 40 1.6|H|Came up to see who was cooking.
Jacko,snapper|Fire Magic|gloom|t:puffball h:pumpkin i:caudal y:slit m:zig p:plain o:vivid|28 110 1|G|A lantern with opinions. Do not carve it. It carves back.
@frilled shark|t:wyrm h:needler a:none l:none e:fin i:fin f:frill y:fierce m:grin p:plain o:steel
Ruffle,ian|Water Melee|reef||214 340 .9|E|Dresses for dinner. Dinner is whoever turns up.
+Frill,seeker|Melee Water|reef|b:sail p:chevron o:deep|236 350 1.25|F|Three hundred teeth, and every one of them has a jump booked.
+Prima,dogma|Magic Water|glass|t:torpedo a:pecs i:veil b:rays y:lash p:swirl|300 44 1.5|G|The sea does not open until she says so.
@blobfish|t:blob h:snoot a:none l:none y:sleepy m:smile p:plain o:pastel
Blob,ert|Normie Water|marsh||346 330 .9|T|He is fine. This is his face.
+Sad,miral|Water Normie|reef|t:barrel a:fins l:longfeet e:tophat w:tie y:sleepy p:mask|352 214 1.3|T|Commands a fleet of one bath.
Melt,erling|Fire Mutant|ember|p:flames o:blood y:round m:open|14 40 1|S|A bloke named Merle, left too near the radiator.
Jell,ouse|Mutant Mental|glass|t:loaf l:stumps o:candy y:pie m:smirk p:spots|136 320 .95|E|It has seen what you have got. It wobbles.
@ocean sunfish|t:discus h:fishy a:pecs l:none i:none y:goggle m:cat p:counter o:ash
Mola,moan|Water Normie|reef||206 40 1|T|Weighs a ton. Mentions it.
+Sun,bather|Fire Water|reef|b:sundisc o:vivid p:fade y:shiny|38 14 1.35|T|Turns itself over every twenty minutes.
+Eclip,sole|Dark Fire|gloom|b:halo o:void p:veins y:slit m:seam|268 34 1.75|T|Goes in front of the sun and stays there out of spite.
Dinner,plaice|Normie Metal|meadow|i:caudal p:swirl o:snow y:pie|214 220 1|S|Very flat, very polite, goes in the top rack.
@red-lipped batfish|t:walkfish h:fishy a:pecs l:webbed i:stub y:lash m:cat p:spots o:earth
Pout,ine|Normie Water|marsh||34 356 .9|E|Not cross with you. Just disappointed, all the time, from birth.
+Smooch,acha|Magic Water|reef|a:sleeves w:sash y:vamp p:chevron o:vivid|350 46 1.1|G|One kiss for luck. It is not your luck.
Lip,service|Mental Normie|glass|t:anglerbody a:none w:bowtie p:mask o:pastel|322 186 1.05|F|Agrees with everything. Does none of it.
Kiss,mate|Mental Water|glass|p:checker o:pale y:sleepy e:crown3 a:fins|40 352 1|H|It is over in one move. It was not your move.
@handfish|t:walkfish h:fishy a:fists l:paws i:caudal y:round m:grin p:spots o:vivid
Hand,full|Melee Water|marsh||24 200 .85|F|Walks everywhere. Shakes on everything.
+High,fin|Melee Water|reef|b:rays p:bands y:star|18 190 1.05|H|Up top. Down low. In the reef.
+Standing,ovation|Melee Normie|glass|t:hulk l:paws b:rays y:fierce p:chevron|12 46 1.55|H|It started clapping in spring and it has not stopped.
Slap,stickle|Melee Magic|canopy|a:gloves l:longfeet y:pie m:smirk p:patch o:candy|196 330 .95|F|The custard is real. So is the fist.
@stargazer|t:loaf h:needler a:none l:stumps i:caudal y:goggle m:fang p:spots o:earth
Sand,peeper|Earth Water|badlands||36 24 .9|T|You have been standing on it for ten minutes. It was too shy to say.
+Horror,scope|Magic Dark|badlands|t:turtle p:galaxy o:deep y:many b:crystal|254 46 1.35|H|You will meet somebody short, buried, and hungry.
Trap,dory|Earth Dark|bone|t:puffball a:pecs l:none p:checker o:ash y:slash|22 354 1.1|S|Mind the step. There is no step.
Quick,sandwich|Earth Normie|amber|l:paws p:bands o:pale y:dot m:open|40 96 1|F|Packed lunch. It packs you.
@wolffish|t:torpedo h:needler a:pecs l:none i:caudal f:barbels y:fierce m:fang p:stripes o:steel
Howl,ibut|Water Dark|frost||212 24 1|H|Sings to the moon through nine fathoms of water.
+Were,cod|Dark Water|frost|t:kaiju a:claws l:paws e:cat i:fox f:mane p:counter|224 40 1.45|H|Once a month it gets legs. It does not know what to do with them.
Mack,wrel|Metal Water|storm|p:chevron o:chrome y:visor h:billfish|200 60 1.05|F|Fires itself out of things.
@parrotfish|t:finny h:fishy a:pecs l:none i:caudal y:round m:grin p:patch o:neon
Squawk,eye|Water Wind|reef||168 326 .9|F|Repeats the last thing that the tide said.
+Lorry,keet|Wind Water|canopy|t:bird h:avian a:wings l:webbed e:plume i:veil p:bands|150 340 1.15|F|Wide load. Loud load.
Pyjam,mullet|Mental Water|gloom|p:bands o:pastel y:sleepy e:none w:none i:veil|232 48 1|T|Sleeps in a bag that it makes out of itself. Will show you how.
Polly,filler|Earth Water|amber|h:jowl p:spots o:pale y:dot|44 176 1.05|S|Eats the reef, passes a beach, fills the hole in yours.
@alligator gar|t:torpedo h:croc a:pecs l:none i:caudal y:slit m:fang p:scales o:earth
Gargle,mesh|Water Metal|marsh||94 34 1|T|An old king, or an old boot. The marsh will not say.
+Gargan,tuna|Water Metal|marsh|t:kaiju a:claws l:webbed i:club b:spikes o:deep|110 30 1.75|T|They built the bridge higher. It built itself higher.
Gar,barge|Mutant Water|bone|t:turtle a:none l:stumps b:mushroom o:toxic y:dot p:patch|82 290 1.3|S|Collected on Thursdays. Collects you on Fridays.
@arowana|t:wyrm h:fishy a:pecs l:none i:veil f:barbels y:shiny m:smile p:scales o:vivid
Arrow,annabe|Water Magic|glass||16 44 .9|F|Was told that it could be a dragon if it tried. It is trying so hard.
+Dragon,aut|Magic Water|glass|h:dragon e:horns b:rays p:scales|356 44 1.5|H|It tried.
Gold,rusher|Metal Water|amber|t:finny p:scales o:chrome y:round|46 40 1|E|Pans for itself.
Jade,pike|Earth Water|canopy|t:torpedo h:needler i:lunate p:counter o:deep|150 100 1.1|H|Lucky to have in the house. Not lucky for the cat.
@coelacanth|t:finny h:fishy a:pecs l:none i:caudal y:sleepy m:grin p:spots o:deep
Coela,cant|Water Earth|bone||226 40 .95|T|Extinct for sixty million years. Was in the bath.
+Coela,can|Water Earth|bone|t:kaiju h:needler a:fins l:webbed b:shell y:fierce m:smile|232 46 1.6|T|Turns out it could.
Anti,quod|Magic Normie|amber|p:runes o:pale w:none y:button|36 200 1.05|S|One careful owner. The owner was a glacier.
Fossil,fuel|Fire Earth|ember|t:sauro h:skull a:none l:stumps i:flame p:bones o:ash|24 12 1.6|H|Been saving itself. Smells of garages.
@lancetfish|t:torpedo h:billfish a:pecs l:none i:lunate b:rays y:fierce m:smile p:counter o:steel
Sword,fizz|Water Metal|reef||204 190 .95|F|Shake before opening. No, wait.
+Musk,etuna|Metal Water|storm|t:walkfish a:gauntlets l:boots w:sash e:plume p:chevron|214 354 1.25|H|One for all, all for lunch.
Rapier,wit|Metal Mental|glass|o:chrome y:pie b:none i:veil p:plain|240 46 1.05|G|Has the last word. Has it sharpened.
Fence,sitter|Normie Earth|meadow|t:finny p:bands o:earth y:sleepy b:sail|32 96 1|S|Can see both sides. Will be on neither.
@pufferfish|t:puffball h:fishy a:pecs l:none i:caudal y:goggle m:cat p:counter o:vivid
Huff,ish|Water Normie|reef||48 30 .85|T|Say sorry. No, properly.
+Puff,ragette|Melee Water|reef|w:sash y:fierce e:tophat p:chevron|292 120 1.1|H|Chained herself to the reef. The reef apologised.
+Blow,hardy|Wind Water|storm|t:blob b:urchinless y:round m:open p:flames o:deep|198 40 1.5|T|Has weathered every storm. Started most of them.
Bath,balm|Magic Water|glass|o:candy p:galaxy y:star i:veil|316 180 .95|G|Drop it in and stand well back.
@sheepshead wrasse|t:walkfish h:jowl a:fists l:webbed i:caudal y:round m:grin p:counter o:candy
Wrass,ler|Melee Water|marsh||338 200 1|H|Bites the ear. It was winning, too.
+Grand,wrasse|Melee Water|reef|t:barrel l:longfeet b:rays f:beard p:patch|330 206 1.45|H|Has a belt. Has nine. Trousers, no.
Forehead,master|Mental Water|glass|t:finny a:pecs l:none h:fishy e:unihorn y:sleepy p:mask|320 190 1.2|T|Lessons are held in the overhang.
Wool,wrasse|Grass Normie|meadow|h:fishy a:none l:hooves f:moss e:ram p:plain o:snow|100 30 1|T|Follows the one in front. The one in front is lost.
@butterflyfish|t:discus h:fishy a:pecs l:none i:caudal b:rays y:round m:smile p:bands o:vivid
Flitter,fin|Water Wind|reef||50 214 .8|F|Cannot stop. Has to dash. Kisses. Bye.
+Social,lighter|Wind Water|reef|i:veil y:lash b:lionfan p:swirl|322 50 1.05|F|Knows everybody. Has set fire to half of them.
Disco,bait|Electric Water|glass|o:neon p:checker y:star i:veil|292 178 .95|G|It is a trap, but the music is so good.
Angel,finger|Magic Water|frost|o:snow p:fade b:feather e:none y:shiny m:cat|44 200 1|G|Crumbed on both sides. Forgives you.
@hagfish|t:slug h:maw a:none l:none i:stub y:dot m:open p:plain o:pastel
Hag,let|Mutant Water|gloom||330 20 .85|T|Makes a bucket of slime a minute. Nobody has asked for a bucket.
+Hag,gard|Mutant Dark|gloom|t:wyrm i:whip f:barbels y:blank p:veins o:ash|316 96 1.3|T|Has not slept since the sea was warm.
Lava,lamprey|Fire Water|ember|t:wyrm i:flame p:flames o:neon|8 48 1|G|Very relaxing. Do not touch. Do not look away.
Lim,prey|Grass Water|marsh|t:worm p:scales o:toxic y:tri|76 130 .9|F|Sour at the front, attached at the front.
@lionfish|t:finny h:fishy a:pecs l:none i:caudal b:lionfan y:fierce m:fang p:bands o:blood
Rock,bottom|Earth Water|bone|t:toad a:none l:webbed h:needler b:coral i:stub p:patch o:earth|22 354 .95|S|The only way is up. It is staying.
+Stone,walleye|Earth Water|bone|t:turtle a:none l:stumps h:needler b:crystal i:caudal p:carapace o:ash|18 200 1.4|T|Knows exactly what happened. Would not say so if you were on fire.
Lion,aise|Fire Water|reef||12 36 .95|H|Fried with onions, and furious about it.
+Mane,attraction|Fire Magic|reef|i:veil f:mane y:vamp p:stripes|4 46 1.3|H|Top of the bill. The bill is also poisonous.
@koi|t:finny h:fishy a:pecs l:none i:veil f:barbels y:round m:cat p:koi o:pale
Koi,ncidence|Water Magic|glass||14 14 .9|E|You were just thinking about it. So was it.
+Koi,boy|Water Melee|badlands|t:walkfish a:fists l:boots w:belt e:none y:fierce|18 12 1.15|H|This pond is not big enough. It was measured.
Dek,oi|Dark Mental|gloom|o:ink y:slit m:seam|0 352 1|F|That is not the one. The one is behind you.
Gold,fission|Electric Mutant|glass|p:plain o:neon y:star i:veil|34 50 .95|G|Has forgotten that it already exploded.
@mudskipper|t:walkfish h:fishy a:fins l:webbed i:caudal b:rays y:goggle m:grin p:spots o:earth
Mud,skipper|Earth Water|marsh||28 180 .85|F|Captain of a puddle. Goes down with it daily.
+Mud,slinger|Earth Water|marsh|a:fists w:scarf y:fierce b:rays|24 170 1.15|H|It heard something about you. It will be telling everyone.
Cat,fished|Cyber Water|marsh|t:finny a:pecs l:none h:fishy f:barbels e:cat y:lash p:circuit o:candy|318 190 1|G|Looks nothing like its picture.
Whisker,ton|Normie Water|marsh|t:toad h:fishy a:none f:barbels w:none y:sleepy p:counter|206 40 1.25|T|Been in the river longer than the river.
@piranha|t:finny h:needler a:pecs l:none i:caudal y:fierce m:grin p:counter o:blood
Piran,haha|Dark Water|canopy||2 220 .8|F|It is not a funny joke. It laughs until you do.
+Piran,nosaur|Dark Water|canopy|t:rex a:claws l:talons b:rays p:scales|356 200 1.7|H|A shoal of one.
Eelec,trician|Electric Water|storm|t:wyrm h:gulp a:none i:bolt p:bands o:steel y:visor|54 214 1.15|H|Sucks its teeth. Says who put this in, then?
Salmon,elle|Mutant Water|marsh|p:spots o:toxic y:lash m:smile h:fishy|352 96 1|G|Lovely girl. Do wash your hands.
@aye-aye|t:anthro h:rodent a:claws l:paws e:bat2 i:fox y:goggle m:cat p:plain o:ink
Nay,sayer|Dark Mental|gloom||30 48 .9|F|No. Before you ask. No.
+Aye,captain|Dark Mental|gloom|w:sash e:tophat b:cape y:slit|36 44 1.15|H|One very long finger, and it is pointing at the plank.
Evil,aye|Magic Dark|gloom|t:biped y:cyclops p:mask o:void b:none|276 110 1|G|The other one is worse. It is on order.
@shoebill|t:stilt h:shoebill a:none l:talons i:feathers y:goggle m:smile p:plain o:ash
Shoe,box|Normie Wind|marsh||212 36 .9|S|New in. Slightly too big. Stares.
+Shoe,billionaire|Metal Normie|glass|t:anthro a:wings w:tie e:tophat y:sleepy|216 46 1.35|H|Self made. Will tell you out of what.
Boot,bill|Melee Wind|badlands|t:raptor a:none y:fierce p:chevron o:earth|28 354 1.1|H|Steel toe. At the face end.
@saiga|t:quad h:saiganose a:none l:hooves e:horns i:stub y:sleepy m:smile p:belly o:pale
Sneez,elle|Normie Wind|badlands||34 24 .9|F|Bless it. Bless it again. Stand to one side.
+Honker,chief|Wind Normie|badlands|t:centaur a:fists w:scarf y:round p:socks|30 200 1.3|H|Leads the herd by ear, nose and mostly nose.
Dust,bunting|Wind Metal|glass|t:elephantless b:banner o:pastel p:patch y:dot|200 46 1|S|Does the corners. Does the skirting. Sulks at stairs.
@fossa|t:streak h:feline a:none l:paws e:round i:swish y:fierce m:cat p:plain o:earth
Faux,paw|Normie Dark|canopy||24 44 .9|F|Wore white to your wedding. Ate the dove.
+Fossa,nova|Wind Dark|canopy|t:anthro a:paws w:vest i:swish y:sleepy m:smirk p:belly|18 280 1.15|F|Two steps to the left, a little pause, your wallet.
Philo,fossa|Mental Normie|glass|t:biped a:paws y:goggle f:beard w:scarf p:plain o:ash|210 36 1|G|If it bites you in a wood and nobody hears, was it rude?
@okapi|t:stiltquad h:deer a:none l:hooves e:ossicone i:whip y:round m:smile p:socks o:deep
Oka,pocket|Grass Normie|canopy||18 34 .95|E|Half a zebra, going cheap.
+Okap,pilot|Wind Grass|canopy|b:dragonfly y:visor w:scarf p:stripes|20 200 1.3|F|This is your captain, chewing.
Kara,okapi|Electric Normie|glass|p:bands o:neon y:star m:open i:cable|318 52 1.05|H|One more. It is always one more.
@maned wolf|t:stiltquad h:vulpine a:none l:paws e:bunny i:fox f:mane y:round m:smile p:socks o:vivid
Fox,trotter|Normie Grass|badlands||16 280 .9|F|Slow, slow, quick quick, dinner.
+Long,shanks|Dark Grass|badlands|y:slit p:mask o:deep|10 300 1.35|F|You saw the knees first. You did not see the rest.
Leg,warmer|Fire Normie|ember|p:stripes o:candy i:flame y:star|340 184 1|F|Feel the burn. That is not a figure of speech.
@platypus|t:biped h:duck a:paws l:webbed e:none i:paddle y:dot m:smile p:belly o:earth
Platy,puss|Normie Water|marsh||26 34 .85|E|Assembled from what was left. Runs perfectly.
+Platinum,pus|Metal Water|glass|t:barrel a:claws o:chrome y:visor p:plain|212 46 1.25|T|Sold a million. Nobody can find anybody who bought one.
Splaty,pus|Mutant Water|marsh|t:toad a:none o:toxic p:spots y:spiral|292 90 1|S|Dropped once. Liked it.
@potoo|t:owlless h:owl a:wings l:talons e:none i:feathers y:goggle m:open p:plain o:ash
Pot,oodle|Normie Dark|canopy||30 48 .85|T|A branch. Definitely a branch. A branch with a mouth.
+Po,totally|Mental Dark|canopy|t:totem a:none l:stumps y:goggle p:runes|34 46 1.2|T|Agreed to something in March and is still agreeing.
Ghost,oo|Dark Magic|gloom|t:ghost l:none a:sleeves o:snow y:blank m:open|250 180 1.05|G|Sings four notes, going down. Do not count them.
@hoatzin|t:bird h:casque a:wings l:talons e:plume i:peacock y:lash m:smile p:mask o:vivid
Pong,eroo|Mutant Wind|marsh||20 206 .9|T|Smells of a compost heap that has done well for itself.
+Stench,ancellor|Mutant Wind|marsh|t:stilt a:none b:cape w:tie y:vamp|14 280 1.25|T|The motion is carried. Open a window.
Hoax,zin|Mental Wind|canopy|p:swirl o:candy y:spiral|290 44 .95|F|Says it is a dinosaur. Has papers.
@caracal|t:quad h:feline a:none l:paws e:antler2 i:stub y:fierce m:fang p:plain o:earth
Tuft,guy|Melee Normie|badlands||26 12 .9|F|All ears. No listening.
+Cara,calamity|Electric Melee|storm|b:swept p:stripes y:slit|30 54 1.25|H|Jumped twelve feet for a bird. The bird was fine. The roof was not.
Mar,gayety|Magic Normie|canopy|t:dasher a:gloves l:kicks i:swish p:spots o:candy y:shiny|322 46 .95|F|Comes down trees face first, singing.
@aardvark|t:quad h:proboscis a:none l:paws e:bunny i:dragon y:dot m:tongue p:plain o:earth
Aard,ly|Earth Normie|badlands||22 12 .9|S|Hardly worth mentioning. First in every list.
+Aard,worker|Earth Metal|badlands|t:barrel a:claws l:paws w:belt e:bunny y:fierce|26 46 1.3|T|Been on since five. Dug the wrong hole beautifully.
Anti,social|Dark Earth|amber|o:ink p:chevron y:slash i:brush|262 350 1.05|H|Eats the whole colony so that it does not have to say hello.
@quoll|t:streak h:rodent a:none l:paws e:round i:fox y:shiny m:fang p:spots o:earth
Quoll,ity|Normie Dark|canopy||20 40 .8|F|Hand finished. Sold as seen. Bites as advertised.
+Quoll,osseum|Melee Earth|badlands|t:barrel a:fists l:paws w:pauldron y:fierce|24 44 1.3|H|Are you not entertained? It will wait.
Squab,quoll|Melee Dark|gloom|p:patch o:blood y:slash m:zig|350 200 1|H|It started it. You started it. It finished it.
@musk deer|t:quad h:deer a:none l:hooves e:round i:stub y:round m:fang p:spots o:earth
Munt,jack|Normie Grass|canopy||20 30 .85|F|Four feet tall in its own account.
+Deer,cula|Dark Grass|gloom|b:cape y:vamp p:mask o:ink e:antler|354 350 1.35|H|Only comes in if you invite it. It has brought its own salt lick.
Eau,dedeer|Magic Normie|glass|t:anthro a:paws w:bowtie y:lash p:fade o:pastel|308 46 1|G|Top notes of moss. Heart of panic.
@river dolphin|t:torpedo h:proboscis a:pecs l:none i:lunate y:dot m:smile p:counter o:candy
Pink,ling|Water Mental|marsh||340 330 .85|F|Pink because it is embarrassed. Embarrassed because it is pink.
+Porpoise,ful|Mental Water|reef|y:round b:swept|332 200 1.25|E|Has found its calling. It is a click, then a whistle.
Echo,bloke|Electric Water|reef|t:kaiju a:fists l:webbed w:vest p:belly o:steel|208 50 1.2|H|You all right? You all right? All right? Right.
@blue-footed booby|t:bird h:avian a:wings l:webbed e:none i:fin y:goggle m:smile p:socks o:pale
Blue,sock|Wind Water|reef||30 200 .85|F|Lifts one foot. Waits for the gasp. Lifts the other.
+Booby,trap|Wind Metal|reef|t:raptor a:none b:packs y:fierce|34 206 1.2|H|Ha ha. Yes. Very good. Now look down.
Tap,puffer|Electric Wind|glass|t:anthro a:wings l:boots w:bowtie e:tophat p:plain o:ink|214 46 1|F|Can do forty taps a second. Has never been asked to.
@emperor tamarin|t:anthro h:round a:paws l:paws e:round i:swish f:hair y:round m:tache p:mask o:ash
Tash,monger|Normie Mental|canopy||34 24 .8|E|The moustache came first. The monkey was added later.
+Tamar,inade|Grass Fire|canopy|t:brute a:fists w:pauldron e:crown2 y:fierce p:patch o:vivid|26 96 1.3|H|Leave overnight. It gets stronger. You get tender.
Beard,oh|Magic Normie|glass|t:biped f:beard b:cape p:runes o:snow y:sleepy|270 44 1|G|Every hair has a name and a grievance.
@gharial|t:lizard h:croc a:none l:splay e:none i:dragon b:spikes y:slit m:grin p:scales o:earth
Ghar,nish|Water Grass|marsh||88 40 .95|F|Decorative. Do not eat. It said so first.
+Ghar,rison|Water Metal|marsh|t:kaiju a:claws l:talons w:pauldron b:shell|96 210 1.6|T|Held the river for ninety years. Nobody else wanted it.
Ghari,atric|Earth Water|bone|t:turtle l:stumps f:beard o:ash y:sleepy|40 30 1.3|S|In its day this was all water. In its day it was all teeth.
@leaf sheep|t:snail h:round a:none l:none e:stalks i:none b:garden y:dot m:smile p:fade o:pastel
Baa,bage|Grass Water|reef||112 330 .75|T|A salad that looks back.
+Lamb,brocoli|Grass Water|meadow|t:slug b:garden f:moss e:ram y:round|122 40 1.15|T|Two of your five a day. Three if it fights.
Slug,nificent|Magic Grass|canopy|t:slug b:moth e:crown2 p:swirl o:candy y:lash|296 160 1.2|G|Took the stairs. Took them all week. Worth it.
@octopus|t:jelly h:fishy a:tendrils l:none e:fin y:round m:smile p:plain o:candy
Octo,poddle|Water Normie|reef||12 34 .85|E|Eight arms and not one idea.
+Preocto,pied|Mental Water|reef|t:queenless a:tendrils l:tendrils y:goggle p:spots|354 200 1.2|H|Can do eight things at once. They are all worrying.
Inked,ibly|Dark Water|gloom|h:squid o:ink y:slit p:veins|258 180 1.05|G|Signed it. Signed you. Signed the floor.
@coati|t:quad h:snoot a:none l:paws e:round i:scarftail y:round m:smile p:mask o:earth
Coat,ihook|Normie Grass|canopy||20 36 .85|F|Will hang about.
+Over,coati|Normie Ice|frost|t:barrel a:paws l:paws f:mane w:scarf p:mask|22 208 1.3|T|Three buttons. No survivors.
Petti,coati|Magic Normie|glass|t:anthro a:paws l:gown y:lash o:pastel p:fade|324 46 1|G|Never lifts the hem. Nobody who asked is here to say why.
@echidna|t:loaf h:proboscis a:none l:stumps e:none i:stub b:quills y:dot m:smile p:plain o:earth
Pugg,lesome|Earth Normie|meadow||24 40 .75|T|Round, warm, and exactly as much trouble as it looks.
+Echi,dungeon|Earth Metal|bone|t:turtle b:quills o:ink y:fierce p:carapace|20 210 1.3|T|Easy to get in. You will want to have eaten first.
Echi,dunno|Mental Earth|canopy|t:biped a:claws l:paws y:spiral p:swirl o:pastel|280 46 .9|E|Could be. Might be. Ask the other end.
@star-nosed mole|t:biped h:starnose a:claws l:paws e:none i:whip y:dot m:smile p:plain o:ink
Astro,mole|Earth Magic|bone||250 340 .85|F|One small step. Straight down.
+Super,nosa|Magic Earth|glass|t:barrel a:claws b:halo p:galaxy y:star|262 330 1.25|G|It sneezed once. You can still see it from here, at night.
Moleti,plex|Electric Earth|storm|b:dishless y:visor p:checker o:deep|206 50 1|S|Eleven screens. All of them dark. That is how it likes it.
@naked mole rat|t:worm h:rodent a:none l:stumps e:none i:whip y:dot m:grin p:plain o:pastel
Nudi,brat|Normie Mutant|amber||8 340 .75|F|Was born without a stitch and has been looking for a manager ever since.
+Bare,knuckle|Melee Mutant|amber|t:hulk a:fists l:paws y:fierce w:shorts|4 210 1.4|H|Took its coat off to fight. Took the rest off to win.
Naked,truth|Mental Mutant|glass|t:anthro a:paws y:tri p:runes w:sash|14 46 1|G|Nobody wants it. It is coming to dinner.
@sloth|t:anthro h:round a:claws l:paws e:none i:none f:moss y:sleepy m:smile p:mask o:earth
Sloth,ing|Grass Normie|canopy||38 100 .9|S|Has something on. It has been on since June.
+Sloth,stice|Magic Grass|canopy|t:brute b:sundisc y:sleepy p:fade|44 110 1.4|T|The longest day of the year. It is this one, every time.
Slow,cooker|Fire Normie|ember|t:kaiju p:flames o:blood y:sleepy f:none|14 40 1.25|S|Eight hours. The meat falls off. It will not say off what.
@red panda|t:quad h:vulpine a:none l:paws e:round i:fox y:round m:cat p:mask o:vivid
Pan,dantic|Mental Normie|canopy||12 18 .8|E|It is not a bear. It is not a fox. It has a leaflet.
+Pan,damonium|Fire Melee|canopy|t:anthro a:claws i:flame y:spiral m:grin|8 40 1.15|F|Both arms up. That is the attack.
Ex,pandable|Normie Metal|storm|t:barrel a:gauntlets l:boots w:belt y:slash p:patch o:steel|212 14 1.2|H|There are plenty more. They are all it.
@honey badger|t:loaf h:jowl a:none l:paws e:round i:stub y:fierce m:fang p:skunk o:ink
Badger,er|Melee Normie|badlands||230 40 .85|H|Asked once. Asked again. Asked through the letterbox.
+Badger,ous|Melee Dark|badlands|t:barrel a:claws l:paws y:slit m:grin|236 352 1.25|H|Bitten by a cobra. Had a nap. Went back.
Honey,trap|Grass Dark|canopy|t:anthro a:claws w:sash y:lash p:bands o:vivid|42 30 1|G|So sweet. So very sticky. So late.
@tarsier|t:biped h:round a:paws l:bounders e:bat2 i:whip y:goggle m:smile p:plain o:earth
Tar,sight|Mental Normie|canopy||30 38 .75|F|Has seen everything. Has blinked at none of it.
+Insomni,ape|Mental Dark|gloom|t:brute a:fists l:paws y:goggle p:mask o:ink|250 44 1.3|H|Four in the morning. Want to hear about the ceiling?
Night,lightfoot|Electric Wind|gloom|t:dasher l:kicks a:gloves o:neon y:shiny p:socks|56 190 .9|F|You leave it on for comfort. It leaves when you sleep.
@binturong|t:quad h:bear a:none l:paws e:cat i:curl f:mane y:round m:smile p:plain o:ink
Bintur,right|Normie Grass|canopy||262 30 .9|E|Smells of popcorn. Always has. Do not ask it why.
+Bintur,wrong|Dark Grass|canopy|t:kaiju a:claws y:slit m:grin p:static|270 90 1.35|H|It did the sum again. You are the remainder.
Pop,cornivore|Fire Normie|ember|b:mushroom f:frill o:pale p:patch y:pie m:open|44 8 1|F|One in the pan. Then all of them, and then the pan.
@proboscis monkey|t:anthro h:trunk a:paws l:paws e:round i:whip y:sleepy m:smile p:belly o:earth
Nose,job|Normie Water|marsh||22 14 .9|E|It is going to need it back.
+Prob,boss|Metal Normie|glass|t:hulk a:fists w:tie y:fierce p:socks|24 214 1.4|H|Wants a word. It will be a long word, and it will come through the nose.
Snout,rageous|Magic Fire|glass|t:noodle a:gloves l:longfeet e:tophat y:pie o:candy|312 46 1.05|G|Sequins on the inside as well.
@manatee|t:torpedo h:jowl a:pecs l:none i:paddle y:dot m:smile p:plain o:ash
Mana,teaser|Magic Water|reef||212 186 1|T|Pick a card. Take your time. It will.
+Huge,manatee|Water Normie|reef|t:kaiju a:fins l:stumps i:paddle p:belly y:sleepy|206 24 1.8|T|Oh, the size of it.
Sea,potato|Earth Water|marsh|t:loaf a:none l:stumps o:earth p:spots|34 100 1.05|S|Good mashed. Better left alone.
@mata mata|t:turtle h:spade a:none l:webbed e:leaf i:stub b:garden y:dot m:smile p:patch o:earth
Mata,mat|Grass Water|marsh||30 100 1|T|Says WELCOME on it. Bites the postman.
+Mata,matador|Melee Grass|badlands|t:barrel a:claws l:paws w:sash b:cape y:fierce p:chevron|12 46 1.4|H|Waves the red thing. Is also the bull.
Moss,backpack|Grass Earth|canopy|t:snail l:none b:mushroom y:sleepy o:deep|112 28 1.05|S|Everything you need for a week. It took a week.
@frilled lizard|t:raptor h:dragon a:claws l:talons e:none i:dragon f:frill y:round m:open p:scales o:earth
Broll,ybird|Wind Earth|badlands||28 10 .85|F|Opens at the first drop. Usually of blood.
+Umbre,lizard|Water Wind|storm|t:rex b:sail p:chevron o:deep y:fierce|210 40 1.45|T|Forty per cent chance of lizard.
Thorn,ament|Earth Grass|amber|t:lizard l:splay a:none b:quills e:horns p:patch|36 110 .95|T|Goes on the top of the tree. Then you find another tree.
@flying squirrel|t:biped h:rodent a:wings l:paws e:round i:fox y:shiny m:cat p:belly o:earth
Wing,nut|Wind Normie|canopy||24 40 .75|F|Both a tool and a warning.
+Squir,rocket|Wind Fire|canopy|t:dasher a:gloves l:kicks b:jets i:flame y:visor|14 206 1.1|F|Ten. Nine. Oh, it has gone.
Glider,ella|Magic Wind|glass|t:anthro l:gown e:tiara y:lash o:pastel p:fade|206 320 .95|G|Home by midnight. Through the window. Without opening it.
@alpaca|t:sauro h:deer a:none l:stumps e:bunny i:puff f:chest y:lash m:smile p:plain o:snow
Al,packer|Normie Grass|meadow||34 200 .8|T|Ready since Tuesday. Has forgotten the tickets.
+Alpaca,lypse|Fire Dark|ember|p:flames y:slit m:grin i:flame f:mane o:blood|6 40 1.5|H|And lo, it spat.
Came,lot|Earth Magic|badlands|t:centaur a:gauntlets w:pauldron e:plume b:banner y:fierce o:pale|40 354 1.35|H|Had a round table. Needed somewhere to put its feet up.
@yak|t:quad h:boltless a:none l:hooves e:horns i:brush f:beard y:sleepy m:smile p:plain o:deep
Yak,kety|Normie Ice|frost||24 30 1|T|And another thing.
+Kay,yak|Water Ice|frost|t:turtle b:shell y:round p:stripes|206 14 1.35|T|Seats two. Does not go back up the river.
Yak,hammer|Metal Earth|storm|t:ironpaw h:boltjaw l:hooves o:chrome y:led p:chevron f:none|44 210 1.4|H|Seven in the morning. Right outside.
@puffin|t:biped h:duck a:wings l:webbed e:none i:stub y:round m:smile p:belly o:ink
Penguin,evere|Ice Magic|frost|e:tiara w:scarf y:lash|214 46 .9|G|Left the king for a better class of iceberg.
+Emperor,ror|Ice Dark|frost|t:kaiju a:flippers b:cape e:crown2 y:slit p:carapace|220 40 1.6|T|Marched here. All the way. Has come about the heating.
Puffin,dustry|Fire Metal|ember|t:barrel a:gauntlets l:boots b:volcano y:visor p:socks o:steel|22 12 1.15|S|Clocks on at dawn. Smokes until dusk.
`;
const DX_ALIAS={lure2:'lantern',anglerbody:'angler',urchinless:'spikes',bat2:'bunny',feathers:'fin',antler2:'cat',owlless:'bird',elephantless:'quad',crown2:'plume',crown3:'coral',queenless:'floater',scarftail:'curl',dishless:'none',boltless:'boar'};
const DX_ROLE={T:[[96,70,100,38],['sturdy','hide','regrow','thorns','calm']],F:[[58,76,54,118],['swift','lucky','phase','adapt','forager']],H:[[78,108,68,72],['temper','double','volatile','reaper','battery']],E:[[76,76,74,74],['lucky','adapt','calm','forager','sturdy']],G:[[56,112,52,96],['prism','alchemy','warp','phase','volatile']],S:[[108,88,88,22],['hide','chrono','sturdy','thorns','plague']]};
const DEX8=[];{let look=null;for(const l of DX_TEXT.trim().split('\n')){
  if(l[0]==='@'){const[a,b]=l.slice(1).split('|');look={torso:'finny',head:'fishy',arms:'none',legs:'none',ear:'none',tail:'none',back:'none',fluff:'none',wear:'none',eye:'round',mouth:'smile',pat:'plain',tone:'vivid'};look.of=a;dxSet(look,b);continue}
  const up=l[0]==='+',[nm,t,home,ov,c,role,d]=(up?l.slice(1):l).split('|'),[hue,hue2,sz]=c.split(' ').map(Number),ph={...look};delete ph.of;dxSet(ph,ov);const at=LIMBS[ph.torso];
  if(!DX_ROLE[role]||!d||!nm.includes(','))throw Error('dex8 '+l);const prev=DEX8[DEX8.length-1],step=up?prev.step+1:0;if(up)prev.up=1;DEX8.push({nm:nm.split(','),types:t.split(' '),home,ph,hue,hue2,sz,role,d,step,of:look.of})}}
function dxSet(o,s){for(const q of(s||'').split(' ')){if(!q)continue;const[k,v0]=q.split(':'),v=DX_ALIAS[v0]||v0,g=DX_KEY[k];if(!g||!PARTS[g].includes(v))throw Error('dex8 gene '+q);o[g]=v}}
{const seen=new Set();for(const s of DEX8){const n=s.nm.join('');if(seen.has(n))throw Error('twice '+n);seen.add(n);for(const t of s.types)if(!TYPES[t])throw Error(n+' '+t)}}
const DEX8_AT=DEX7_AT+DEX7.length;
function dxNewcomers(seed){
  const r=makeRng(seed+'|dex8'),have=typeof BIOMES==='undefined'?null:BIOMES,pool=(t,lv)=>BASE_MOVES.filter(m=>m.t[0]===t&&(lv===0?m.p===0:m.lv===lv&&m.p>0)).map(m=>m.n),own=new Set(Object.entries(FI_PARTS).concat(Object.entries(TN_PARTS)).flatMap(([k,L])=>L.map(v=>k+v)));
  return DEX8.map((s,i)=>{const rar=s.step,total=[232,284,318][rar],[bs,tr]=DX_ROLE[s.role],bb=bs.map(v=>v+r.int(-8,8)),sum=bb.reduce((a,b)=>a+b),b={};STATS.forEach((k,j)=>b[k]=Math.round(bb[j]/sum*total));
    const[t,t2=t]=s.types,used=[],n=(T,l)=>{const L=pool(T,l).filter(m=>!used.includes(m)),m=r.pick(L.length?L:pool(T,l));used.push(m);return m},learn=[[1,n(t,1)],[rar?1:4,n(r.chance(.6)?t:t2,0)],[7,n(t,2)],[11,n(t2,t2===t?1:2)],[15,n(t2,1)],[19,n(t,3)],[25,n(t2,3)],[31,n(t2,0)]];
    const rec={};for(const k of['head','arms','legs','ear','tail','back','eye','pat','tone','fluff','wear'])rec[k]=r.pick(PARTS[k].filter(x=>x!==MUTANT[k]&&(!VOID_NEW.has(k+x)||own.has(k+x))&&rank(k,x)>=rank(k,s.ph[k])&&x!=='lash'));
    const a=r.pick(tr),q=r.pick(tr.filter(x=>x!==a)),o={id:DEX8_AT+i,nm:s.nm.slice(),types:s.types.slice(),rar,ph:{...s.ph},rec,b,learn,home:have&&!have[s.home]?HOME_WAS[s.home]:s.home,hue:s.hue,hue2:s.hue2,bw:r.range(.97,1.03),bh:r.range(.97,1.03),traits:[a,q],d:s.d,five:1,of:s.of};
    if(s.sz)o.sz=s.sz;if(s.up)o.grow={to:DEX8_AT+i+1,lv:s.step?34:18};return o})}
{const o=makeSpecies;makeSpecies=seed=>o(seed).concat(dxNewcomers(seed))}
