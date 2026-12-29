/* Chapter fifty-two: the rivals, three ribbons. A map with pins in it, and a man who brushes other people's monsters.
   Why he collects: he does not. He only ever takes them away for a night, and only from people who were kind to you. */
CHAPTER({id:'c52',events:[
{id:'c52.map',on:'mark',at:'ra_c52.map',npc:{who:'ilse',spot:'rest',hint:'Ilse Quill has put pins in a map, and would like the door shut.'},if:{rib:[3,99],has:['c51.tin']},gap:25,do:[
  ['say','ilse',['Shut the door. It is not because it is secret. It is because there is a draught.'],[['cam','two','ilse','me'],['act','ilse','point',900]]],
  ['say','rook',['It is a bit because it is secret.','I have borrowed the ledger. Magda does not know that she has lent it. If anybody asks, I was never here, and I looked very handsome.'],[['act','rook','look',1500]]],
  ['say','ilse',['Every pin is a monster that somebody woke up without. It is him, with the coat. Eleven of them. I thought that he was a thief. That was my whole headline.','But a thief SELLS things. He takes them back! By breakfast. He leaves them on the doorstep, brushed. One of them had a bow on.'],[['cam','face','ilse','me',{mv:'arc'}]]],
  ['say','rook',['So what is the bloody point of taking them?'],[['cam','ots','rook','ilse'],['act','rook','shrug',1200]]],
  ['say','ilse',['Look at where they are. If you join up the pins, they go round in a ring. The ring moves. It goes along the coast road at about the speed of somebody walking.','And there is one yellow pin. It is always in the middle.'],[['cam','ots','ilse','me'],['act','ilse','tap',1500]]],
  ['say','',['It has got a little flag on it. The flag has got your name on.'],[['cam','face','me','ilse',{mv:'pull'}],['snd','drone']]],
  ['say','ilse',['Postman Dill carried your bag up a hill, on the Monday. By Monday night, Kevin was gone. Inga gave you soup. The lamplighter walked you to your door.','That is the pattern. He goes to the people who were kind to you. Just the once, just for a night.'],[['cam','face','ilse','me']]],
  ['say','rook',['And they all got them back. So nobody was hurt.']],
  ['say','ilse',['No. Nobody was hurt.','They have not come near you since, though. Have they?'],[['cam','low','ilse'],['snd','heart']]],
  ['say','',['It is very quiet. Then there is a noise of paper.','{lead} has sat down on the map. It is sitting on the yellow pin. It would like somebody to change the subject.'],[['walk','lead',[.1,-.3]],['cam','lead','lead'],['act','lead','yawn',1500]]],
  ['ask','ilse',['I can print it. "Bad luck follows newcomer." People will cross the road, but they will be careful. Or I can sit on it, and we let him come, and we catch him at it. It is your name. You choose.'],[
    ['"Print it. They ought to know"',[['flag','ra_press',1],['rel','ilse',2],['say','ilse',['You will be eating by yourself, for a while.','(She is looking at you as if you had turned out to be a longer word than she had thought.)']]]],
    ['"Sit on it. Use me as the bait"',[['flag','ra_press',2],['rel','rook',1],['say','ilse',['It is not you who gets eaten, when you are the bait. It is whoever is standing next to you. You do know that?','Fine. It is in the drawer. I hope that we are clever enough for this.']]]]]],
  ['say','ilse',['And one thing, for the record. I have quotes from you. I have quotes from the innkeeper. I have never had one word out of your monster.','I shall have to ask it in the usual way.'],[['cam','two','ilse','me'],['act','ilse','bow',1000]]],
  ['fight',{who:'ilse',tm:1,types:['Mental','Cyber'],count:3,d:-1},
    [['say','ilse',['"No comment." I might have known. It does it with its whole FACE.']],['give',{coins:240,gring:1}]],
    [['say','ilse',['"Overcome with emotion, the creature lay down." That is what I am putting. You can write in.']],['give',{tonic:2,revive:1}]]],
  ['rel','ilse',1],
  ['say','rook',['Can I say something? I have had a look down this list. Kevin, Dumpling, a sock called Sock. They have all got one thing the same.','Every one of them belongs to somebody who would have helped you, if you had asked. That is not a robbery. That is somebody making SPACE.'],[['cam','face','rook','me']]]]},

{id:'c52.taken',on:'mark',at:'ra_c52.taken',npc:{who:'ash',spot:'town',hint:'Ash is turning over barrels, and shouting a name.'},if:{rib:[3,99],has:['c52.map']},gap:80,
 cast:{ash:[.8,.1],me:[-.75,.15],lead:[-1.5,-.6]},do:[
  ['say','ash',['He has got PICKLE. That long streak of piss in the coat has got my Pickle!','I turned round to pay for some toast. And there was a ring on the table. And no Pickle. I have been swearing since six o\'clock. I ran out. I have had to start making them up.'],[['cam','face','ash','me'],['face','ash','angry'],['act','ash','stomp',1300]]],
  ['say','ash',['He went round here. He is not even running. Who does a thing like that and does not RUN?'],[['cam','two','ash','me']]],
  ['wait',0,[['fade',1],['prop','rings',7,-.2,-2.2],['put','man',.15,-2.75,0],['lift','man',.09],['put','ash#2',.75,-2.3,'man'],['put','ash',1.1,.2,'man'],['put','me',-.6,.35,'man'],['put','lead',-1.45,.1,'man'],['cam','back','me'],['music','curse'],['fade',0],['wait',800]]],
  ['say','',['There are seven rings on the ground, in a row, as neat as cutlery. He is kneeling behind them. He has got Pickle on his lap.','He is brushing it. He has a very small brush. He is being so careful.'],[['cam','side','man','ash#2']]],
  ['say','man',['Nearly done. There was a knot, behind the ear. It has been bothering it.'],[['cam','face','man','ash']]],
  ['say','ash',['Give. Me. Back. My. IDIOT.'],[['cam','low','ash','man']]],
  ['say','man',['Yes. In the morning. I always do. It only has to be gone for the one night.'],[['cam','ots','man','ash']]],
  ['ask','man',['Oh. You have come as well. Good. It will be so... good.'],[
    ['"Why do you take them?"',[['say','man',['Because they are kind to you.','(He looks as if he had trodden on something in the dark.) I did not say that. I would never have put it like that.']]]],
    ['"Which one of you am I talking to?"',[['say','man',['Oh, well DONE!','(Both of his hands have begun to clap. He watches them with a sort of horror until they stop.) Do not ask that one again. Please. It notices.']]]]]],
  ['say','man',['I am sorry about this next part. You have to win it. You have to only just win it. I will try to be quick.'],[['cam','low','man'],['lift','man',.2],['snd','joint'],['act','man','charge',1100]]],
  ['fight',{who:'man',tm:1,types:['Dark','Metal','Normie'],count:3,d:0,must:1,lost:'He is standing over you, wringing his hands. "No, no," he says. "It is the other way round. You get up. Please. I am not allowed to go home until you get up."'},
    [['wait',0,[['cam','face','man','me'],['lift','man',.06],['snd','snap']]],['say','man',['Thank you. That is the right amount.','(His fingers come open, one at a time. He is not the one who is opening them.)']],['wait',0,[['walk','ash#2','ash',{run:1}],['act','ash#2','joy',1200],['heart','ash#2'],['cam','two','ash','ash#2']]]]],
  ['say','ash',['You absolute turnip. You TRAITOR. You let him do behind your EARS?','(Neither of them is letting go.)'],[['face','ash','happy'],['music','auto']]],
  ['say','man',['Oh. I see. You as well.','Somebody sat up for you. Every night, for years. You can always tell the ones that somebody sat up for.'],[['cam','face','man','ash',{mv:'push'}],['turn','man','ash']]],
  ['say','ash',['What? What is that supposed to mean?'],[['cam','face','ash','man'],['face','ash','hurt'],['snd','heart']]],
  ['say','man',['It means that you came to the right house. Most of us did not.'],[['cam','ots','man','ash']]],
  ['ask','',['His coat has begun to rise at the shoulders, as if somebody were picking up a cat. He holds out one hand to you. He does not seem to expect very much.'],[
    ['Take his hand',[['flag','ra_hand',1],['wait',0,[['walk','me','man',{run:1}],['cam','side','me','man'],['lift','man',.35],['snd','joint'],['wait',700],['lift','man',.7],['wait',600]]],['say','man',['Oh! You are WARM. Do not let... no. No. It is all right. You had better let go. It is not good at sharing.','What day is it?']]]],
    ['Step back',[['flag','ra_hand',2],['say','man',['No. Quite right. I would not, either.','(He nods, as though that had been fair.)']]]]]],
  ['wait',0,[['lift','man',1.2],['wait',400],['lift','man',2.2],['cam','low','man','me',{f:50}],['wait',700],['hide','man'],['strike'],['snd','fade']]],
  ['say','',['He goes up over the roofs, quite slowly, with his hand still out.']],
  ['give',{coins:300,gring:1}],
  ['say','ash',['"The right house." What house? I have only ever had the one house.','It is nothing. He is off his head. Come here, Pickle, you smell of somebody else\'s soap.'],[['cam','two','ash','me'],['act','ash','scratch',1500]]],
  ['say','',['It is the left ear. It has gone quite pink.']],['rel','ash',2]]}
]});
