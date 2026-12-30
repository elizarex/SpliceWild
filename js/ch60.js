/* Chapter sixty: no ribbons yet. The first morning turns out to be full of people.
   Words: Rocky Malloy. Story: Dez Fontaine. Who they are and what things look like: js/early.js.
   Threads set here: the licence (ev_lic), the golden beast (ev_gold), the third person in the photograph, the name that you gave to the well (ev_well). */
CHAPTER({id:'c60',events:[
{id:'c60.licence',on:'mark',at:'ra_c60.licence',npc:{who:'pellow',spot:'town',hint:'Constable Pellow would like to see your licence. You have not got a licence.'},if:{rib:[0,3]},gap:0,
 cast:{pellow:[.85,0],me:[-.75,0],lead:[-1.75,.7]},do:[
  ['say','pellow',['Halt! In the name of the... halt. Is that a monster?'],[['tone','pellow','proud'],['cam','two','pellow','me'],['act','pellow','bigpoint',1300]]],
  ['say','',['He is pointing at {lead}. {lead} looks behind itself, to see who he means.'],[['cam','lead','lead','pellow'],['do','lead','doubletake',1500]]],
  ['say','pellow',['You cannot simply walk about with one of those. There is a form. I have been a constable for nine years, and nobody has ever let me use the form.'],[['cam','face','pellow','me'],['do','pellow','pocket',1700]]],
  ['ask','pellow',['Question one. Does it bite?'],[
    ['"No"',[['flag','ev_bite',1],['say','pellow',['No. Good. "Does... not... bite." There we are. Question two. Are you quite sure?']]]],
    ['"Only when asked"',[['flag','ev_bite',2],['say','pellow',['Asked by WHOM? There is only the one line. I shall write "polite".']]]],
    ['"Constantly"',[['flag','ev_bite',3],['say','pellow',['Thank you for your honesty. I shall stand over here.'],[['do','pellow','shrinkback',1500]]]]]]],
  ['say','pellow',['Question nine. In the event of a fire, would the monster be A, helpful, B, unhelpful, or C, the fire?'],[['cam','ots','pellow','me']]],
  ['wait',0,[['walk','lead',[.15,.55],{run:1}],['cam','low','lead','pellow'],['do','lead','sniff',900],['wait',700],['hit','lead','pellow','bite','flinch'],['shake',.06]]],
  ['say','',['{lead} has eaten question nine. It has also eaten questions four to eight, and a corner of the constable\'s cuff.'],[['thing','form'],['walk','lead',[-1.75,.7],{go:1}]]],
  ['say','pellow',['That was my only form.','That was my only FORM!'],[['cam','face','pellow','me'],['face','pellow','shock'],['do','pellow','take',1300,{beat:350}]]],
  ['say','pellow',['Right. There is another way. It is older, and it is worse. Evidence! Come here, Evidence!'],[['tone','pellow','cross'],['in','proof',[5,.6],[1.75,.4],{run:1}],['cam','two','pellow','proof'],['do','proof','leapjoy',1000]]],
  ['fight',{who:'pellow',types:['Normie','Water'],count:1,d:-2},
    [['say','pellow',['Under control. Well trained. Did not set fire to me.','I shall have to write it out by hand. "This one is all right." Signed, me. Do NOT let it eat that.'],[['tone','pellow','calm'],['do','pellow','offer',1700]]],['give',{ring:4,coins:60}]],
    [['say','pellow',['Did we win? We have never won before. Evidence, we WON!','I feel bad now. Take the licence. Take it. You have made his year.'],[['cam','two','pellow','proof'],['do','proof','leapjoy',1100]]],['give',{ring:4,tonic:1}]]],
  ['flag','ev_lic',1],
  ['say','pellow',['Keep it on you. If it does anything against the law, come and find me, and I will be as surprised as anybody.'],[['cam','two','pellow','me'],['do','pellow','bow',1200]]],
  ['wait',0,[['out','pellow',[6,-1],{go:1}],['out','proof',[6,.4],{}]]],
  ['say','',['You have a licence. It is written on the back of a shopping list. The list says "string, liver, courage".'],[['thing','paper']]]]},

{id:'c60.hen',on:'mark',at:'ra_c60.hen',npc:{who:'penny',spot:'home',hint:'Dorcas Penny has lost a hen. She says that you cannot miss it.'},if:{rib:[0,3]},gap:120,
 cast:{penny:[.8,.1],me:[-.7,.2],lead:[-1.5,-.5]},do:[
  ['say','penny',['You have got legs. Good. I had legs once. Gertrude is out.'],[['tone','penny','old'],['cam','two','penny','me']]],
  ['say','penny',['She is a hen. A brown sort of hen. She is a bit shy, and she is ever so good with children.','If she runs at you, lie down.'],[['cam','face','penny','me'],['act','penny','nod',900]]],
  ['wait',0,[['snd','thud'],['shake',.05],['wait',500],['snd','thud'],['shake',.08],['do','lead','listen',1500],['walk','lead',[1.75,-.55],{run:1,go:1}],['in','hen',[-6.5,-2.6],[-3,-1.7],{}],['cam','low','hen'],['snd','growl'],['do','hen','stomp',1000],['wait',600]]],
  ['say','',['It is a hen in the way that a cathedral is a shed.'],[['cam','two','hen','me',{f:44}],['do','me','take',1300]]],
  ['ask','penny',['There she is, the little love. Now. How do you want to do it?'],[
    ['Offer her your lunch',[['flag','ev_hen',1],['wait',0,[['cam','two','me','hen'],['do','me','offer',1800],['walk','hen',[-1.5,-.5],{}],['do','hen','sniff',900],['wait',500],['hit','hen','me','pounce','knock'],['shake',.14],['cam','high','me']]],['say','',['She takes the lunch. She takes the bag that it was in. She takes you, a short way, and then she puts you down again.']]]],
    ['Run at her, shouting',[['flag','ev_hen',2],['wait',0,[['walk','me',[-1.9,-1],{run:1}],['cam','low','me'],['do','me','cheer',800],['wait',300],['do','hen','take',1100],['cam','wide'],['walk','me',[-.7,1],{run:1}],['walk','hen',[-1.3,-.1],{run:1}],['walk','me',[2.3,1.3],{run:1,go:1}],['walk','hen',[1.5,1.2],{run:1}],['clash','hen','lead',3]]],['say','',['There is a moment when you are chasing the hen. It is a short moment. After that it is the other way round.']]]],
    ['Sit down, and wait',[['flag','ev_hen',3],['wait',0,[['cam','wide'],['do','me','crouch',2800],['wait',1200],['walk','hen',[-1.35,-.2],{}],['do','hen','look',1200],['cam','two','hen','me'],['wait',700],['heart','hen']]],['say','',['You sit. A long time goes by. Something very big and very warm sits down beside you, and then, a little, on you.']]]]]],
  ['fight',{who:'hen',types:['Normie','Wind'],count:1,d:-1},
    [['say','penny',['There! That has tired her out. She only wants a run about.'],[['do','hen','yawn',1300]]],['give',{coins:90,tonic:1}]],
    [['say','penny',['She likes you! She only does that to people that she likes. The postman, she does not touch at all. She just looks at him.'],[['do','hen','leapjoy',1000]]],['give',{tonic:2}]]],
  ['say','penny',['?ev_hen=3|You sat down. Nobody ever thinks of sitting down. My husband thought of it, and I married him.'],[['if','ev_hen=2',[['walk','me',[-.7,.2],{run:1}],['walk','hen',[-1.5,-1.5],{go:1}]],[]],['walk','lead',[-1.8,.75],{go:1}],['tone','penny','old'],['cam','two','penny','hen']]],
  ['say','penny',['Here. She laid this on Tuesday. It took two of us.'],[['thing','egg']]],
  ['give',{ring:3,gring:1}],
  ['say','penny',['She is not frightened of anything, Gertrude. Not dogs, not carts. Not weather.','Only, this week, she will not go near that well. She stands there, and she looks down it, and she does not make a sound. I do not care for a hen that does not make a sound.'],[['cam','face','penny','me'],['do','hen','look',2000]]],
  ['wait',0,[['walk','hen',[-1.1,-1.7],{}],['out','hen',[6.5,-1.8],{go:1}],['wait',1000],['out','penny',[6.8,-1],{go:1}],['wait',300]]],
  ['say','',['They go off home together. From the back, it is hard to tell who is being taken.'],[['cam','back','me','penny']]]]},

{id:'c60.gold',on:'mark',at:'ra_c60.gold',npc:{who:'odd',spot:'shop',hint:'Two people in each other\'s colours have something golden to sell you.'},if:{rib:[0,3]},gap:130,
 cast:{odd:[.3,-.15],even:[2,-.15],gilt:[1.15,-1],me:[-1.15,.3],lead:[-2.05,-.1]},do:[
  ['say','odd',['You there! Yes! No, not you. You! With the face!'],[['tone','odd','sly'],['do','odd','bigpoint',1200],['cam','two','odd','even']]],
  ['say','even',['Odd Tuesday.'],[['cam','face','even','odd'],['do','even','bow',900]]],
  ['say','odd',['And this is my sister. Even.','We were going to be rich, and then we met you. That is how good a mood we are in.'],[['cam','face','odd','me'],['act','odd','shrug',1100]]],
  ['say','even',['Behold. The Golden Beast of the Hidden Valley. There is only one. We have got two, but there is only one.'],[['cam','low','gilt','odd'],['snd','gong'],['do','gilt','lookup',1600]]],
  ['say','',['It is very golden. It is golden the way that a door is golden. It has a brush hair stuck to its nose, and it sneezes, and some of it comes off.'],[['cam','face','gilt','even'],['do','gilt','sneeze',900],['puff','gilt']]],
  ['ask','odd',['One hundred coins. For you, sixty. For you, because of the face, forty.'],[
    ['Pay forty coins',[['pay',40],['flag','ev_gold',1],['say','even',['A pleasure! No returns. No baths. Do NOT give it a bath.'],[['do','even','offer',1500]]],['say','',['The beast looks at you. It looks at them. It turns round, walks off behind the shop, and is not seen again.','That is forty coins.'],[['wait',500],['cam','back','me','odd'],['out','gilt',[3,-5],{go:1}],['do','me','facepalm',1400,{beat:400}]]]],'coins>39'],
    ['"That is paint"',[['flag','ev_gold',2],['say','odd',['Paint! PAINT, he says. She says. They say! That is an insult to the beast, and to the valley, and to my brush!'],[['tone','odd','cross'],['do','odd','stomp',1000]]]]],
    ['Wipe its nose with your sleeve',[['flag','ev_gold',3],['wait',0,[['walk','me',[-.5,-.95],{}],['walk','me',[.45,-1],{to:'gilt'}],['do','me','offer',1700],['wait',800],['puff','gilt'],['snd','up'],['hide','gilt'],['put','gilt2',1.15,-1,'even'],['cam','face','gilt2','even'],['do','gilt2','leapjoy',1000],['heart','gilt2']]],['say','',['Under the gold it is brown. It has a small white patch, like a moustache. It is the happiest animal that you have ever seen.'],[['cam','face','gilt2','even',{mv:'pull'}]]]]]]],
  ['say','even',['?ev_gold=1|Since we are all such friends. Double or nothing?','?ev_gold=2|My brother is an artist. You will fight an artist, will you?','?ev_gold=3|You have WASHED it. That was two pots! Do you know what two pots cost?'],[['tone','even','cross'],['walk','me',[-1.15,.3],{go:1,to:'even'}],['cam','face','even','me'],['do','even','bigpoint',1100]]],
  ['fight',{who:'even',types:['Normie','Wind'],count:2,d:-2},
    [['say','odd',['We had a run-up planned. We had a whole second half.'],[['do','odd','slump',1300]]],['say','even',['?ev_gold=1|Take your forty back, then. I cannot look at it.','Do not tell anybody. We have got a cart to paint by Thursday.']],['give',{coins:80}]],
    [['say','even',['Ha! And THAT was only the brown one!'],[['do','even','leapjoy',1000]]],['say','odd',['Even. Shh.']],['give',{tonic:1,ring:2}]]],
  ['say','odd',['One day somebody is going to find a real one, you know. A proper golden one. And nobody will believe them.','That will be our fault. I do think about that.'],[['tone','odd','calm'],['cam','face','odd','even']]],
  ['wait',0,[['out','odd',[6,.4],{run:1,go:1}],['out','even',[6.4,-.4],{run:1,go:1}],['out','gilt2',[6.4,.6],{run:1,go:1}],['cam','back','me','even'],['wait',1800]]]]},

{id:'c60.photo',on:'mark',at:'ra_c60.photo',npc:{who:'blink',spot:'rest',hint:'A man with a camera says that he takes everybody once, before they are anybody.'},if:{rib:[0,3]},gap:130,
 cast:{blink:[.85,.1],me:[-.75,0],lead:[-1.6,.7]},do:[
  ['say','blink',['Do not move. That is lovely. Oh. You have moved.'],[['cam','two','blink','me'],['do','blink','facepalm',1100]]],
  ['say','blink',['Perrin Blink. I take new trainers. One picture, on the first day, no charge. In ten years you will be famous, or you will be a warning, and either way I shall be able to sell it.'],[['prop','camera',1.2,.5,-1.3],['cam','face','blink','me'],['act','blink','shrug',1100]]],
  ['ask','blink',['Now. What sort of face do you want to have had?'],[
    ['A brave one',[['wait',0,[['cam','two','me','lead'],['do','me','brag',1500]]]]],
    ['A friendly one',[['wait',0,[['cam','two','me','lead'],['do','me','wave',1500]]]]],
    ['The one that you have got',[['wait',0,[['cam','two','me','lead'],['stance','me','hang'],['wait',900]]],['say','blink',['Honest. Nobody ever picks that. Well done. I am so sorry.']]]]]],
  ['say','blink',['Hold it. Hold it. One. Two.'],[['cam','ots','blink','me'],['do','blink','count',1500]]],
  ['wait',0,[['cam','low','me'],['snd','stab'],['shake',.05],['wait',300],['do','lead','take',1200],['puff','me']]],
  ['say','blink',['Three.','I always go on two. People do something to their mouths on three.'],[['cam','two','blink','me']]],
  ['say','',['He puts his arm in the back of the box, up to the shoulder. He takes out a picture, and he waves it about until it is dry.'],[['walk','blink',[1.75,.1],{to:[1.2,.5]}],['cam','side','blink'],['do','blink','lean',1500]]],
  ['say','blink',['There. You. Your monster. And who is this?'],[['walk','blink',[.85,.1],{}],['cam','face','blink','me'],['do','blink','peek',1300]]],
  ['say','',['It is you, with your eyes half shut. It is {lead}, looking straight into the lens.','A long way behind you, where the wall is, there is somebody tall in a black coat. He is waving.'],[['thing','photo'],['snd','whisper'],['wait',900]]],
  ['ask','blink',['There was nobody there. I would have asked him to move.'],[
    ['Look behind you',[['wait',0,[['turn','me',[-1.1,-5]],['cam','back','me',{own:1}],['do','me','lean',1700],['wait',1200]]],['say','',['There is a wall. It is quite a nice wall.'],[['cam','back','me',{own:1}]]]]],
    ['Look at {lead}',[['wait',0,[['cam','lead','lead','blink'],['do','lead','eyeroll',1500],['wait',1000]]],['say','',['{lead} is washing one foot. It has never washed that foot before.']]]]]],
  ['say','blink',['It is the plate. I get them from a man. It will be a smear.','Keep it. No, I do not want a copy. I should like you to have all of it.'],[['tone','blink','scared'],['cam','two','blink','me'],['do','blink','offer',1600]]],
  ['flag','ev_photo',1],['give',{tonic:1,coins:20}],
  ['say','',['You put the picture in your bag. For some reason you put it in face down.'],[['turn','me','blink'],['cam','face','me','blink'],['do','me','pocket',1700]]]]},

{id:'c60.well',on:'mark',at:'ra_c60.well',npc:{who:'nell',spot:'town',hint:'Nell Marsh is talking to the well. She says that it started it.'},if:{rib:[0,3],has:['c01.rhyme']},gap:140,
 cast:{nell:[1.0,.1],me:[-.75,.1],lead:[-1.75,.75]},do:[
  ['say','nell',['Shh. It is my turn.'],[['mood','calm'],['prop','well',.2,-.75],['tone','nell','child'],['cam','two','nell','me'],['do','nell','whisper',1300]]],
  ['say','nell',['HELLO, WELL!'],[['turn','nell',[.2,-.75]],['do','nell','lean',1300],['cam','high','nell']]],
  ['say','',['"Hello, Nell," says the well.'],[['snd','whisper'],['cam','low','nell'],['wait',500],['do','me','take',1300,{beat:500}]]],
  ['say','nell',['It is an echo. Mum says that all wells do it. Only the other ones say it back the same.'],[['cam','face','nell','me'],['act','nell','shrug',1000]]],
  ['say','',['{lead} is sitting very straight, with its back to the two of you. It clears its throat.'],[['turn','lead',[-4,2.6]],['cam','lead','lead',{own:1}],['mood','dread'],['stance','lead','ease']]],
  ['say','nell',['It wants to know who you are. It has asked me twice. I said, I do not know, I am eight, ask them yourself.'],[['turn','lead','nell'],['cam','face','nell','me']]],
  ['ask','',['You look over the edge. It is dark, and it goes on being dark for a long way. Something down there is waiting, and it is trying hard to be polite about it.'],[
    ['Tell it your name',[['flag','ev_well',1],['wait',0,[['do','me','lean',1500],['cam','high','me'],['wait',900],['snd','joint']]],['say','',['You tell it. There is a pause. Then it says your name back to you, very carefully, the way that you would carry a full cup.']]]],
    ['Tell it that you are the constable',[['flag','ev_well',2],['wait',0,[['do','me','bow',1200],['cam','high','me'],['wait',900],['snd','joint']]],['say','',['"No," says the well. It does not sound cross. It sounds as if it has met the constable.']]]],
    ['"Who is asking?"',[['flag','ev_well',3],['wait',0,[['cam','low','me','nell'],['do','me','lean',1500],['snd','drone'],['wait',1500]]],['say','',['Nothing. Nothing. Then, from a very long way down, in a very small voice: "Do not tell them that I talked."']]]]],[['turn','me',[.2,-.75]],['do','me','lean',2600],['cam','high','me','nell']]],
  ['say','nell',['See? It likes you. It was ever so rude to the vicar.'],[['mood','calm'],['cam','face','nell','me'],['do','nell','leapjoy',900]]],
  ['say','',['Somebody\'s mother is calling. Nell goes. She walks backwards for the first bit, so that she can wave to the well.'],[['do','nell','wave',1400],['turn','nell',[.2,-.75]],['cam','two','nell','me'],['wait',900],['out','nell',[6,.8],{go:1,back:1}]]],
  ['ask','',['There is a bucket on the rope. Do you want to pull it up?'],[
    ['Pull it up',[['wait',0,[['do','me','crouch',2300],['snd','creak'],['wait',1300],['prop','bucket',-.2,-.1]]],['say','',['There is no water in it. There are four rings in it, quite dry, and a very good stick.'],[['cam','high','me',{own:1}]]],['say','',['{lead} is looking at the sky. It is taking an interest in clouds.'],[['turn','lead',[-4,2.6]],['cam','lead','lead',{own:1}],['do','lead','lookup',2000]]],['give',{ring:4}]]],
    ['Leave it down there',[['say','',['You leave it. Halfway across the square you hear it come up by itself, and then, after a while, go down again.'],[['snd','creak'],['turn','me',[-3,3]],['cam','low','me',{own:1}]]],['give',{coins:50}],['say','',['There are fifty coins in your pocket. They are very cold. They were not there before.']]]]]]]},

{id:'c60.lamb',on:'road',if:{rib:[0,3],has:['c60.licence']},gap:90,pri:45,do:[
  ['say','lamb',['Stop. Do not go on. Turn round, go home, and take up the cello.'],[['tone','lamb','proud'],['cam','two','lamb','me'],['do','lamb','bigpoint',1200]]],
  ['say','lamb',['Sir Rodney Lamb. You will have heard of me. Undefeated. Forty years. Not once.'],[['cam','low','lamb'],['do','lamb','brag',1500]]],
  ['ask','lamb',['Go on. Ask me how it is done.'],[
    ['"How is it done?"',[['say','lamb',['I have never had a fight.','I came close, in the spring of my second year. I hid in a barrel. I have still got the barrel.'],[['cam','face','lamb','me'],['do','lamb','gulp',900,{beat:500}]]]]],
    ['"You have never had a fight"',[['say','lamb',['...Who told you? Was it the barrel?'],[['cam','face','lamb','me'],['do','lamb','take',1200,{beat:400}]]]]]]],
  ['say','lamb',['It is a wonderful record. I am in a book. People stand up when I come into a room. And every night I lie there, and I think, any day now somebody is going to ask.'],[['tone','lamb','sad'],['cam','face','lamb','me',{mv:'pull'}],['do','lamb','slump',1500]]],
  ['ask','lamb',['You are new. You are nobody. No offence. If I were to lose to you, who would ever know?'],[
    ['"I would know. Come on, then"',[['flag','ev_lamb',1],['rel','lamb',1],['say','lamb',['Yes. Yes, all right. Oh, my knees. Is it always like this? How do you people EAT?']]]],
    ['"I will not tell anybody"',[['flag','ev_lamb',2],['say','lamb',['You are very kind. I am going to be sick, and then I shall be with you.'],[['turn','lamb',1.6],['do','lamb','crouch',2000]]]]]]],
  ['fight',{who:'lamb',types:['Normie','Magic'],count:1,d:-3},
    [['say','lamb',['I lost.','I LOST! Look at me! I am still here! I have lost a button, and I am still HERE!'],[['tone','lamb','calm'],['do','lamb','leapjoy',1300,{beat:700}],['cam','low','lamb']]],['say','lamb',['Forty years. I could have been doing that for FORTY YEARS. Take my prize money. It is not a prize, I found it in the barrel.'],[['do','lamb','offer',1700]]],['give',{coins:150,ring:2}]],
    [['say','lamb',['I won? No. No, no, no. That makes it WORSE!','Again! Get up! I shall be back tomorrow, and I shall lose properly, and you are going to HELP me!'],[['do','lamb','stomp',1100],['cam','low','lamb']]],['give',{tonic:2,ring:2}]]],
  ['say','lamb',['A piece of advice, from an old man who has only just started. When it goes wrong, and it will, look at your monster first. Not at the crowd.','I looked at the crowd. There was not one. It was still the wrong way to look.'],[['tone','lamb','calm'],['cam','ots','lamb','me']]],
  ['wait',0,[['do','lamb','bow',1200],['out','lamb',[6,1],{run:1,go:1}],['cam','back','me','lamb'],['wait',900]]],
  ['say','',['He goes away down the road, a good deal faster than he came. He is telling a tree about it.'],[['cam','back','me','lamb']]]]}
]});
