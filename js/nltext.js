/* Nightlife, part one: every restaurant, cafe and pub, who runs it, and everything anybody in there has to say.
   NLR[id]  a place to eat: c city, at the anchor it stands by, n name, sg sign, st style, o owner, ty the owner's monsters, w what the last one is carrying, d the menu, t the recipe the owner can teach
            hi, chat, block (you ran for it), beat (you won), back (you lost), pal (you are friends now)
   NLP[id]  a pub: sp the house special, reg the regulars
   Lines are data. nlrooms.js builds the places, nightlife.js makes them work. */
const NLR={},NLP={};
const NL_R=`
rivet|b|gate|The Greasy Rivet|RIVET|spoon|Dot Gudgeon|f.7|Metal,Fire|potlid|breakfast,toastie,omelette,soup|breakfast
Sit down before you fall down. Everything comes with beans. The beans come with beans.
Forty years of night shifts have eaten here. I have buried three of them. It was not the food. It was mostly not the food.
Oi! Nobody leaves the Rivet hungry, and nobody leaves the Rivet without PAYING.
Well, bugger me. Take your free breakfast. I hope that the egg haunts you.
Down you go, love. Mind the lino. It has only just stopped being sticky.
You wash your own cup and you never ask for a fork. Come round here. I will show you how to do a proper plate.
roundtwo|b|foundry|Round Two Pizza|PIZZA|pizza|Enzo Crosta|m.5|Fire,Earth|pizzacutter|pizza,salad,tart|pizza
Welcome to Round Two! Round One burned down. We do not talk about Round One.
My wife says pineapple. I say, over my dead body. She has started looking up how long that takes.
You run? From ENZO? I have thrown dough that was faster than you!
Mamma mia. No, really, do not tell Mamma. She counts the slices.
Ha! Flat! Like a base! Now you owe me double, and you sweep the flour.
You eat like family. You argue like family. Come, put your hands in the dough. Not like that. Like you are sorry.
slab|b|market|The Slab|GRILL|grill|Big Sal Brisket|f.5|Earth,Melee|lumberjill|burger,skewers,breakfast,chowder|burger
How do you want it? Trick question. It is already done. It was done when you walked in.
A salad came in here once. We gave it a chair. We never saw it again.
You picked the WRONG meat shop to do a runner from. I mean butcher. I mean, get back here!
Fair is fair. That was a lovely right hook. Take the bones for the little one.
Tenderised. That will be double, and there is a sink out the back with your name on it.
You have been in so often that the grill has started to like you. Here. Two hands. It is a two-hand job.
chezmoi|c|plaza|Chez Moi, Not Chez You|CHEZ MOI|cloth|Auguste Pommier|m.75|Magic,Mental|butterknives|paella,tart,salad,chowder|tart
Do you have a reservation? No. I have several reservations, and they are all about your shoes.
A critic once called my sauce "fine". I had the word removed from my menus, my letters, and my daughter's diary.
Mon dieu! They are RUNNING! In the DINING ROOM! In those TROUSERS!
I am beaten. In front of table six. Table six is a duchess. Go. Do not look at the cheese trolley.
Voila. On your back, like a turbot. The bill is doubled, for the theatre of it.
I find that I do not hate you. It is very uncomfortable. Come. I will show you what I do to a lemon.
lasttrain|c|station|The Last Train Diner|DINER|diner|Peg Lathers|f.6|Cyber,Normie|megaphone|burger,pancakes,breakfast,pie|pancakes
Sit anywhere, hon. Not there. Barry sits there. Barry has not been in since spring, but you never know with Barry.
Everybody who comes in here has missed something. I just do the coffee.
HON. Hon. You are standing in my doorway with an empty plate and a full face. Turn around.
Well, that is the most exercise I have had since the war. Go on. Catch your train.
Up you get. I am charging you for the coffee I spilled hitting you.
You always stack your plates. You know what that does to a woman? Get back here, I am going to show you how to flip.
upstairs|c|theatre|Upstairs, Darling|ROOF|roof|Fenella Vantage|f.55|Wind,Magic|wisp|paella,peachice,salad,tart|peachice
Up here, darling. No, further up. Nobody who matters has ever eaten on the ground.
You can see the whole city from table two. You can see your own house, and how badly you left it.
Running! On a ROOF! Darling, that is not a crime, that is a cry for help!
I have been thrashed at my own venue. It will be in all the columns. I shall wear green.
Do get up. You are lying on the only good tile. Double, please, and the plates, darling.
You are the only person who has ever asked how the kitchen gets up the stairs. Come and see. Bring a peach.
question|c|oldtown|The Burning Question|CURRY|curry|Auntie Bashira|f.8|Fire,Dark|candlewick|curry,skewers,friedrice,soup|curry
Mild, hot, or do you want to see your ancestors? They say hello. They say sit up straight.
My chilies come from a field where nothing else will grow. I asked the field why. It would not say.
You eat my food and run? With THAT in your stomach? Child, it is going to catch you before I do.
Aiee. Go, then. I am not worried. Tomorrow morning will finish this for me.
Hush now. Lie there. It is good for the digestion. Double, and scrub the big pot.
You cried at my table and you came back. That is what family is. Here is what goes in it. Do not write it down.
eel|e|docks|The Slippery Eel|FISH|shack|Captain Haddie Brine|f.65|Water,Wind|tuna|fishchips,chowder,paella|fishchips
Mind the net. Mind the other net. That is not a net, that is Gerald.
Caught this morning! Not by me. I fell over it on the way to the bins, but it was very much this morning.
MAN OVERBOARD! I mean, customer out the door! Same thing! Same HOOK!
Blow me down. You fight like something that I should have thrown back.
Landed you. Ha! Eleven stone and no fight in it. Double, sailor, and gut the bucket.
You laughed at Gerald. Gerald likes that. Get your sleeves up, I will learn you how to batter something.
flipoff|e|gate|Flip Off|FLIP|pancake|Florian Batter|m.3|Normie,Wind|potlid|pancakes,tart,pie,omelette|pancakes
Good morning! It is always morning in here. The clock is painted on. Legally I have to tell you that.
The council wrote to me about the name. I wrote back. It was the name.
No no no no no. You flipped OFF. That is not what the sign MEANS!
You have broken my heart and one of my nice pans. Take a pancake for the road. It is burned. Like us.
Flat on the floor and golden on one side. That will be double. I am so sorry. It is policy.
Six pancakes! Nobody stops at six! You are my people. Here, hold the pan. Now believe in it.
crab|e|canal|Le Grand Crab|CRAB|cloth|Madame Pincer|f.7|Water,Metal|harpoon|paella,chowder,fishchips|chowder
You may wear the bib. Everybody wears the bib. The bib is how we know who to pity.
The crab on the sign was my first husband. I mean that he caught it. I think that I mean that.
Sideways! They are going out SIDEWAYS! That is MY move!
You have cracked me, and found out that I am mostly soft in the middle. Do not tell the lobsters.
Pinched. Double, if you please, and the big shells are to be scrubbed and not wept into.
You used the little fork correctly. I went and had a small cry in the freezer. Come, I shall tell you about cream.
fork|f|gate|The Dirty Fork|FORK|spoon|Gristle Hobb|m.6|Earth,Metal|pitchfork|breakfast,soup,stew,toastie|stew
There is one fork. There is a queue for it. You are fourth.
Miners do not want nice. Miners want hot, brown, and more. I can do two out of three.
That is my FORK you have got in your pocket. Everybody else can have my dignity, but not the FORK.
Fine. Keep it. Keep the fork. We will use the memory of a fork.
Down like a pit prop. Double, and there is a pan out the back that has not been seen since the old king.
You washed the fork. Without being asked. I have told the lads and nobody believes me. Right. Stew.
fatdump|f|casino|The Fat Dumpling|DUMPLING|noodle|Granny Tam|f.9|Melee,Earth|spoon|dumplings,ramen,soup,friedrice|dumplings
You are too thin. You are also too tall. Sit. I cannot fix tall.
I have pinched four hundred a day since I was six. My thumbs are registered with the police.
You run from GRANNY? Good. Granny has not had a warm-up since Thursday.
Hah. Good knees. I had knees like that. Go. Next time bring your mother, I want to speak to her.
Heh. Never fight a woman who rolls things flat for a living. Double. And you peel cabbage.
Your pleats are terrible, and your heart is good. I can fix the pleats. Give me your thumbs.
rare|f|foundry|Rare, Medium, Sorry|MEAT|grill|Brannigan Chuck|m.45|Fire,Melee|dragonbreath|burger,skewers,stew,breakfast|skewers
There are three ways to have it, and you have already missed the first two.
I do not have a smoke alarm. I have a timer. It goes off when dinner is ready, and we all go and stand outside.
Hey! HEY! You do not eat and RUN! You eat and SIT and REGRET, like everybody else!
All right! All right! You are well done. I am medium. We are both sorry.
Sorry it is. Double. I will put a cold steak on that eye, and then I will put it on the menu.
You ate the black bit without a word. Nobody eats the black bit. Get in here, I am giving you the big tongs.
glass|h|museum|The Glass Fork|GLASS|cloth|Seraphine Clear|f.4|Magic,Water|mirrorshield|salad,tart,paella,peachice|salad
Welcome. Please do not bang the table. Please do not lean on the wall. Please do not laugh above this pitch.
Our plates are cut by hand from the dune. So was the last dishwasher.
Oh, you are running. In here. Everybody, very slowly, hold on to your wine.
You have cracked my composure. It was hand blown. It took me nine years.
Do not get up too fast, you are lying on nine hundred coins of floor. I am only charging you double.
Forty visits and not one chip. I could kiss you. I shall do something more intimate, and show you my dressing.
ricey|h|market|Regret on Rice|RICE|curry|Uncle Pepper|m.6|Fire,Cyber|evilkettle|curry,friedrice,skewers|friedrice
One Regret, or two? Nobody has ever ordered three. There was a man who ordered three. There WAS a man.
I grow the peppers on the roof. The pigeons will not land there now. They hover, and shout.
Ha ha! They run! They always run! Usually it is to the TOILET!
I have been put out. Do you know how hard that is? The fire brigade gave up in spring.
Extra hot, on the floor, with a side of floor. Double. The pan is still warm. The pan is always still warm.
You asked for seconds, and there was steam. My own sons do not ask for seconds. Here. This is the midnight one.
naughty|h|bathhouse|The Naughty Spoon|SPOON|parlor|Coco Delight|f.35|Magic,Normie|spoon|chocpot,peachice,tart,smores|chocpot
In, in, and shut the door behind you. What happens in the pudding stays on the hips.
I opened this place with my divorce money. The special is called Gerard. You get to hit it with a hammer.
You got chocolate on my ceiling, and now you think that you can WALK?
Mm. That was a good fight. I need a cigarette, and I do not smoke. Go on, sticky. Out.
Creamed. Double, darling, and you will be licking no bowls tonight.
You always finish. Do you know how rare that is? Come behind the counter. Wear something that you can burn.
midnight|i|casino|Midnight Noodle|NOODLE|noodle|Zero Kasai|m.35|Cyber,Water|livewire|ramen,friedrice,dumplings|ramen
Ten seats. No talking before the third mouthful. After the third mouthful you will not want to.
The rain here tastes of batteries. I cook with it. I am joking. I am mostly joking.
Heh. They put the bowl down so softly. I almost let you go, for the manners.
Respect. You left your chopsticks crossed. That means war, or it means that you are bad with chopsticks.
You slipped on your own broth. Double. The dish pit is under the stairs. It hums.
You come when it rains, and you never look at the clock. The stock takes nineteen hours. I will give you the first one now.
nobody|i|theatre|Nobody's Diner|NOBODY|diner|Nobody Special|n.45|Dark,Cyber|typewriter|burger,pie,breakfast,toastie|pie
Who owns the place? Nobody. Who made the pie? Nobody. It is on the licence. It has saved me a fortune.
A man in a black coat had the pie. He asked if it was a nice pie. I said, you tell me. He said that he would have to ask.
And WHO is going to stop you? That is RIGHT!
And who beat me up in my own diner? Nobody is going to believe this.
Nobody wins again. That is double. Nobody washes up alone, though. Budge over.
Nobody likes you. I mean it. I do. Come here, I want to show you where I keep the good pie tin.
highsteaks|i|oldtown|High Steaks|STEAKS|roof|Dame Ruby Loin|f.6|Fire,Dark|goose|burger,skewers,paella,chocpot|burger
Name? Coat? Nerves? We take all three at the door.
You bet your dinner on a card, love. If you win, it is free. If you lose, so is somebody else's.
They are cutting out before the RIVER! Somebody shut that lift!
House loses. The house does not like losing. The house knows a great many tall people.
And THAT is the house edge. Double or nothing, and it is not nothing.
You lose so gracefully. It is terribly attractive in a customer. Come and see what I do with an onion.
slicenight|i|gate|Slice of Night|SLICE|pizza|Lune Bianchi|f.3|Dark,Fire|sickle|pizza,tart,chocpot|pizza
Open from dusk until I start crying. Some nights that is quite early.
All of our pizzas are cut into eight. One slice is always gone when it gets to the table. We do not charge for that one.
You run into the dark. Sweet thing. I LIVE in the dark. It is much cheaper.
Go. Leave me here, with my candles and my cold mozzarella.
Hush. The floor is lovely and cool, is it not. Double. I will sing while you scrub.
You gave the missing slice a name. Nobody has ever thought to do that. Here, take my peel. That is what it is called. Grow up.
smoke|k|gate|Smoke and No Mirrors|SMOKE|grill|Hattie Mesquite|f.7|Fire,Earth|sawedoff|skewers,burger,chowder,breakfast|skewers
Fourteen hours over a slow fire. The meat takes about six. The rest is for me.
We took the mirrors out. Folk with sauce on them do not want to know.
Now, sugar, there is one door, and I am a wide woman.
Well, slap my rump and call it brisket. Off you trot. Take a napkin. Take nine.
There, there. Everybody falls over their first time in the smoke. Double, and scrape the pit.
You cleaned the bone. You CLEANED the BONE. Get over here, sugar, you are getting the rub.
chili|k|market|The Angry Chili|CHILI|curry|Pablito Fuego|m.4|Fire|rocketmitts|curry,skewers,stew,chocpot|chocpot
Everything on the menu is spicy. The water is spicy. I do not know how that happened.
My chili won a prize. Then the prize had to be put in a bucket of sand.
AY! They eat my chili! They run from my chili! NOBODY RUNS FROM MY CHILI! IT IS TOO LATE FOR THAT!
You win. You sweat, you shake, you weep, and still you win. I am in love. Go away.
I have made you a little nest on the floor. Double. Wash your hands AFTER you wash the pots. Then wash them again. Trust me.
You put MORE on. I saw you. I had to sit down. Here is the secret one, with the chocolate. For cold nights and hot mistakes.
shortstack|k|station|Short Stack|STACK|pancake|Mister Tibbs Crumb|m.7|Normie,Earth|gavel|pancakes,breakfast,omelette,pie|omelette
I am five foot nothing, and the pancakes are taller. That is the joke. I got it out of the way for you.
You can only see me from the waist up because I am standing on a box. You can only see me at ALL because I am standing on a box.
Do not make me come over this counter. I mean it. It takes me ages.
Beaten. And I shall have to walk home past the big lads and tell them. Go on. Take a sausage.
HA! Never punch down, my friend, because I will be punching UP! Double! And do the top shelf, while you are there. Please.
You never once asked for the manager over my head. Sit up here on the box with me. This is how you fold an egg.
biglick|n|theatre|The Big Lick|LICK|parlor|Trixie Swirl|f.3|Water,Normie|bubbler|peachice,smores,chocpot,pie|peachice
One scoop, two scoops, or "I have had a day"? The third one comes in a bucket.
Yes, I know what the sign looks like at night with the L out. Business doubled.
Hey! HEY! You licked it, you BOUGHT it! That is the whole basis of the TRADE!
You are a monster. No, not you, sweetie. THEM. Oh, take a cone. My hands are shaking.
Scooped! Double, please, and you can do the sticky table. THE sticky table.
You always ask for the flavour that nobody asks for. It cries at night, you know. Come and churn something.
shaker|n|casino|Shake, Do Not Tell|SHAKE|diner|Lou Jitters|n.4|Cyber,Wind|popcorn|burger,pancakes,peachice,toastie|toastie
What will it be? Shake? Shake with a burger in it? Do not say no yet. Nobody says no yet.
I have had nineteen coffees. I can hear the ketchup.
WAIT. WAITWAITWAIT. You did not PAY. I was COUNTING. I am ALWAYS counting!
Good game good game good game. I need to lie down. I cannot lie down.
Boom. Down. Double. Sorry. I have been awake since the carnival. The sink is that way. Everything is that way.
You are the only one who can sit still in here. How do you DO that? Here, grilled cheese, the trick is that you WAIT. It is agony.
codal|n|docks|Cod Almighty|COD|shack|Brother Haddock|m.65|Water,Mental|depth|fishchips,chowder,skewers|chowder
Welcome, my child. Salt? Vinegar? Forgiveness? The forgiveness is extra. It is the potatoes.
I left the monastery over a difference of opinion about batter. I was right. It has been a comfort.
Thou shalt NOT! That is the whole sermon! It is a SHORT one!
I turn the other cheek. You have hit that one as well. Go in peace, you little sod.
Lo, they are laid low, between the mushy peas and the door. Double, and the washing of the feet. I mean dishes.
You said thank you to the fish. I heard you. Come, and I will show you what the brothers never understood about cream.
doughnot|n|gate|Dough Not Disturb|DOUGH|pizza|Benedetta Lump|f.55|Earth,Normie|mallet|pizza,salad,smores,tart|smores
Shhh. It is proving. If you wake it, you are putting it back to sleep.
I sing to the dough. It is not for the yeast. It is because it is the only thing in this town that rises for me.
You SLAMMED the DOOR! You have flattened the WHOLE BATCH! COME HERE!
You have knocked the air out of me. That is my job. That is what I do to IT.
Punched down, and left in a warm place. Double. You can grease the tins.
You whisper when you come in. You take off your shoes. Marry me. No? Then at least let me teach you something for a campfire.
`;
const NL_C=`
crumb|a|The Damp Biscuit|BISCUIT|Mrs Overy Dunk|f.8|Normie|butterknives|toastie,soup,tart|soup
You will have a tea. That was not a question, dear. Milk is in. So is the biscuit. We are waiting to see what it does.
The trick is three seconds. Four is greed. I lost a good friend to four.
You put that scone DOWN, and you turn AROUND.
Well! In my own tea room! I shall have to sit down. I was already sitting down. I shall have to sit down MORE.
Dunked. Double, dear. And there is a tray to wash.
You held on for three seconds exactly. I have been waiting all my life. I am giving you the soup.
crumpet|d|The Hot Crumpet|CRUMPET|Barnaby Nook|m.6|Earth|sickle|pie,stew,toastie,tart|pie
Everybody laughs at the sign. Then they have the crumpet, and nobody is laughing.
The big maple dropped a leaf in the jam one year. We won a cup for it.
Not the CRUMPET! Take my wallet! Not the CRUMPET!
You have got butter on your chin, and blood on your conscience.
There. A little lie down on the rug. Double, and I will have the plates back.
You brought your cup back to the counter. That is it. That is all that I ever wanted from anybody. Here is Mother's pie.
moss|g|Moss and Muffin|MUFFIN|Fern Tuffet|f.35|Earth,Water|fieldhand|salad,soup,pie,omelette|salad
Everything in here grew within sight of the window. Some of it is still growing. Do not sit on the blue one.
A thing in the wood does the washing up, if you leave the door open. I leave the door open.
Oh dear. I will have to ask the brambles to have a word.
You are stronger than you look. Most things are, in the wood.
Shh. Moss is lovely to land on. Double, please. It goes to the snails.
You asked the salad how it was. Come out the back. I will introduce you to the herbs.
mitten|j|The Cosy Mitten|COCOA|Olga Fleece|f.75|Water,Normie|icicles|chocpot,stew,smores,soup|stew
Boots off. Socks off. Sit by the fire, and do not speak until you can feel your face.
We get four hours of sun in winter. I spend them hanging the washing out and swearing.
You go out there without paying, and you will be back in a minute BEGGING. Fine! I will do it the short way!
Ooh. That warmed me up. I have not been this warm since my wedding.
You will stay down there until you have thought about it. Double. Then cocoa. I am not a savage.
You came through the snow for my stew. Twice. Sit. I am going to tell you what "simmer" means.
blown|l|Blown Away|TEAS|Gus Updraft|m.45|Wind|rainyday|tart,toastie,peachice|tart
Hold your cup with both hands. Hold your hat. If you see a scone going past, that one is yours.
We nailed the tables down in spring. We did the chairs in summer. The customers are next.
You will never get that door open. It has been BLOWING AGAINST IT ALL DAY. Ha!
Well, that took the wind out of me, and there was a lot of it.
You blew over. They all do. Double, and hang on to the plates.
You caught the scone. In the air. In your TEETH. Come and learn the lemon one, it is mostly wrist.
ribs|m|The Rib Tickler|RIBS|Osso Marrow|m.7|Dark,Earth|scissors|skewers,soup,chowder,pie|skewers
Welcome! We are all bones here. That is the town motto. It is also most of the soup.
There is a rib over the bar that is nineteen feet long. No, we do not know. No, we do not dig there now.
I have a BONE to pick with YOU! I have waited thirty years to say that!
You have tickled me. I shall be feeling that in the wet weather.
And now you are lying down, like everybody else in Ribbury. Double, and polish the spoons.
You laughed at the bone joke. All of them. All FORTY. Here is what I do with a skewer.
kettle|o|Kettle Is On Fire|KETTLE|Cinder Pott|f.5|Fire|evilkettle|curry,breakfast,chocpot,toastie|breakfast
The kettle is on. The kettle is always on. We cannot get near it to turn it off.
You get used to the ash. We call it pepper.
You are not going out of that door. For one thing, it is about nine hundred degrees.
Fine! Go! I hope that your eyebrows never come back!
Lightly toasted. Double. Use the tongs for the washing up.
You brought me a cold flannel. Without asking. Do you want to know how I fry an egg? I put it on the step.
pitstop|p|The Pit Stop|PIT|Gaz Leakey|m.35|Cyber,Fire|hubcap|breakfast,burger,toastie|burger
In, fed, wiped down and out in under nine seconds. That is the record. He was sick, but it is the record.
Everything is fried in the same oil. So are the cars.
RED FLAG! RED FLAG! They have left the pit without PAYING!
You have dropped me a lap. Fair and square. Go on, leg it.
Black and white flag, mate. Double, and get a sponge on those plates. Then the windscreen.
You leave rubber when you leave. I respect that. Here is a burger that you can eat with one hand on the wheel. Do not do that.
`;
const NL_P=`
nipple|b|foundry|The Greased Nipple|NIPPLE|Nora Sprocket|f.6|Metal,Melee|mallet
It is a part. It goes on a bearing. You put the grease in it. Everybody can stop smirking now.|My mother ran this place, and her mother. The council have asked all three of us to change the name. We changed the council.
Hot Bearing|16|1.7|It arrives on a small tray, spinning.
Ted Bushing|m.8|I have been barred from this pub eleven times. I am very fond of it.|My wife said, it is me or the pub. I do miss her sometimes. Mostly on quiz night.
Wilma Cogg|f.5|I work the big press. Nine hundred tonnes. You learn to keep your opinions out of the way.|I dropped a wedding ring in the machine once. Somewhere there is a very romantic kettle.
nail|b|station|The Hammered Nail|NAIL|Clout Baggins-Orr|m.5|Metal,Earth|anvilstick
We have two kinds of customer. Hammers, and nails. By closing time they are all nails.|That dent in the bar is the shape of my grandfather's head. It is not a sad story. He did it for a bet, and he won.
Four-Inch|14|1.5|One is enough. It has never once been one.
Shift Foreman Ade|m.6|They say that the hum in the works is the furnace. I turned the furnace off, in June.|I have eighty men under me, and not one of them knows where the good spanner is. It is in my bath.
Little Moira|f.4|I am not little. There was another Moira. She was enormous. She was the kindest person that I ever met.|If anybody asks, I was here all night. If my husband asks, I was here for ONE.
backside|c|plaza|The Queen's Backside|QUEEN|Sir Percy Tapp|m.7|Normie,Magic|cupid
It is a very OLD pub. It is BEHIND the old palace. It is the queen's back SIDE. You are all children.|A king drank here once. He sat on that stool. He paid with a button. We have still got the button. We have still not got the money.
Royal Flush|20|2|You will be up to see it off again shortly.
The Honourable Tarquin|m.35|I came in to slum it for an hour. That was two years ago. I have a dartboard named after me.|Father has cut me off. I do not mind. He never knew how to pour.
Baroness Fluke|f.8|I have been married four times, and I can only remember three of the funerals.|I was very beautiful, you know. It was exhausting. This is much better.
slug|c|oldtown|The Slug and Regret|SLUG|Mave Tallow|f.55|Dark,Water|lastword
The slug is behind the bar. He is called Desmond. The regret is generally on the other side of it.|Never trust a pub with clean windows. It means that people have been trying to look out.
Slow Desmond|15|1.6|It comes up on you quietly, and it leaves a trail.
Corin Ledger|m.4|I do the books for half the street. I know what everybody earns. That is why I drink.|I once told a girl that I loved her in a spreadsheet. She corrected a total. We have two children.
Ottoline|f.7|I read palms. Give it here. Oh. No, never mind. It is nice and clean, anyway.|You have a very long life line, love. It goes right off the edge. I have only seen that on you.
wetcap|e|docks|The Wet Captain|CAPTAIN|Bess Bilgewater|f.6|Water,Melee|harpoon
Careful, that floor is slippery. It is supposed to be. It keeps them honest.|The captain is that one in the corner. He came in out of the rain in the year of the big tide, and he has not dried since.
Bilge Rat|15|1.8|It has got a tail in it. It is liquorice. We are fairly sure.
The Wet Captain|m.8|(He drips.) I had a ship. She was a good ship. I put her down somewhere, and I cannot remember which sea.|You hear a bell out there, on a still night. It is not a buoy. I know all of the buoys.
Jolly Rodge|m.3|I have a tattoo that I cannot show you. I can tell you that it is spelled wrong.|I have a girl in every port. They have a card game on Wednesdays. I am not invited.
cockbull|e|market|The Cock and Bulldog|COCK|Hen Pecksniff|f.5|Wind,Normie|lastword
It is a BIRD. There he is, on the beam. He crows at closing time, and he bites if you argue.|We used to have a bulldog as well. The bird won.
Early Bird|12|1.4|There is an egg in it. You will find it.
Pastor Wick|m.7|I only come in to save people. I have saved the seat by the fire, so far.|I told the congregation that drink was a slippery slope. Then I said that at the bottom of the slope is a perfectly nice pub.
Gull Marjorie|f.6|They call me that because I steal chips. That was your cue to look at your chips.|I raised nine gulls by hand. They all left. One of them sends money.
shaft|f|market|The Deep Shaft|SHAFT|Doug Downing|m.55|Earth,Dark|drillsergeant
Longest bar on the ledge. Goes all the way back into the rock. Nobody has ever come back from the snug and complained.|We have the coldest cellar in the country. We do not know what is keeping it cold.
Firedamp|18|2.2|Do not breathe out near the candles.
Old Seam|m.9|I went down at fourteen, and I came up at sixty. I missed three wars, and all of the hats.|You put your ear to the rock on a night shift, and it is going in, and out. We called it the bellows. We did not have any bellows.
Pickaxe Patsy|f.45|I have broken every finger that I have got, and two that I have not.|There is a wall down there that we do not mine. The foreman said that it was somebody's roof.
cracked|h|canal|The Cracked Pot|POT|Isadora Chip|f.65|Magic,Metal|crossword
Everything in here has been broken, and glued. The glasses. The mirror. Me. We hold more than you would think.|The dune sings on a hot night. It is only the sand cooling. It has a lovely voice for sand.
Prism Slammer|17|1.9|You will see seven of everything. You will like four of them.
Kaleb Facet|m.4|I cut diamonds for a living. I came in here with a steady hand, once. I put it down somewhere.|I have looked right into the heart of the biggest crystal on the island. There was somebody looking out.
Miss Shimmer|f.35|I am not drunk. I am refracted.|I dated a mirror maker. He never looked at me. He looked just PAST me, and he fixed his hair.
dogs|i|plaza|The Dog's Unmentionables|DOGS|Vic Neon|m.45|Cyber,Dark|chatterbox
The dog is real, and he is under the pool table, and he is very proud of them.|This is the only place in Lanternmoor without a screen in it. People come in and cry, just to look at some wood.
Flatline|19|2.4|It goes beep, and then it goes beeeeeeeeeep.
Static Annie|f.5|I had a number tattooed on my arm so that I would remember it. I do not remember what it is the number OF.|The rain says your name if you stand in it for long enough. Everybody pretends that they have not tried it.
Kip Overclock|m.25|I have not slept since I upgraded the toaster. It has opinions.|My ex uploaded herself to the tram network. She is doing really well. She was always on time.
lastorders|i|cemetery|Last Orders|ORDERS|Mortimer Graves|m.8|Dark,Mental|haystack
We share a wall with the graveyard. We share a cellar as well. Nobody has fallen out about it yet.|You can have a pint on your own headstone, if you order it early. Half price. It takes the sting out.
The Undertaker|22|2.6|It measures you up on the way down.
Widow Tallis|f.75|I bring him a half every night, and I pour it on the grass. The grass is in a terrible state.|He used to say that he would be late for his own funeral. He was. Two hours. We found him in here.
The Digger|m.5|Six feet. People think that it is seven, but it is six. You only dig seven if somebody asks you nicely, and pays in cash.|I found a door down there once. Flat, in the ground, with a brass knob. I filled it in. I filled it in TWICE.
dryhump|k|oldtown|The Dry Hump|HUMP|Camilla Dune|f.5|Earth,Fire|thornlash
It is a CAMEL. There is a picture of a CAMEL on the sign. It has not had a drink in nine days. Honestly, you people.|The camel comes in on Fridays. She has the corner table, and she does not tip.
Sand in the Crack|15|1.8|It gets everywhere.
Dusty Rhodes-Bell|m.55|I crossed the whole mesa on foot with one bottle of water. I did not need to. There is a bus.|You see things out there. I saw a lake. I saw my brother. I saw a man in a black coat, with a parasol, who asked me if it was always this bright.
Juanita Spurs|f.4|I ride bulls. Eight seconds, and everybody claps. I wish that somebody had told my husband.|If a stranger buys you a drink, drink it. If a stranger buys you a horse, ask whose horse.
trout|n|market|The Tickled Trout|TROUT|Barnabus Gill|m.6|Water,Normie|squeaky
You tickle it under the chin, and it goes all limp and lets you pick it up. The TROUT. We are talking about a TROUT.|The carnival lot drink here after the lights go out. You have not lived until you have seen a clown cry into a pie.
Greased Weasel|13|1.7|Pop.
Bongo, Out of Hours|m.5|I do nine shows a week. I get hit with a plank. Then I go home, and I walk into the door, and nobody claps.|People are afraid of clowns now. We used to be afraid of people. It has all evened out.
The Bearded Lady|f.45|I am a plumber. It is just that I have a beard. The circus never stops ringing.|I shaved it once, for a man. It grew back in a day. He did not.
`;
{const own=s=>({g:s[0],age:+s.slice(1)});
  const L=NL_R.trim().split('\n');for(let i=0;i<L.length;i+=7){const[id,c,at,n,sg,st,o,g,ty,w,d,t]=L[i].split('|');NLR[id]={id,c,at,n,sg,st,o,...own(g),ty:ty.split(','),w,d:d.split(','),t,hi:L[i+1],chat:L[i+2],block:L[i+3],beat:L[i+4],back:L[i+5],pal:L[i+6]}}
  const C=NL_C.trim().split('\n');for(let i=0;i<C.length;i+=7){const[id,c,n,sg,o,g,ty,w,d,t]=C[i].split('|');NLR[id]={id,c,at:null,n,sg,st:'cafe',o,...own(g),ty:ty.split(','),w,d:d.split(','),t,hi:C[i+1],chat:C[i+2],block:C[i+3],beat:C[i+4],back:C[i+5],pal:C[i+6]}}
  const Q=NL_P.trim().split('\n');for(let i=0;i<Q.length;i+=5){const[id,c,at,n,sg,o,g,ty,w]=Q[i].split('|'),[hi,chat]=Q[i+1].split('|'),[dn,p,s,t]=Q[i+2].split('|'),rg=j=>{const[rn,rgd,a,b]=Q[i+j].split('|');return{n:rn,...own(rgd),l:[a,b]}};NLP[id]={id,c,at,n,sg,st:'pub',pub:1,o,...own(g),ty:ty.split(','),w,hi,chat,sp:{n:dn,p:+p,s:+s,t},reg:[rg(3),rg(4)]}}}
const NL_ALL={...NLR,...NLP};
/* drinks that every pub has. s: how far down the road it takes you */
const NL_DRINK=[
  {n:'Old Regret',p:8,s:1,t:'The bitter. It has been let down before.'},
  {n:'Widow\'s Black',p:10,s:1.2,t:'You could stand a spoon up in it. People have. They come back for the spoon.'},
  {n:'Hedge Cider',p:9,s:1.4,t:'Made in a bath by a man who has not got a bath now.'},
  {n:'Moonberry Fizz',p:12,s:1,t:'Pink. Goes straight to the knees.'},
  {n:'Dragon Piss',p:16,s:2,t:'It is a brand name. We have asked them to put that on the label.'}];
const NL_SOFT=[{n:'Tap Water',p:0,s:-1.2,t:'Free. Wet. It judges nobody.'},{n:'Ginger Beer',p:4,s:-.4,t:'All of the noise and none of the consequences.'},{n:'A Bag of Pork Scraps',p:6,s:-.8,t:'Mostly hair. Soaks it up beautifully.',food:1}];
/* 0 to 5, and what they are called */
const NL_LV=['Sober','Warm','Merry','Wobbly','Hammered','Algezirious'];
const NL_UP=[
  ['Everybody in here is a bit nicer than they were a minute ago.','You can feel your ears. They are having a lovely time.'],
  ['You have told a stranger that he has got kind elbows.','You know all of the words to this song. There is no song.'],
  ['The floor has started asking you questions.','You go to lean on the wall. The wall had other plans.'],
  ['You have just explained dreams to a coat stand. It took it very well.','You love everybody. You love that chair. You are going to fight that chair.'],
  ['You are algezirious. There is no other word for it. There was not a word for it, until just now.','You can see round corners. You can see tomorrow. Tomorrow has got its arms folded.']];
const NL_MUP=[
  ['{m} has had a sniff, a sip, and a small think.','{m} has gone pink about the edges.'],
  ['{m} is humming. It only knows one note, and it is giving it everything.','{m} has put its whole face in the glass.'],
  ['{m} has made friends with its own foot.','{m} is walking in a very straight line. It is not the line that you are on.'],
  ['{m} wants to fight the dartboard.','{m} has climbed on a table and roared. It got a round of applause. This was a mistake.'],
  ['{m} is algezirious. It has just tried to arm-wrestle the moon.','{m} has gone very quiet, and is now stronger than God.']];
const NL_CUT=['No. Look at you. You are algezirious. That is a real word, I had it put on a sign.','You have had enough. You had had enough two of those ago. Water.','I can serve you, or I can catch you. I have not got the hands for both.'];
const NL_CUTM=['Not for that one. It has just bitten the bell.','It has had plenty. It is trying to pay me with a shoe.'];
const NL_MORN=['Your mouth tastes as though something moved in, had a family, and moved out again.','Somebody is hitting a gong. It is your own eyelids.','You remember the singing. You had hoped that you had dreamed the singing.'];
const NL_MORNM=['{m} is lying face down, and will not be taking questions.','{m} has put a cushion over its head. It is not your cushion. You do not own that cushion.'];
/* what the pub is saying, by how many ribbons you have */
const NL_GOS=[
  ['There is a kid from Puddlehollow going for the ribbons. Twenty-one. That is a kid. I have got socks older than that.','They say that the cup is fixed. They have said it for thirty years. It is the only thing round here that HAS been fixed.','Tansy in the purple hat bought a round once. She asked everybody what they had dreamed. Then she wrote it down.'],
  ['One ribbon! I heard that you cried. I heard that the OTHER one cried. I heard that everybody had a lovely time.','There is a redhead about, asking after you. Green jacket. Very casual. Asked four times.','The leader said that it came off in your hand like a loose tooth. The ribbon. Not her hand.'],
  ['Two of them now, is it. My brother in law had two. He never went back for a third. He would not say.','Do you know that the wild ones have been coming in closer? They sit at the edge of the lamps. It is like being watched by a very shy audience.','A man in a black coat was in on Tuesday. Good manners. Did not touch the drink, and cried when it went flat.'],
  ['Three. You are halfway, near enough. My dog growled at the sky all last night. We have not got a dog.','They say that ribbon is really stitching. I said, holding what? And everybody looked at their drink.','Somebody has been round buying up black candles. Seven at a time. Pays in old money.'],
  ['Four. The beer went off, the night that you won it. All of it. All at once. Landlord wept.','People are not going home by the bridge now. Nobody said so. We all just stopped.','My little lad drew the family. There was one too many. He said, that is the one who is not born.'],
  ['Five. I do not want to know how. I just want to know if you are sleeping. You are? Then it is only the rest of us.','They have stopped ringing the bells after dark. Something was ringing back.','Old Seam says that the rock has started breathing FASTER.'],
  ['Six. Sit down. No, sit. This one is on me. You look like somebody carrying a very full tray.','The redhead was in. Did not drink. Just sat there, and looked at the door as if you might be late.','We counted heads at closing. We always count heads now. There was one more than there were hats.'],
  ['Seven. Well. That is that, then. Cheers. If it all goes black, I want it known that I never liked that wallpaper.','There is nothing left holding it shut, is there. That is all right. You have got a kind face. Maybe that is what was wanted.','Drink up. Whatever is under that dome, it cannot come in here. It is not a member.']];
const NL_AFTER=['Quiet lately, is it not. I keep listening for it. Do you know, I almost miss it?','You are the one who went up the stairs. Your money is no good here. I mean that. Put it away. Well, buy the crisps.','I dreamed last night. An ordinary one. I was late for something, with no trousers on. It was WONDERFUL.'];
/* guests with nothing to do with anything */
const NL_GUEST=['I come here for the food. I also come here because she knows that I come here.','Do not have the special. The special is an apology.','We are on a first meeting. It is going very well. He has not stopped apologising to the spoon.','I ordered for one. They brought two. I have not said anything. It is nice, to be expected.','Is that yours? It is staring at my chips. It can have ONE.','I am celebrating my divorce. Those are my children. That is my divorce lawyer. We are very happy.','I send it back every time. It is never the food. I just like to be asked what is wrong.','They wrote "table for eight" and there are seven of us. We have not liked to ask.','My monster has better manners than my husband. She also has better knees.','I had the soup. I am going to say nothing, and I would like you to notice how hard I am saying it.','The waiter winked at me. Or he has got something in his eye. I am choosing the wink.','I came for lunch. I think that it was lunch.','Fifty years married, and she still steals my potatoes. I order potatoes for her to steal. I do not even like potatoes.','If I faint, it is the chili. If I cry, it is also the chili. If I propose to you, run.','Somebody under this table is holding my foot. I am hoping that it is somebody that I came with.'];
const NL_COLD=['We have had word about you. Money first, this time. On the table, where I can see it.','You are the one who runs. I have got a cousin on that door, and she has not had a fight all week. Pay first.','I know that face. It is up in a window two streets over. They have been quite cruel about the chin. Pay before you sit.'];
const NL_YOU=['You. YOU. You have got a nerve, and I have got a rolling pin.','Well, well. My favourite portrait has come to life.','Look what has crawled back. I had your picture done. It is not flattering. Everybody says that it is a very good likeness.'];
const NL_PAID=['That is us straight, then. I am taking the poster down. I am keeping the moustache that somebody drew on it.','Paid, and sorry with it. I will tell the others that you can be let in. I will tell them to count the spoons, as well.'];
const NL_HAG=[['Say how good it was','Nobody has ever said that about the {d}. I am going to need a minute.','You are laying it on thicker than the butter. The price stands, and it has got taller.'],['Tell them about your sick grandmother','Oh, the poor old thing. Here. Take something off, and take her a bit of cake.','You had a sick grandmother last week, and she was dancing on my table.'],['Let {m} do the eyes','Oh, that is not fair. That is not FAIR. Look at its little FACE.','It is doing the eyes. I have three of my own at home. I am dead inside.']];
/* what a drunk hears, and what a drunk is offered */
const NL_ODD=[['Tell them about the moon','You tell them about the moon. You tell them all of it. It takes some time, and there are gestures.'],['Ask if they are a horse','They are not a horse. They think about it for longer than you would like.'],['Challenge the furniture','You square up to a chair. The chair does not flinch. You respect that.'],['Say "algezirious"','You say it. It comes out perfectly. Everybody stops, and looks at you with a sort of awe.'],['Hug them','You hug them. You get most of them. It goes on for a verse and a half.'],['Whisper a secret','You whisper it very loudly. It was about cheese. They promise not to tell.'],['Forget what you were asked','What were they saying? It was a lovely voice. It is a shame about all of the words in it.'],['Offer to marry them','They are very kind about it. They say that you should both sleep on it. Separately.']];
/* a drunk monster, in a fight */
const NL_DUMB={
  hug:['{m} puts its arms round {f}, and says something long and damp into its neck.','{m} has forgotten what we were cross about. It gives {f} a hug.'],
  pole:['{m} swings at the scenery. The scenery wins.','{m} squares up to a rock. The rock is having none of it.','{m} throws everything it has got at the wrong {f}. There are two of them, from where it is standing.'],
  sing:['{m} stops, and sings the first line of something filthy.','{m} raises a glass that is not there. Its blood is up!'],
  nap:['{m} has a little lie down. It only closes its eyes for a second.']};
const NL_QUIZ=[['What do you call a monster with no eyes?',['A mnster','Whatever you like, it cannot see you','Kevin'],1],['How many people sat down for the Kindly supper?',['Six','Seven','It depends who is counting'],1],['Which is heavier, a tonne of ribbons or a tonne of worms?',['Ribbons','Worms','The worms are, once they find out'],2],['What is the capital of regret?',['The letter R','Highcrown','My sister\'s house'],0],['What goes up and never comes down?',['Your age','The price of a pint','Both, and I will thank you not to look at me'],2],['Who is under the pool table?',['The dog','The landlord','Nobody, officer'],2],['A tram leaves Gullwing Quay at nine. When does it arrive?',['Ten','When it is ready','It says sorry, twice'],1],['What did the First One want?',['Company','Blood','A biscuit'],0],['What is the correct number of pancakes?',['Six','Seven','There is no correct number, and that is the tragedy'],2],['Why did the bird win?',['It bit first','It had more to lose','It was a very bad bulldog'],0],['How long is the lost line of the lullaby?',['Four words','As long as somebody waits','We do not sing that one in here'],2],['Name something that you should never say to a landlady.',['"Same again"','"Is it clean?"','"You remind me of my mother"'],1]];
const nlTx=(s,m,f)=>s.replaceAll('{m}',m||'').replaceAll('{f}',f||'').replace(/^\w/,c=>c.toUpperCase());
