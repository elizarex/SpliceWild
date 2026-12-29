/* Chapter thirty-two. The tall one, the breakable one, the good boy, and the stove. */
CHAPTER({id:'c32',events:[
{id:'c32.canopy',on:'mark',at:'bi_canopy',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a voice, from a very long way up. It says "Hold on!" Then there is a good deal of crackling, and a woman comes down through the leaves on the end of a vine, in a cardigan. She is about forty.']],
  ['say','A woman in a cardigan',['I am not lost. I am a librarian. It is my day off.','I fell out of a tree when I was eight. It was only an apple tree. It was about as high as a bus. I was in plaster until Easter, and I was not allowed to climb anything ever again. So I did it at night, when I was asleep.']],
  ['film','canopy','day',[
    {c:'high',d:8,at:[['me',.2,.4,PI],['lead',.9,.6,PI]],say:'"I kept on making it taller. I thought, if it is tall ENOUGH, then there will be time for something to catch me on the way down. And something always did."'},
    {p:[.4,.3,1.4],p2:[.2,.4,.9],q:[0,2.6,-1.6],f:54,r:8,d:7,at:[],snd:'creak',say:'You look up. The branches are nearly touching, all the way to the top. From underneath, it looks like a great many hands.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} is looking up as well. It is measuring something. It is measuring you, you think, and then the drop.'}]],
  ['say','A woman in a cardigan',['There was a housing estate here, when I was a child. Nobody will talk to me about it. I looked it up. There is a book, and the page is just a drawing of a leaf.']],
  ['ask','A woman in a cardigan',['I have never let go on purpose. I always slip. Do you suppose it would still work?'],[
    ['"I will stand underneath"',[['say','',['You stand underneath, with your arms out. {lead} stands underneath you, with its arms out.','She lets go. She does not reach you. She comes down as far as the big leaves, and they fold up round her, slowly, like somebody closing a book. She is laughing so hard that she has to be put down.']]]],
    ['"You could just climb down"',[['say','A woman in a cardigan',['(She looks at the trunk. She looks at her hands.)','I have not climbed DOWN a tree since I was eight. Do you know, I have never thought about that part.']],['say','',['It takes her half an hour. When her shoes touch the ground, the whole wood sighs, and every leaf in it comes down about an inch.']]]]]],
  ['give',{coins:140,tonic:2}]]},

{id:'c32.glass',on:'mark',at:'bi_glass',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a small old lady coming across the glass, on the very tips of her toes, with her elbows in. She stops when she sees you. She puts both of her hands behind her back, at once, like a child.']],
  ['say','A small old lady',['I have not touched anything. I was only looking.','Oh. You are not anybody. I am sorry, dear. It is a habit. I was a maid, when I was thirteen, in a very big house. There was a chandelier. I broke one drop off it, with a duster. ONE. It was about as big as a tear.']],
  ['film','glass','day',[
    {c:'wide',d:7,at:[['me',.4,.5,PI],['lead',1,.7,PI]],pr:[['chair',-1,-.8,.8]],say:'"I never said. I put it in my pocket. They let another girl go for it. And after that, every night, I was in a room, and everything in the room was made of glass, and it was as big as a county."'},
    {p:[.3,.5,1.3],p2:[.1,.4,.8],q:[-.2,.4,-1.5],f:42,r:-5,d:7,at:[],snd:'chime',say:'Something falls over, a long way off. It takes a very long time to finish.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} has stopped with one foot in the air. It does not know where to put it.'}]],
  ['ask','A small old lady',['I have it still. I have had it in every coat, for sixty-four years. I do not know who I would give it to. They are all dead.'],[
    ['Hold out your hand',[['say','',['She puts it in your hand. It weighs nothing at all. When you hold it up, it puts a small rainbow on the front of her coat.','"It is only glass," she says. She sounds quite surprised. "Isn\'t it? It is only a bit of glass."','She walks back the way that she came. She walks flat on her feet. You can hear it for miles.']]]],
    ['Break something, loudly',[['say','',['You look about. You pick up a goblet that nobody is using, and you let go of it.','She screams. Then she waits. Nobody comes. Nobody ever comes. She looks at you, and then, very slowly, she picks up another one.','You are there for most of the afternoon. It is the best time that either of you has had for ages.']]]]]],
  ['say','A small old lady',['Her name was Peg. The other girl. I should like somebody to know that.']],
  ['give',{coins:160,catalyst:1}]]},

{id:'c32.bone',on:'mark',at:'bi_bone',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a professor here, with a little brush, and a very large map. She is brushing the end of a bone. The rest of the bone goes over the hill.']],
  ['say','A professor with a little brush',['I have been working on it for nine years. I can tell you what it is not. It is not a lizard. It is not a whale. There is no animal that has four hundred ribs, and nothing else.','They are not even in the right order. It is as if whoever did it was not interested in the animal at all. They only cared about the BONES. The bigger, the better.']],
  ['film','bone','dusk',[
    {c:'high',d:8,at:[['me',.3,.4,PI],['lead',1,.6,PI]],say:'You look at the map. There are bones from one side of it to the other. Here and there, somebody has dug a small hole, and put one bone in it, and covered it up, very badly.'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],wear:{lead:'shock'},say:'{lead} is standing with its nose in the air. Its whole back end is moving. It has understood something, and it does not know how to tell you.'},
    {p:[.4,.4,1.3],p2:[.2,.3,.7],q:[-.1,.1,-1.4],f:42,d:8,at:[],pr:[['grave',-.2,-1.2,.1]],snd:'heart',say:'There is one stone, at the edge of the map. Somebody has made it themselves, out of a paving slab. It says: BOBBIN. GOOD BOY. WAITED.'}]],
  ['say','',['You read it out. The wind stops, all at once, right across the plain. It has pricked up its ears.','They dream, you know. You have seen them do it, by the fire, with their feet running.']],
  ['ask','',['The professor has put down her brush. She is looking at the four hundred ribs. "Oh," she says. "Oh, he must have been so HAPPY."'],[
    ['Say it out loud: "Good boy"',[['say','',['You say it. You feel a bit silly.','Then something thumps on the ground, a very long way off, like a door in an empty house. It thumps again. It goes on for a long time, and a little sand comes down off the top of every bone.','The professor writes it in her book. Under "Species", she puts: "Very good".']]]],
    ['Throw something, as far as you can',[['say','',['You throw a stick. It goes up, and over, and you do not hear it come down.','A track goes across the sand, very fast, with nobody at the front of it. Then there is nothing, for a while. Then the stick is by your foot. It is wet.','"Waited for what?" says the professor, and then she does not say anything else.']]]]]],
  ['give',{coins:160,ring:5}]]},

{id:'c32.ember',on:'mark',at:'bi_ember',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a man coming down the hill, away from the smoke. He stops. He pats his pockets. He turns round, and goes all the way back up. After a while he comes down again.']],
  ['say','A man patting his pockets',['It was off. I looked. I put my hand on it. It was definitely off.','Did I put my hand on it? I am sorry. I am holding you up. You go on. I will just run back up, and be certain.']],
  ['film','ember','fire',[
    {c:'wide',d:7,at:[['me',.4,.5,PI],['lead',1,.7,PI]],pr:[['fire',-.6,-.8]],say:'"I have always been like it. I used to lie in bed and I could SEE it. First the tea towel, and then the curtain, and then the stairs. I did it every single night, in order, in colour."'},
    {p:[-.2,.5,1],p2:[-.4,.4,.3],q:[-.6,.35,-.9],f:38,d:8,at:[],pr:[['fire',-.6,-.8]],snd:'blast',say:'There are chimneys all the way up the hill. Not one of them has got a house. It is as though somebody had only ever thought about that part.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],pr:[['fire',.9,-.4]],say:'{lead} has gone to look at the fire. It looks behind it. It looks for the knob.'}]],
  ['ask','A man patting his pockets',['The funny thing is, it never did. Forty years in that kitchen. Never so much as a scorch. My wife used to say, "Arthur, I have checked it." And I would say, "But have you CHECKED it?"'],[
    ['"I will go up and check it for you"',[['say','',['You go up. It takes an hour. At the top there is a stove, by itself, on the bare rock, going like a furnace. You turn the knob. It clicks.','You come back down. "It is off," you say.','He looks at your face, to see if you had only bent down. Then he takes a breath that goes right down to his boots. Behind you, very slowly, one of the chimneys stops.']]]],
    ['"Who checks it for you now?"',[['say','A man patting his pockets',['(He stops patting.)','Nobody. Not since the spring.','She never minded, you know. She would get up, in the cold, in the pitch dark, and she would go all the way down. She knew it was off. She only went so that I could go to sleep.']],['say','',['You walk with him as far as the road. He looks back twice. The second time, he waves.']]]]]],
  ['give',{coins:180,mutagen:1}]]}
]});
