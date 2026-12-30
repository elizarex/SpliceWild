/* What the bus says, what is painted on it, and what the people on it think. The bus itself is in js/bus.js. Prefix bz.
   House voice: dry, warm, short sentences, British spelling, no long dashes. */

/* one route in each of the eight cities: number, and why it is that number */
const BZ_NO={
  c:['7B','There was a 7A. We do not discuss 7A.'],
  b:['3','Routes 1 and 2 were eaten. Not all at once.'],
  e:['11','It was route 1. A gull stood next to it.'],
  f:['40','The other thirty-nine are still underground.'],
  h:['8','Seen in a mirror it is still 8. That was the whole meeting.'],
  i:['13','The sign writer was paid per bad feeling.'],
  k:['1','There is one road. It goes round.'],
  n:['99','It comes with a flake.']};

/* the five buses, each with its driver. The names are painted under the front window */
const BZ_BUS=[
  {n:'DOREEN',plate:'S70P 1T',who:'Mr Plimsoll',look:{hair:'#a4a3a6',hat:'#4a1c44',beard:1,skin:'#f2c8a0',p:{age:.75}},
    hi:['You want the bus. I have one here.','She only turns left. She had a bad right in the spring and nobody has pushed it.']},
  {n:'BIG KEITH',plate:'KE17 H',who:'Gwen Ottershaw',look:{hair:'#c0622c',long:1,skin:'#f8dcc4',p:{fem:1,age:.4}},
    hi:['Mind the step. It minds you.','I do not stop for hands. I stop for stops. That is what they are called.']},
  {n:'NOREEN',plate:'N0R 33N',who:'Dilwyn Tull',look:{hair:'#1d1626',hat:'#4a1c44',skin:'#a06a42',p:{age:.35}},
    hi:['Hop on. No, do not actually hop. The floor is original.','I am never late. The town is sometimes early.']},
  {n:'UNCLE PAT',plate:'P4T',who:'Betty Crank',look:{hair:'#ecebe6',long:1,skin:'#e0a878',p:{fem:1,age:.85}},
    hi:['Forty years on this loop, love. I have been all the way round.','Sit where you like. Not behind me. That is where my sandwiches sit.']},
  {n:'TEMPORARY',plate:'TBC 1',who:'The relief driver',look:{hair:'#5a3a24',hat:'#4a1c44',beard:1,skin:'#c68a5c',p:{age:.55}},
    hi:['I am only filling in. Eleven years in June.','They have not told me my name for the badge yet. Come in, come in.']}];

/* they were on when you got on, and they will be on when you get off. [name, look, lines] */
const BZ_FOLK=[
  ['Mrs Booth',{shirt:'#8c3f6a',hair:'#ecebe6',long:1,skin:'#f8dcc4',p:{fem:1,age:.9}},['I get off at the one after next. I have been saying so since Tuesday.','My sister drives a tram. We do not speak. We ring.']],
  ['Colin',{shirt:'#4f8a5c',hair:'#5a3a24',skin:'#e0a878',p:{age:.45}},['I like the top deck. You can see into all the offices. They are mostly eating.','I was going to work. I will be honest, that was some time ago.']],
  ['A man with a fern',{shirt:'#caa23c',hair:'#1d1626',beard:1,skin:'#a06a42',p:{age:.5}},['It is not my fern. We got talking.','It has its own ticket. It paid with a leaf. The driver gave it change.']],
  ['Priti Lamb',{shirt:'#3f7fb8',hair:'#1d1626',long:1,skin:'#c68a5c',p:{fem:1,age:.3}},['I am revising. This bus is chapter nine.','If you press the bell twice, nothing extra happens. I have the notes.']],
  ['Old Fergus',{shirt:'#6a6a72',hair:'#a4a3a6',hat:'#33446e',beard:1,skin:'#f2c8a0',p:{age:.95}},['They used to have a horse. It turned right whenever it liked.','I remember when all this was the other side of the road.']],
  ['Denise from the depot',{shirt:'#5a2450',hair:'#dcb45c',long:1,skin:'#f2c8a0',p:{fem:1,age:.55}},['I am not here. If anybody asks, I am inspecting the seat.','Nineteen pence of gum under that one. I do the valuations.']],
  ['A lad with a trombone',{shirt:'#b04a3c',hair:'#c0622c',skin:'#f8dcc4',p:{age:.25}},['It counts as luggage. When I play it, it counts as an incident.','I know one song. I know it as far as the bend.']],
  ['Mr Okonjo',{shirt:'#ece0c4',hair:'#1d1626',skin:'#7a4c30',p:{age:.6}},['Best three coins in the city. The seat is warm and nobody asks you to buy a biscuit.','I met my wife on this bus. She got off. I got on. We waved.']],
  ['Two coats',{shirt:'#33446e',hair:'#5a3a24',hat:'#7a4a8a',long:1,skin:'#e8b88e',p:{fem:1,age:.65}},['I am wearing both because the hook is on the other bus.','It is always colder on the left. We only ever go left. You work it out.']],
  ['Wendell',{shirt:'#d8809a',hair:'#dcb45c',skin:'#f8dcc4',p:{age:.4}},['I am training for the walk to the bus stop.','I once fell asleep and woke up here. It is a loop. That was the good news.']]];
/* and what they say when they see what is walking behind you. {m} is its name */
const BZ_MON=['Does {m} pay half?','{m} has taken the window seat. I am not going to be the one who says something.','Is it all right if {m} sniffs my shopping? It is a bit late to ask.','{m} looked at the bell. {m} knows what the bell is.','I had one like that. It got off at the market with my umbrella.'];

/* people who wait at the stops: [name, first thing, second thing] */
const BZ_WAIT=[
  ['Someone in a queue',['I am first. There is nobody else, but I am first.'],['It comes every hour. I like to let a few go by, to be sure.']],
  ['Edwin, waiting',['I am not getting on. I just like it when the doors go.'],['Psssh. Listen for it. Psssh. Lovely.']],
  ['A woman with a flask',['You can read the timetable on the post. It is the only book round here with a happy ending.'],['I had a car. It was very quick. I never met anybody.']],
  ['Marguerite',['My husband is on it. He has been on it since breakfast. I hold up his lunch and he waves.'],['Next time round I will throw the sandwich.']],
  ['A man with a stopwatch',['Eleven minutes with the doors open. I have timed it. I have timed the timing.'],['If you stand in the road it goes late. Then it hurries. I have seen it hurry. It wobbles.']]];

/* when a corner has no famous name of its own */
const BZ_ODD=['by the bin','the quiet end','where it smells of toast','opposite the wall'];

const BZ_SAY={
  poor:['Three coins. That is all it is. You have not got three coins, have you.','No. Well, I cannot let you on for nothing. There is a form. You can sing, or you can do the windscreen.'],
  sing:['You sing the only song that everybody knows. Nobody knew it.','One verse. The brakes join in for the chorus. A window opens and somebody throws in a coat.','You sing. Halfway through, the bus starts to sing. The driver says that it does that.'],
  wipe:['You wipe the windscreen with your sleeve. There is a bus stop behind the dirt. That explains a few things.','You do the windscreen. There was a whole pigeon in there, living its life.'],
  free:['Your season ticket works here as well. The driver holds it up to the light and is moved by it.'],
  paid:['Three coins. The machine prints a ticket. The ticket says "ticket".','Three coins. You get a ticket and a mint. The mint is from before.','Three coins. The machine thinks about it, and then it goes ping.'],
  off:['You step down. Psssh, says the bus, which is the nicest thing that anybody has said all day.','Off you get. Your legs still think that they are going left.','The driver nods at you. From a driver that is practically a hug.'],
  round:['You have been all the way round. The driver has started to think of you as a seat.','That was the whole loop. Four corners, all of them left.'],
  on:['The doors fold shut. The bus breathes in and pulls away.','You find a seat upstairs at the front. Obviously.'],
  road:['"Take your time, love. I have got a book."','"I am paid by the hour. Are you?"','"That is a road. You are in it. I only mention it."','Someone upstairs has started a slow clap.','"I have parked behind better than you."'],
  people:['"Coming through! Politely!"','"Sorry! Bus!"','"Oh! It is the bus! I love the bus!"'],
  towed:'The bus stops, sighs, and nudges your parking with its nose. It is on the pavement now. There is a note. The note says "no".',
  back:'You step back onto the kerb. It was that or become a bus stop.',
  bell:['Ding ding. The sign lights up. Somebody tuts, because they wanted to press it.','Ding ding. That is it. That is the whole thing. Still good, though.'],
  again:'It is already lit. You press it anyway. Everybody does.',
  same:'You want the stop that you got on at. The driver has met people like you. He likes them.',
  empty:'The bus is not stopping just now. It has a corner to do.',
  small:['Please do not talk to the driver. He gets attached.','Please hold on. It does not matter what to.','Dogs, worms and larger go upstairs.','If you miss it there is another one. This is the main idea of buses.','Left turns only. The Corporation is aware.','Lost property is in the office. The office is lost.']};

/* the adverts. None of these firms exist, and two of them should not */
const BZ_ADS=[['THE CORPORATION OMNIBUS','it was going this way anyway'],['MOTHER MOLL\'S PICKLED EGGS','one is plenty'],['ARE YOU SITTING DOWN?','you should be sitting down'],['LARGE HAT WAREHOUSE','now with smaller hats'],['LEARN THE TUBA BY POST','your neighbours already have']];
const BZ_POST=[['MISSING','one glove','answers to Left'],['VISIT','THE COAST','it is still there'],['SOUP','ask your','doctor'],['WORMS?','no thank','you']];
