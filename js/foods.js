/* Everything you can eat. The table only: cooking, camps, restaurants and shops read it.
   FOODS[k]: a thing you buy or find. g: family (veg fruit grain meat fish dairy spice sweet drink odd). p price. c colour, sh shape for the drawing (round long leaf drop loaf slab egg jar bottle shell root cube). In the bag as S.bag['f_'+k].
   DISHES[k]: made from foods. use: what goes in. do: steps of the cooking game (chop peel stir fry boil bake knead grate season flip plate skewer crack mix). fx: what it does for one monster:
     love (friendship), heal (part of its health), and buff [stat atk|def|spd|sp|crit|xp, part, fights]. from: where the recipe comes from (start, book, or a restaurant id). */
const FD=(s,o)=>{for(const l of s.trim().split('\n')){const[k,n,g,p,c,sh,t]=l.split('|');o[k]={n,g,p:+p,c,sh,t}}return o};
const FOODS=FD(`
onion|Weeping Onion|veg|6|#d9a35c|round|It started it.
spud|Ugly Potato|root|5|#b98a52|root|Beautiful on the inside. Mostly starch.
carrot|Night Carrot|veg|6|#f07f22|long|For seeing what you wish you had not.
leek|Rude Leek|veg|7|#8fc25a|long|The greengrocer keeps it at the back.
cabbage|Cabbage, Large|leaf|7|#8dc474|round|You asked for small. This is small.
tomato|Bruiser Tomato|fruit|7|#e23b2e|round|Been in fights. Won some.
pepper|Bell Pepper|veg|8|#d8322a|round|Rings if you drop it.
chili|Regret Chili|spice|9|#c4161c|long|Tomorrow is another day. A worse one.
garlic|Whole Garlic|spice|6|#efe6d2|round|Ends conversations.
ginger|Ginger Knuckle|spice|8|#caa25e|root|It will arm-wrestle you.
shroom|Polite Mushroom|veg|9|#a9805c|drop|Tips its hat.
corn|Hollow Corn|grain|7|#f2cb3c|long|Somebody ate the middle out. Carefully.
rice|Sack of Rice|grain|8|#f4efe0|jar|A year of dinners or one very silly afternoon.
flour|Gristmill Flour|grain|7|#efe4cf|jar|From Old Thunder. White again.
noodle|Dry Noodles|grain|8|#ead08a|slab|Student gold.
bread|Yesterday's Loaf|grain|6|#c98b46|loaf|Today it is a weapon.
egg|Large Brown Egg|dairy|6|#c98f66|egg|Nobody's. We asked.
milk|Bottle of Milk|dairy|7|#fbfaf2|bottle|From Moodonna's farm. She says hello.
butter|Half a Butter|dairy|9|#f6da6a|slab|The other half is a crime scene.
cheese|Angry Cheese|dairy|12|#eab53c|slab|Aged eleven years. Bitter about it.
sausage|Mystery Sausage|meat|12|#a4503c|long|Do not solve it.
chop|Thick Chop|meat|16|#c65a50|slab|Goes tss.
bacon|Streaky Bacon|meat|14|#c9584e|slab|The reason mornings have a smell.
drumstick|Drumstick|meat|13|#c98a4a|drop|No rhythm whatsoever.
fish|Slapping Fish|fish|12|#7fa8c4|long|Fresh enough to answer back.
squid|Shy Squid|fish|15|#d8a0b4|drop|Inks when complimented.
clam|Grumpy Clams|fish|13|#b9ab98|shell|They have heard your jokes.
prawn|King Prawn|fish|16|#f08a62|long|Constitutional only.
apple|Bitten Apple|fruit|6|#d8382e|round|Not by you. Try not to think.
lemon|Sour Lemon|fruit|6|#f4dd3a|drop|It has opinions about you.
berrymix|Hedge Berries|fruit|8|#6a3aa4|round|All safe. Nearly all.
peach|Soft Peach|fruit|9|#f6a670|round|Handle like news.
sugar|Sugar|sweet|6|#ffffff|cube|Morale, by weight.
honey|Honeycombat Honey|sweet|12|#e8a21c|jar|She fought for it.
choc|Cooking Chocolate|sweet|11|#5a3322|slab|Never makes it to the cooking.
salt|Sea Salt|spice|4|#eef2f4|jar|Reef tears, filtered.
herbs|Bunch of Herbs|spice|6|#5a9a48|leaf|Smells of a garden you had once.
soy|Black Sauce|spice|8|#2c1a18|bottle|Two drops. TWO.
oil|Frying Oil|spice|7|#e8c24a|bottle|Spits.
seaweed|Reef Weed|leaf|8|#2f6a50|leaf|Crisps, for mermaids.
marsh|Marshmallow|sweet|8|#f6d6e0|cube|Built for fire.
`,{});FOODS.spud.g='veg';FOODS.cabbage.g='veg';FOODS.seaweed.g='veg';
const DISHES={
  toastie:{n:'Cheese Toastie',use:['bread','cheese','butter'],do:['butter:grate','fry','flip','plate'],from:'start',fx:{love:22,heal:.25},t:'The great apology.'},
  omelette:{n:'Fold-Over Omelette',use:['egg','egg','butter','herbs'],do:['crack','mix','fry','flip'],from:'start',fx:{love:24,heal:.3},t:'If it breaks it is scrambled, and it was always meant to be.'},
  stew:{n:'Hedge Stew',use:['spud','carrot','onion','chop'],do:['peel','chop','stir','season'],from:'start',fx:{love:30,heal:.5},t:'Four hours or it is just wet vegetables.'},
  skewers:{n:'Campfire Skewers',use:['sausage','pepper','onion'],do:['chop','skewer','fry'],from:'start',fx:{love:28,heal:.3,buff:['atk',.08,2]},t:'Everything is better on a stick.'},
  smores:{n:'Star Stacks',use:['marsh','choc','bread'],do:['skewer','fry','plate'],from:'start',fx:{love:36},t:'Best eaten outdoors, in the dark, badly.'},
  friedrice:{n:'Midnight Fried Rice',use:['rice','egg','leek','soy'],do:['chop','crack','fry','season'],from:'book',fx:{love:30,heal:.35,buff:['spd',.08,3]},t:'Tastes of being up too late with somebody you like.'},
  ramen:{n:'Eighth Bowl Ramen',use:['noodle','egg','bacon','seaweed','soy'],do:['boil','chop','stir','plate'],from:'noodle',fx:{love:44,heal:.5,buff:['sp',.15,3]},t:'There were only ever seven bowls.'},
  curry:{n:'Regret Curry',use:['chili','onion','drumstick','rice'],do:['chop','fry','stir','season'],from:'book',fx:{love:34,buff:['atk',.16,3]},t:'Delicious. Then the bill arrives.'},
  dumplings:{n:'Fat Dumplings',use:['flour','cabbage','chop','ginger'],do:['knead','chop','mix','boil'],from:'book',fx:{love:40,heal:.4,buff:['def',.12,3]},t:'Pinch them shut or they will talk.'},
  fishchips:{n:'Slap and Chips',use:['fish','spud','flour','oil'],do:['peel','chop','mix','fry'],from:'book',fx:{love:36,heal:.4,buff:['def',.08,3]},t:'Wrapped in bad news.'},
  chowder:{n:'Grump Chowder',use:['clam','milk','spud','bacon'],do:['peel','chop','boil','season'],from:'book',fx:{love:38,heal:.5},t:'The clams are still cross about it.'},
  paella:{n:'Pan for Seven',use:['rice','prawn','squid','pepper','lemon'],do:['chop','fry','stir','season','plate'],from:'book',fx:{love:52,heal:.4,buff:['crit',.08,3]},t:'It serves seven. It always serves seven.'},
  pizza:{n:'Round Argument',use:['flour','tomato','cheese','shroom'],do:['knead','grate','season','bake'],from:'book',fx:{love:44,heal:.3,buff:['spd',.1,3]},t:'Half and half. Nobody was happy.'},
  burger:{n:'Two-Hander',use:['bread','chop','cheese','tomato','onion'],do:['chop','fry','flip','plate'],from:'book',fx:{love:42,heal:.35,buff:['atk',.12,3]},t:'You will need a plan and a towel.'},
  salad:{n:'Honest Salad',use:['cabbage','tomato','lemon','oil'],do:['chop','chop','mix','plate'],from:'start',fx:{love:12,heal:.2,buff:['spd',.14,3]},t:'Nobody has ever been excited about it. It does the work.'},
  soup:{n:'Ribbon Soup',use:['onion','carrot','garlic','herbs'],do:['chop','boil','stir','season'],from:'start',fx:{love:24,heal:.45},t:'You will have questions about the soup.'},
  pancakes:{n:'Pancake Tower',use:['flour','egg','milk','honey'],do:['crack','mix','fry','flip','plate'],from:'book',fx:{love:46,buff:['xp',.2,3]},t:'Stop at six. Nobody stops at six.'},
  pie:{n:'Hedge Berry Pie',use:['flour','butter','berrymix','sugar'],do:['knead','mix','bake','plate'],from:'book',fx:{love:50,heal:.25,buff:['xp',.15,3]},t:'Left on a windowsill, it will be stolen. That is what they are for.'},
  tart:{n:'Lemon Slap',use:['flour','egg','lemon','sugar'],do:['knead','crack','mix','bake'],from:'book',fx:{love:44,buff:['crit',.06,3]},t:'It wakes you up by the face.'},
  chocpot:{n:'Pot of Bad Ideas',use:['choc','milk','chili','sugar'],do:['grate','stir','stir','season'],from:'book',fx:{love:56,buff:['atk',.1,2]},t:'For cold nights and worse decisions.'},
  breakfast:{n:'Full Hollow',use:['bacon','egg','sausage','tomato','bread'],do:['fry','crack','flip','plate'],from:'start',fx:{love:40,heal:.6,buff:['def',.08,2]},t:'One plate, three naps.'},
  peachice:{n:'Soft Peach Ice',use:['peach','milk','sugar'],do:['peel','chop','mix','stir'],from:'book',fx:{love:48},t:'Gone before you can be sad about it.'},
  feast:{n:'The Seventh Plate',use:['chop','prawn','cheese','corn','peach','honey'],do:['chop','fry','stir','bake','season','plate'],from:'secret',fx:{love:90,heal:1,buff:['atk',.15,5]},t:'Set a place for whoever is missing.'}
};DISHES.toastie.do=['grate','fry','flip','plate'];
for(const k in FOODS)ITEMS['f_'+k]={n:FOODS[k].n,p:FOODS[k].p,t:FOODS[k].t,raw:1};for(const k in DISHES)ITEMS['d_'+k]={n:DISHES[k].n,p:0,t:DISHES[k].t,dish:k,food:DISHES[k].fx.love};
