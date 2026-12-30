/* Chapter sixty-one: one ribbon. Being a little bit famous, which is worse than not at all.
   Words: Rocky Malloy. Story: Dez Fontaine. Cast and props: js/early.js. Threads: the golden beast comes back, the man in the photograph is nearer. */
CHAPTER({id:'c61',events:[
{id:'c61.butter',on:'mark',at:'ra_c61.butter',npc:{who:'rind',spot:'shop',hint:'Madame Rind has made a statue of you. It is a warm day.'},if:{rib:[1,5]},gap:130,
 cast:{rind:[.95,.3],me:[-1.15,.05],lead:[-2,.75]},do:[
  ['say','rind',['Do not look! It is a surprise! All right, look! LOOK!'],[['prop','butter',.1,-.7,0,0],['tone','rind','proud'],['cam','two','rind','me'],['do','rind','bigpoint',1200]]],
  ['say','',['It is you. It is you, in butter. It is life size, and it has one hand up, and somebody has taken a good deal of trouble over the hat.'],[['cam','wide'],['snd','gong'],['do','me','take',1300]]],
  ['say','rind',['Every champion of this town gets a statue. The last one was marble. He turned out to be a rotter, and we could not get rid of it. So now we do them in butter.','If you go bad, so do you.'],[['cam','face','rind','me'],['do','rind','shrug',1200]]],
  ['wait',0,[['cam','lead','lead','rind'],['do','lead','sniff',1000],['walk','lead',[-.45,.2],{to:[.1,-.7]}],['cam','two','rind','lead'],['do','lead','lookup',1200],['wait',900]]],
  ['ask','rind',['What do you think? You may speak freely. I have only been up for two nights.'],[
    ['"The nose is wrong"',[['flag','ev_butter',1],['say','rind',['The nose is what I had LEFT.'],[['tone','rind','cross'],['do','rind','stomp',1000]]]]],
    ['"It is better looking than me"',[['flag','ev_butter',2],['say','rind',['It is. I did think that. I did not like to put it on the card.'],[['do','rind','offer',1300]]],['rel','rind',1]]],
    ['"Why is it leaning?"',[['flag','ev_butter',3],['say','rind',['It is not leaning.','Oh, no. Oh no, no, no. The SUN has come round.'],[['face','rind','shock'],['do','rind','take',1200,{beat:300}]]]]]]],
  ['wait',0,[['strike'],['prop','butter',.1,-.7,0,1],['snd','thud'],['cam','low','rind'],['face','rind','shock'],['wait',900],['hit','lead','rind','flap','dodge'],['cam','wide'],['do','lead','joy',1200]]],
  ['say','',['It goes at the knees. The arm comes down slowly, as if it had thought better of it. {lead} has started on one foot.'],[['cam','wide']]],
  ['say','rind',['SHADE! Get it into the shade! And keep those off it. Oh, they have smelled it. They come up from the drains.'],[['do','rind','windup',900],['cam','wide'],['shake',.05]]],
  ['fight',{n:'The things from the drains',look:'sg_rind',types:['Dark','Water'],count:2,d:-1},
    [['say','rind',['You saved the head! I can work from a head.'],[['do','rind','leapjoy',1100]]],['give',{coins:140}]],
    [['say','rind',['They have had the lot. They have had the PLINTH.','I shall say that it was about how everything passes. People will like that. It will be in the Gazette.'],[['do','rind','slump',1400]]],['give',{coins:60,tonic:1}]]],
  ['say','rind',['Win another ribbon, and I shall do you in cheese. A hard one. You will see your grandchildren in cheese.'],[['cam','ots','rind','me']]],
  ['give',{tonic:1,ring:2}],
  ['say','',['{lead} is shining. It is shining all over. It slides a little when it stops.'],[['cam','lead','lead'],['do','lead','skidstop',900]]]]},

{id:'c61.bridge',on:'road',if:{rib:[1,4]},gap:110,pri:46,do:[
  ['say','stile',['You cannot come through. It is not me. It is him.'],[['prop','tollbar',.4,-.9],['put','stile',1.6,.4,'me'],['tone','stile','sad'],['cam','two','stile','me'],['act','stile','shrug',1100]]],
  ['wait',0,[['snd','thud'],['shake',.07],['in','toll',[5.5,-2.6],[.4,-2],{}],['cam','low','toll'],['snd','growl'],['do','toll','stomp',1000],['wait',400]]],
  ['say','stile',['This is Toll. I built the gate, and one morning he was sitting on the other side of it. He will not take money. I have tried him with money. He ate it, and he was sad.','He wants a joke. If he laughs, you go through. In four months nobody has gone through.'],[['cam','face','stile','me']]],
  ['say','stile',['He has heard mine. I have only got the one. It is about a cheese.'],[['do','stile','slump',1200]]],
  ['ask','',['Toll puts his chin on the gate. He looks at you. He has very hopeful eyes, for a hill.'],[
    ['"What is brown and sticky?"',[['flag','ev_joke',1],['say','',['Toll thinks about it. You can see it going round.'],[['cam','face','toll','me'],['do','toll','look',1500],['wait',900]]],['say','',['"A stick," you say.','Nobody moves. A bird stops.'],[['cam','two','toll','me'],['wait',900],['do','me','gulp',900]]]]],
    ['Fall over the gate',[['flag','ev_joke',2],['wait',0,[['cam','wide'],['walk','me',[.2,-.5],{run:1}],['do','me','faint',1500],['snd','clang'],['shake',.1],['wait',1300]]],['say','',['You did not mean to. That is what is so good about it.'],[['cam','high','me']]]]],
    ['Tell him the one about the cheese',[['flag','ev_joke',3],['say','stile',['No. NO. Not the...'],[['face','stile','shock'],['do','stile','facepalm',1200]]],['say','',['You get as far as "a cheese walks into a". Toll has put his hands over his ears.'],[['cam','face','toll','me'],['do','toll','tremble',1300]]]]]],[['cam','face','toll','me']]],
  ['wait',0,[['cam','low','toll'],['snd','thud'],['do','toll','laughfit',1900,{beat:900}],['shake',.12],['wait',1900],['do','stile','take',1200]]],
  ['say','',['It begins in his feet. The gate starts to rattle. He beats on the ground with one fist, and he HOWLS.'],[['cam','two','toll','stile'],['do','toll','stomp',1300],['shake',.16],['do','lead','shrinkback',1600]]],
  ['say','stile',['He is LAUGHING! Four months! Oh, look at his little face!'],[['cam','low','toll','me']]],
  ['say','stile',['Oh dear. He has got the wind up. He wants to play. I should put something in front of you, if I were you.'],[['cam','face','stile','me'],['do','stile','leapjoy',1000]]],
  ['fight',{who:'toll',types:['Earth','Grass'],count:1,d:0,tier:1},
    [['say','stile',['He is nodding off. He has worn himself out. That is the first time that I have seen him smile with his mouth shut.'],[['cam','face','toll','me'],['do','toll','yawn',1600]]],['give',{coins:180,tonic:1}]],
    [['say','stile',['He did not mean it. He has put you back on your feet. The wrong way round, but on your feet. He is TRYING.'],[['turn','me',[-4,-3]],['cam','two','toll','me'],['do','toll','nod',1200]]],['give',{tonic:2,coins:80}]]],
  ['wait',0,[['strike'],['prop','tollbar',.4,-.9,1],['snd','creak'],['cam','wide'],['wait',900]]],
  ['say','stile',['The gate is up. It is up for good, I think. I only built it to have somebody to say good morning to.','Now he says it. It takes him until about eleven.'],[['tone','stile','calm'],['cam','two','stile','toll'],['heart','toll']]]]},

{id:'c61.gold',on:'mark',at:'ra_c61.gold',npc:{who:'even',spot:'shop',hint:'Even Tuesday is sitting on a kerb. She has got gold on her hands, and it is not paint.'},if:{rib:[1,5],has:['ev_gold']},gap:140,
 cast:{even:[.6,-.1],odd:[2.2,-.1],me:[-1.05,.3],lead:[-2,.75]},do:[
  ['say','even',['Go on. Say it. You are allowed.'],[['tone','even','sad'],['cam','face','even','me'],['do','even','slump',1300]]],
  ['say','even',['It was only paint. I mixed it myself. Then on Tuesday I went to wash the brush, and it would not come off. And I looked at the beast, and it will not come off the BEAST.'],[['cam','two','even','me']]],
  ['wait',0,[['in','gilt',[5,-2.6],[1.4,-1],{run:1}],['cam','low','gilt','odd'],['snd','chime'],['do','gilt','lookup',1500],['puff','gilt']]],
  ['say','odd',['It has gone all the way through! I cut its toenails! They are nine carat! I have sold a TOENAIL!'],[['cam','face','odd','even'],['do','odd','leapjoy',1000],['tone','odd','scared']]],
  ['say','even',['You prayed for it, Odd. You did it as a joke. You knelt down in the road and you said, "Please let it be real."','And somebody said, "All right."'],[['cam','face','even','odd',{mv:'push'}],['mood','dread'],['snd','whisper']]],
  ['say','odd',['I thought that it was YOU.'],[['cam','face','odd','even'],['do','odd','gulp',900,{beat:500}]]],
  ['say','',['{lead} has stopped scratching. It is looking at the two of them in a pleased sort of way, like somebody who has left a present and is waiting for it to be opened.'],[['cam','lead','lead','odd'],['do','lead','nod',1000]]],
  ['ask','even',['It is heavy. It cannot run any more. It used to run. What do we do?'],[
    ['"Ask for it to be put back"',[['mood','calm'],['flag','ev_goldend',1],['say','even',['Who do I ask?','...Please. Whoever you are. It was very kind. Could we have the brown one?'],[['cam','low','even'],['do','even','plead',1700]]],['wait',0,[['snd','heart'],['wait',900],['do','gilt','sneeze',900],['wait',500],['puff','gilt'],['snd','clang'],['hide','gilt'],['put','gilt2',1.4,-1,'even'],['cam','low','gilt2','odd'],['do','gilt2','leapjoy',1100],['snd','chime']]],['say','',['It sneezes. All of the gold comes off at once, like a dropped tray. What is under it is brown, with a moustache, and it goes round and round the square until it falls over.'],[['cam','wide'],['walk','gilt2',[1.4,1.1],{run:1}],['walk','gilt2',[-.6,1.5],{run:1}],['walk','gilt2',[1.4,1.1],{run:1}],['walk','gilt2',[1.4,-1],{run:1}],['do','gilt2','skidstop',900]]]]],
    ['"Sell it. You are rich"',[['flag','ev_goldend',2],['say','odd',['We are. We are rich.','It keeps looking at me.'],[['cam','two','odd','gilt'],['do','gilt','slump',1500]]],['say','even',['We are not selling it, Odd. Get a blanket. It is cold, being gold. I can tell by its ears.'],[['tone','even','calm'],['do','even','offer',1300]]]]]]],
  ['say','odd',['Would you give us a round? I would like to do something that is only what it looks like.'],[['mood','calm'],['cam','two','odd','me']]],
  ['fight',{who:'odd',types:['Normie','Metal'],count:2,d:-1},
    [['say','odd',['Lost. Good. Fair and square. That is a nice feeling, that is.']],['give',{coins:190,ring:2}]],
    [['say','odd',['We won. By accident. That is the only honest thing that we have ever done.']],['give',{tonic:2,ring:2}]]],
  ['say','even',['We are giving up paint. We are going into hats. Nobody was ever haunted by a hat.'],[['cam','face','even','me'],['act','even','shrug',1100]]],
  ['wait',0,[['out','odd',[6,-.4],{go:1}],['out','even',[6,-.8],{go:1}],['out','gilt',[6,-1.4],{go:1}],['out','gilt2',[6,-1.4],{go:1}],['cam','back','me','even'],['wait',1500]]],
  ['say','',['There is a gold toenail on the kerb, when they have gone. Nobody seems to want it.'],[['thing','toenail']]],['give',{gring:1}]]},

{id:'c61.photo',on:'mark',at:'ra_c61.photo',npc:{who:'blink',spot:'rest',hint:'Perrin Blink wants to take the picture again. He says that the light was wrong. He is not sleeping well.'},if:{rib:[1,5],has:['ev_photo']},gap:140,
 cast:{blink:[.85,.1],me:[-.75,0],lead:[-1.6,.7]},do:[
  ['say','blink',['Have you still got it? The picture. Good. No. Do not take it out.'],[['tone','blink','scared'],['prop','camera',1.25,.45,-1.3],['cam','two','blink','me']]],
  ['say','blink',['I threw away the plates. I bought new ones. I have washed the lens. I have taken two hundred pictures since then. Weddings. A cow.','He is in the one of the cow.'],[['cam','face','blink','me'],['do','blink','gulp',900,{beat:400}]]],
  ['say','blink',['Not near the cow. A long way off. In a field. Waving. He is not waving at the cow.'],[['cam','ots','blink','me']]],
  ['ask','blink',['It is only when you have been there first. The same day. The same road. So I thought, one more. With you in it. And then I shall know.'],[
    ['Stand still for him',[['say','blink',['Thank you. Look at me. ONLY at me.'],[['cam','two','me','blink'],['stance','me','hang']]]]],
    ['"I would rather not"',[['say','blink',['I would rather not as well. I have got the cap off. My hand is doing it.'],[['do','blink','tremble',1400],['cam','face','blink','me']]]]]]],
  ['wait',0,[['mood','dread'],['cam','low','me'],['wait',900],['snd','stab'],['shake',.05],['do','lead','look',1500],['wait',700]]],
  ['say','',['He takes it out of the box. He looks at it. He sits down.'],[['cam','side','blink'],['do','blink','slump',1800]]],
  ['say','',['You, and {lead}. And just behind you, close enough to have his hand on your shoulder, a tall man in a black coat. His other hand is up. He is not waving.','He is holding it in front of the lens. It is what you do when you want somebody to stop.'],[['thing','photo2'],['snd','joint'],['wait',900]]],
  ['say','blink',['He has seen me. In the picture. He is not looking at you, he is looking at ME. And his mouth is open. He is saying something.'],[['cam','face','blink','me',{mv:'push'}],['do','blink','whisper',1400]]],
  ['ask','blink',['I can read lips. My mother was deaf. I do not want to have read it.'],[
    ['"What does he say?"',[['flag','ev_lips',1],['say','blink',['"Not the monster. Do not photograph the monster. It does not know yet that it shows."'],[['do','blink','whisper',2200],['snd','whisper']]],['say','',['{lead} yawns. It has a great many teeth. You do not think that you have ever counted them.'],[['cam','lead','lead','blink',{mv:'push'}],['do','lead','yawn',1800]]]]],
    ['"Then do not tell me"',[['flag','ev_lips',2],['say','blink',['No. No, that is... yes. You are quite right.','Only, if it were me. I should not let it see the picture.'],[['do','blink','whisper',1500]]]]]]],
  ['mood','calm'],['flag','ev_photo',2],['give',{coins:120,revive:1}],
  ['say','blink',['I am going to take flowers for a while. Flowers, close up. With a wall behind them.'],[['cam','ots','blink','me'],['do','blink','dustoff',1200]]]]}
]});
