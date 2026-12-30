/* Appended before the kitchen builds its indexes. No change to existing favourites. */
const ixRecipes=`Lantern Hash|spud onion pepper|chop fry flip|The pepper lights the way home.
Shed Door Soup|leek spud milk|peel boil stir|The ladle stands up all by itself.
Dawn Parcel|egg cabbage rice|crack fry plate|Still warm after the first mile.
Rockpool Rice|rice clam seaweed|boil stir season|A small tide in a tin bowl.
Copper Kettle|carrot ginger honey|peel grate boil|Good for a voice worn out cheering.
Red Roof Toast|bread tomato cheese|chop grate bake|The cheese slides off at the corners.
Ribbon Roll|flour egg berrymix|crack mix bake|Cut across it to see the spiral.
Pellow Pie|chop onion flour butter|chop knead bake|There is a bylaw about sharing the crust.
Moor Skewers|shroom leek oil|chop skewer flip|Three little umbrellas on a stick.
Garden Fritters|corn flour egg|crack stir fry|The crisp bits go first.
Ferry Cakes|fish spud lemon|peel mix fry|Best eaten with a view of water.
Glasshouse Noodles|noodle pepper soy|boil chop stir|The steam grows its own weather.
Supper Knots|flour garlic butter|knead bake season|Nobody remembers tying them.
Stable Mash|spud milk herbs|peel boil mix|Leave a hollow for the butter.
High Wire Squid|squid chili lemon|chop skewer fry|A kick on the very last bite.
Saltwind Prawns|prawn garlic salt|peel fry season|Smells like the pier at closing time.
Torch Chicken|drumstick honey chili soy|mix bake flip|Sticky enough to catch a thief.
Tollgate Slaw|cabbage carrot ginger soy|chop grate mix|Crunch twice before crossing.
Cinder Coins|sausage corn onion|chop fry plate|No shop will take them. We checked.
Bacon Braid|bread bacon cheese|grate fry bake|Pull from both ends.
Mossbank Pot|shroom rice herbs butter|chop boil stir|The smell brings everyone back.
Snowcap Pudding|rice milk sugar|boil stir plate|It wobbles when you speak.
Moonlit Pearls|berrymix honey milk|mix stir plate|Each berry wears a tiny halo.
Lost Mitten|apple flour butter|peel knead bake|The other one is in the stove.
Orchard Sparks|peach ginger sugar|grate fry flip|The skin crackles like a little fire.
Hob’s Reward|choc marsh bread|chop bake plate|For the stove that did all the work.
Seventh Slice|lemon flour egg sugar|crack mix bake|Six friends insist they only took one.
Underpass Cocoa|choc milk chili|grate boil stir|A warm hand in a dark place.
Pillow Pocket|peach marsh flour|chop knead bake|Too delicious to sleep on.
Coming Home|apple berrymix honey lemon|peel boil stir plate|Each spoonful tastes like a different kitchen.`.split('\n');
ixRecipes.forEach((line,i)=>{
  const [n,foods,steps,t]=line.split('|'),use=foods.split(' '),k='trail'+(i+1);
  const fx={love:12+3*use.length,heal:use.length===4?.34:.23};
  DISHES[k]={n,use,do:steps.split(' '),from:'start',field:1,fx,t};
  ITEMS['d_'+k]={n,p:0,t,dish:k,food:fx.love};
});
