/* Chapter sixty-three: three ribbons to five. People have started to copy you, and something has started to keep your things.
   Words: Rocky Malloy. Story: Dez Fontaine. Cast and props: js/early.js. Pays off: the photograph, Toll's joke, the constable. */
CHAPTER({id:'c63',events:[
{id:'c63.spoon',on:'mark',at:'ra_c63.spoon',npc:{who:'spoon',spot:'stadium',hint:'Somebody outside the stadium is signing your name. He has got better handwriting than you.'},if:{rib:[3,7]},gap:130,
 cast:{spoon:[.8,-.2],mutt:[1.75,.25,'me'],me:[-.95,.1],lead:[-1.8,.8]},do:[
  ['say','spoon',['One at a time! No pushing! Yes, it is me! "To Doris, keep your feet moving." There you are, Doris.'],[['tone','spoon','proud'],['cam','low','spoon'],['do','spoon','brag',1500]]],
  ['say','',['He has your hat. He has your jacket. He has a dog on a string, with two cardboard horns.'],[['cam','two','spoon','mutt'],['do','me','doubletake',1600]]],
  ['say','spoon',['Hello there! Would you like a signature? I am the famous... I am...'],[['cam','ots','spoon','me'],['do','spoon','offer',1200]]],
  ['say','spoon',['Oh no.'],[['cam','face','spoon','me',{mv:'push'}],['face','spoon','shock'],['do','spoon','take',1300,{beat:600}]]],
  ['ask','spoon',['I can explain. I cannot, actually. I was hoping that something would come to me.'],[
    ['"Who are you?"',[['say','spoon',['Wilmot Spoon. I sell gravel. I sold gravel. Have you ever been to a party, and said that you sell gravel?'],[['tone','spoon','sad'],['do','spoon','slump',1300]]]]],
    ['"That is a very good hat"',[['say','spoon',['Do you think so? I got the red wrong the first time. I had it made again. It is lined.'],[['do','spoon','dustoff',1200]]],['rel','spoon',1]]],
    ['Ask him for YOUR signature',[['say','spoon',['Of course! Who shall I make it out... to...','(He has written "To me, from me." He looks at it for some time.)'],[['do','spoon','gulp',1000,{beat:500}]]]]]]],
  ['say','spoon',['One day a woman stopped me in the street. She thought that I was you. She shook my hand, and she said, "You got my boy out of bed. He watches you, and he gets up."','And I did not say, "No, madam, I am gravel." I said, "Tell him well done." And I have been you ever since. It is three weeks. I have never been so happy in my life.'],[['cam','face','spoon','me',{mv:'pull'}],['tone','spoon','calm']]],
  ['ask','spoon',['I will stop. I will give the hat back. Only, there is a boy coming at four.'],[
    ['"You be me at four. I will watch"',[['flag','ev_spoon',1],['say','spoon',['You would... really? What do I say to him? What would you say?'],[['do','spoon','leapjoy',1000]]],['say','',['You tell him. He says it over to himself, twice, moving his lips. He is going to be a great deal better at it than you are.'],[['cam','two','spoon','me'],['do','me','whisper',1500]]]]],
    ['"The boy should meet Wilmot Spoon"',[['flag','ev_spoon',2],['say','spoon',['Nobody has ever gone anywhere to meet Wilmot Spoon.','...What would he be like, do you think?'],[['cam','face','spoon','me'],['do','spoon','scratch',1400]]]]],
    ['"Fight me for the hat"',[['flag','ev_spoon',3],['say','spoon',['As YOU? Against you? But then who do I shout for?'],[['do','spoon','windup',900]]]]]]],
  ['say','spoon',['Shall we give them a show? They have been standing there for an hour. Doris has brought a chair.'],[['cam','two','spoon','me']]],
  ['fight',{who:'spoon',types:['Normie','Earth'],count:3,d:-1},
    [['say','spoon',['You moved your feet! I was THERE! I saw it from the FRONT!'],[['do','spoon','leapjoy',1300]]],['give',{coins:300,ring:3}]],
    [['say','spoon',['I beat you. As you. So you won! You won, and I was THERE!'],[['do','spoon','laughfit',1500]]],['give',{tonic:2,coins:120}]]],
  ['rel','spoon',1],
  ['say','spoon',['?ev_spoon=1|Four o\'clock. I shall not let you down. I shall not let me down.','?ev_spoon=2|I am going to have a card printed. "Wilmot Spoon." Just that. No gravel.','?ev_spoon=3|I shall keep the hat for best. I will tell people that I was given it by somebody. They will ask me who. And I shall SMILE.'],[['cam','ots','spoon','me'],['do','spoon','bow',1200]]],
  ['say','',['The dog with the horns has gone up to {lead}. It sniffs. Then it lies down flat, and it does not get up again until {lead} has looked away.'],[['walk','lead',[-1.1,1.2],{go:1}],['walk','mutt',[.3,1.2],{to:'lead'}],['cam','wide'],['do','mutt','crouch',4000],['do','lead','look',1700],['snd','heart']]]]},

{id:'c63.strike',on:'mark',at:'ra_c63.strike',npc:{who:'stile',spot:'town',hint:'All of the monsters in town have sat down in the road. They have got signs.'},if:{rib:[3,7]},gap:140,
 cast:{stile:[-1.8,.35],dumpling:[.4,.1],picket1:[1.5,-.35],picket2:[2.4,.1],me:[-.95,-.5],lead:[-2.4,1.3]},do:[
  ['say','stile',['There you are! You speak a bit of monster. They have been at it since breakfast. The milk has not come. The MILK CART has not come. It is sitting over there.'],[['prop','sign',.75,-.5,-.1],['prop','sign',1.95,-.85,.15],['prop','hay',2.6,-.85,.2],['cam','wide'],['do','stile','facepalm',1200]]],
  ['wait',0,[['cam','low','dumpling'],['do','dumpling','stomp',900],['snd','growl'],['do','picket1','nod',900],['do','picket2','cheer',900],['wait',500]]],
  ['say','',['The leader is a small round one, with a sign that is taller than it is. The sign says "MRMF". It has been written with feeling.'],[['cam','face','dumpling','me']]],
  ['say','stile',['That is Dumpling. It belongs to the baker. It is very well read. I think that it is about the biscuits.'],[['cam','face','stile','me']]],
  ['ask','',['Dumpling holds up one foot. It is ready to talk.'],[
    ['Offer more biscuits',[['flag','ev_strike',1],['say','',['Dumpling goes back to the others. There is a good deal of muttering. It returns. It holds up the foot again, a very little higher.'],[['cam','wide'],['do','dumpling','whisper',1400],['wait',900],['do','picket1','no',900]]],['say','stile',['It wants the ones with jam. Oh, it is GOOD at this.'],[['cam','face','stile','dumpling']]]]],
    ['Sit down next to them',[['flag','ev_strike',2],['wait',0,[['walk','me',[-.55,.05],{to:'dumpling'}],['do','me','crouch',2500],['cam','wide'],['wait',1200],['do','dumpling','take',1000],['heart','dumpling']]],['say','',['Dumpling looks at you. It moves up, to make room. Somebody passes you a sign. Yours says "MRMF" as well.'],[['cam','wide']]]]],
    ['Send {lead} to talk to them',[['flag','ev_strike',3],['wait',0,[['walk','lead',[-.7,.75],{to:'dumpling'}],['cam','face','lead','dumpling'],['do','lead','lean',1400],['wait',900],['do','dumpling','shrinkback',1500],['do','picket1','shrinkback',1500],['do','picket2','shrinkback',1500]]],['say','',['{lead} says something. It is only the one word. All of them put down their signs at the same time.'],[['cam','low','lead','dumpling'],['snd','joint']]]]]]],
  ['say','stile',['How long has this been going on, is what I should like to know. Who told them that they COULD?'],[['walk','lead',[-2.4,1.3],{go:1}],['cam','face','stile','me']]],
  ['say','',['Dumpling draws it for you, in the dust, with one toe. It is quite a good drawing. There is a ring. There are seven of them, sitting in it, round something in the middle.'],[['mood','dread'],['cam','face','dumpling','me'],['do','dumpling','crouch',2500],['snd','whisper'],['wait',1500],['thing','ring7']]],
  ['say','',['Then it looks at {lead}, and it rubs it out.'],[['turn','dumpling','lead'],['cam','face','dumpling','lead'],['do','dumpling','shrinkback',1500]]],
  ['ask','',['The signs are up again. They would like to finish this properly.'],[
    ['"What did you see, Dumpling?"',[['say','',['It opens its mouth. It shuts it. It pats you on the shoe, twice, the way that you would pat somebody whose house was on fire, and who had not been told.'],[['cam','face','dumpling','me'],['do','dumpling','nod',900]]]]],
    ['"Jam biscuits. And Sundays off"',[['say','',['There is a roar. Somebody throws a hat. It is not clear whose hat it was.'],[['mood','calm'],['cam','wide'],['do','dumpling','leapjoy',1200],['do','picket1','leapjoy',1100],['do','picket2','cheer',1200],['shake',.08]]]]]]],
  ['fight',{n:'The Committee',look:'sg_stile',types:['Normie','Fire','Grass'],count:3,d:0},
    [['say','stile',['They have voted. They are going back. They say that you were a very fair wall.'],[['mood','calm'],['do','dumpling','bow',1200],['cam','two','stile','dumpling']]],['give',{coins:280,tonic:2}]],
    [['say','stile',['They have won. I do not know what they have won. They are carrying the milkman about.'],[['mood','calm'],['do','dumpling','brag',1300],['cam','two','stile','dumpling']]],['give',{tonic:2,coins:120}]]],
  ['wait',0,{if:'tg_open&ev_joke&!tg_dead',then:[['say','stile',['Toll came down to see. He is standing at the back. He has got a sign, too.','It says "A stick".'],[['put','toll',.6,-3,'me'],['prop','sign',-.35,-2.4,0],['cam','high','toll','me'],['do','stile','laughfit',1500]]]],else:[]}],
  ['give',{ring:3}]]},

{id:'c63.bell',on:'mark',at:'ra_c63.bell',npc:{who:'peal',spot:'rest',hint:'Agnes Peal rings the bell at noon. She would like to talk to somebody about who rings it at three.'},if:{rib:[3,7],has:['c01.rhyme']},gap:140,
 cast:{peal:[.85,0],me:[-.8,0],lead:[-1.6,.75]},do:[
  ['say','peal',['Keep your back to the wall. I do. You get into the way of it.'],[['tone','peal','old'],['prop','table',.02,-.15,.7],['prop','cup',.12,-.1,.62],['cam','two','peal','me'],['mood','calm']]],
  ['say','peal',['Agnes Peal. I ring the bell. Twelve at noon, one at one. My mother rang it before me. There is a rope, and there is a door, and there is one key. And here it is.'],[['cam','face','peal','me'],['do','peal','offer',1500]]],
  ['say','peal',['Every night this month, at three in the morning, somebody has rung it. Seven times. Then there is a gap. Then once more, ever so quiet, like somebody who was not sure that they were allowed.'],[['mood','dread'],['cam','face','peal','me',{mv:'push'}],['snd','drone']]],
  ['ask','peal',['I went up. Of course I went up. It is my bell.'],[
    ['"Who was it?"',[['say','peal',['Nobody. The rope was moving. It was warm, up at the top end, where you would hold it if you were nine feet tall.'],[['cam','face','peal','me'],['do','peal','shrinkback',1500]]]]],
    ['"I would not have gone up"',[['say','peal',['No. You have got sense. I have got a pension.'],[['do','peal','shrug',1100]]]]]]],
  ['say','peal',['I heard a bell go like that once before. I was thirty-four. It was the night that a girl died. She was somebody\'s little sister. It rang seven, and I was in my bed, and I had the key in my hand.','I never told anybody. There was nobody to tell. The people that you would tell, they were all out that night. All seven of them. I saw their lights go by.'],[['tone','peal','sad'],['cam','low','peal'],['do','peal','whisper',1900]]],
  ['say','',['{lead} is behind you. You can feel it leaning on your leg. It is humming, very low. It is seven notes, and a gap, and then one.'],[['walk','lead',[-1.5,.5],{to:'peal'}],['cam','lead','lead','peal'],['snd','whisper'],['do','lead','tremble',1500]]],
  ['ask','peal',['Do you hear that? Tell me that you hear that.'],[
    ['"Yes"',[['flag','ev_bell',1],['say','peal',['Oh, thank God.','I do not want to know what it is. I only wanted there to be two of us.'],[['cam','two','peal','me'],['do','peal','slump',1500]]],['rel','peal',1]]],
    ['"Hear what?"',[['flag','ev_bell',2],['say','peal',['No. Well. I am sixty-four.','(She looks at you for a long time. You look at the table.)'],[['cam','face','peal','me',{mv:'pull'}],['do','peal','nod',1100]]]]],
    ['Tread on {lead}, gently',[['flag','ev_bell',3],['wait',0,[['do','lead','flinch',700],['snd','thud'],['wait',700]]],['say','',['It stops. After a moment, a paw comes down on your own foot, and stays there. It is not hard. It is only making a point.'],[['cam','lead','lead','peal']]]]]]],
  ['say','peal',['Take this. It was tied to the rope this morning. I do not wear ribbon.'],[['mood','calm'],['walk','lead',[-1.7,.7],{go:1,to:'peal'}],['cam','ots','peal','me'],['do','peal','offer',1600]]],
  ['say','',['It is a short length of black ribbon. It has been cut at one end, with something very sharp, and it has been kept for a long time by somebody who folded it.'],[['thing','blackribbon'],['wait',900]]],
  ['give',{revive:1,gring:2,coins:150}],
  ['say','peal',['You are a good listener. You did not once look at the door. I looked at it eleven times.'],[['cam','two','peal','me'],['act','peal','nod',900]]]]},

{id:'c63.photo',on:'mark',at:'ra_c63.photo',npc:{who:'blink',spot:'shop',hint:'Perrin Blink has given up flowers. He has one picture left, and he wants you to have it.'},if:{rib:[4,7],has:['c61.photo']},gap:140,
 cast:{blink:[.85,.15],me:[-.8,.1],lead:[-1.65,.8]},do:[
  ['say','blink',['He was in the flowers.'],[['tone','blink','sad'],['prop','camera',1.75,-.55,-.9],['cam','face','blink','me']]],
  ['say','blink',['A daisy. This close. And in the drop of water, on the daisy, there he was. Upside down. So small.','I was not even frightened. I said, "Oh, hello."'],[['cam','two','blink','me'],['do','blink','shrug',1100]]],
  ['say','blink',['And I thought, nobody has ever taken HIS picture. Not properly. He is always at the back. So I went back to that road, and I stood there, and I said, "Would you like to come to the front?"'],[['cam','ots','blink','me'],['tone','blink','calm']]],
  ['ask','blink',['He came.'],[
    ['Look at the picture',[['wait',0,[['do','blink','offer',1500],['wait',700]]]]],
    ['"Were you not afraid?"',[['say','blink',['I was. So was he. He had to keep putting his own hand down. It wanted to wave.'],[['do','blink','wave',1200],['cam','face','blink','me']]]]]]],
  ['say','',['It is a man of about thirty-six. He has taken off his hat. His hair is flat on one side, as if he had been in bed. He has a tired, kind, ordinary face. He is trying very hard to stand up by himself.','On the back it says, in pencil, "Please tell my mother that I ate."'],[['mood','sad'],['thing','photo3'],['snd','heart'],['wait',1200]]],
  ['say','blink',['I asked what I should call it. For the label. He thought about it. He said, "I used to be good at this."'],[['cam','face','blink','me',{mv:'push'}],['do','blink','sigh',900]]],
  ['ask','blink',['I cannot sell it. I do not want to. You keep running into him. You have it.'],[
    ['"I will find his mother"',[['flag','ev_mother',1],['say','blink',['Would you? I should like to think of it on a shelf. With a clock.'],[['do','blink','nod',900]]]]],
    ['"I will give it back to him"',[['flag','ev_mother',2],['say','blink',['Yes. Yes, that is better. Everybody ought to have one good one.'],[['do','blink','nod',900]]]]]]],
  ['say','',['{lead} would like to see it as well. It puts a paw on your arm. You do not know why you hold it a little higher.'],[['mood','dread'],['cam','lead','lead','blink',{mv:'push'}],['do','lead','lookup',1800],['wait',900]]],
  ['flag','ev_photo',3],['give',{coins:200,tonic:2,revive:1}],
  ['say','blink',['One more? No smears. I have looked. There is nobody behind you today.','I looked in front of you, too.'],[['mood','calm'],['cam','two','blink','me'],['do','blink','count',1500]]],
  ['wait',0,[['cam','low','me'],['do','me','wave',1200],['wait',500],['snd','stab'],['puff','me']]]]},

{id:'c63.museum',on:'mark',at:'ra_c63.museum',npc:{who:'otto',spot:'shop',hint:'Otto has opened a museum. It is about you. He did not ask.'},if:{rib:[4,7],has:['c50.coin']},gap:140,
 cast:{otto:[1.05,.25],me:[-1.15,.15],lead:[-2,.75]},do:[
  ['say','otto',['Do come in. One is outdoors, I know. The building fell through. Try to imagine a ceiling.'],[['prop','case',-.35,-.95,0],['prop','case',.55,-1.1,1],['prop','case',1.45,-.95,2],['cam','wide'],['do','otto','bow',1200]]],
  ['say','otto',['The Museum of You. I bought most of it from a man with a barrow. I have never been so moved by rubbish.','Case one. A sock. Yours. Worn on the day of the first ribbon. Do you see? One feels that one is THERE.'],[['cam','two','otto','me'],['do','otto','brag',1400]]],
  ['ask','otto',['Case two. Half a sandwich. We had an expert in. He wept.'],[
    ['"That is not my sandwich"',[['say','otto',['It is attributed to you. That is the word that one uses when one has already paid.'],[['cam','face','otto','me'],['do','otto','eyeroll',1100]]]]],
    ['"Where did you GET this?"',[['say','otto',['From the barrow. He gets it from a woman, and she gets it out of a hedge. Somebody leaves it there, every week. In a neat little pile. Folded.'],[['cam','face','otto','me'],['do','otto','shrug',1100]]]]],
    ['Eat the sandwich',[['flag','ev_ate',1],['say','otto',['You have... that was INSURED!'],[['strike'],['prop','case',-.35,-.95,0],['prop','case',.55,-1.1,3],['prop','case',1.45,-.95,2],['do','otto','take',1200,{beat:400}],['cam','low','otto']]],['say','otto',['No. No, it is perfect. Do not move. It is a PERFORMANCE.']]]]]],
  ['say','otto',['And case three, which is my favourite. It is your first tooth. It is your first shoe. And a drawing that you did, of a dog, at the age of three. Quite a bad dog.'],[['cam','two','otto','me'],['do','otto','bigpoint',1200]]],
  ['say','',['You remember the dog. It was not a dog. You had drawn what was under your bed.','You had put it in a drawer, in your room, at home. Nobody has ever seen it but you.'],[['mood','dread'],['cam','face','me','otto',{mv:'push'}],['snd','whisper'],['do','me','gulp',1000,{beat:400}]]],
  ['say','otto',['And the shoe goes back twenty years. One did think that was odd. You were nobody, twenty years ago. Who would have been COLLECTING?'],[['cam','face','otto','me'],['do','otto','scratch',1300]]],
  ['wait',0,[['cam','lead','lead','otto'],['do','lead','look',1500],['wait',900],['cam','wide'],['walk','lead',[.1,-.25],{to:[.55,-1.1]}],['do','lead','sniff',900],['wait',600]]],
  ['say','',['{lead} has gone up to the glass. It is counting, under its breath. It gets to the end, and it nods, like somebody checking a cupboard.'],[['cam','wide'],['do','lead','nod',1000]]],
  ['ask','otto',['You have gone a very interesting colour. Is it the ceiling?'],[
    ['"I want the drawing back"',[['flag','ev_museum',1],['say','otto',['My dear, it is yours. I only paid for it. Take it.'],[['do','otto','offer',1600],['cam','two','otto','me']]],['say','otto',['There is something on the back. It is not your writing. It says, "This is a good likeness."'],[['thing','paper'],['snd','joint']]]]],
    ['"Lock it. All of it. Tonight"',[['flag','ev_museum',2],['say','otto',['I have. Every night. And every morning it has been dusted.'],[['do','otto','whisper',1500],['cam','face','otto','me']]]]]],[['walk','lead',[-2,.75],{go:1}],['cam','face','otto','me']]],
  ['say','otto',['Let us have a bout. For the visitors. There are no visitors. For US, then.'],[['mood','calm'],['walk','lead',[-2,.75],{go:1}],['cam','face','otto','me']]],
  ['fight',{who:'otto',tm:1,types:['Magic','Metal'],count:3,d:0},
    [['say','otto',['Superb. I shall put my defeat in case four. With a small lamp.'],[['do','otto','bow',1200]]],['give',{coins:340}],['sword','rapier']],
    [['say','otto',['I have won. Good heavens. Will there be a museum of ME? I must begin to drop things.'],[['do','otto','leapjoy',1000]]],['give',{tonic:3,coins:150}]]],
  ['say','otto',['The gift shop is this bucket.'],[['prop','bucket',.55,.45],['cam','wide'],['do','otto','bigpoint',900]]]]}
]});
