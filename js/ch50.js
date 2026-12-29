/* Chapter fifty: the rivals. One ribbon. A duck with a grievance, and somebody who bets on you in buttons.
   Words: Rocky Malloy. Story: Dez Fontaine. How a scene is written: js/stage.js. Who waits where: js/rivalarc.js.
   Threads set here: the thing in Ash's bag, {his} left ear, "by a whisker", the man who only carries it. */
CHAPTER({id:'c50',events:[
{id:'c50.duck',on:'mark',at:'ra_c50.duck',npc:{who:'ash',spot:'stadium',hint:'Ash is hiding behind something, and it is not going well.'},if:{rib:[1,99],has:['c01.ash']},gap:15,
 cast:{ash:[.8,.1],me:[-.7,.1],lead:[-1.5,-.7]},do:[
  ['say','ash',['Do not look round. Look casual. No. More casual than that. You look like a hostage.','Is there a duck?'],[['cam','two','ash','me'],['act','ash','look',1600]]],
  ['wait',0,[['in','ash#0',[5.5,-1],[2.7,-.4],{}],['cam','low','ash#0'],['snd','growl'],['act','ash#0','stomp',1000],['wait',700]]],
  ['say','',['There is a duck. It is a good deal bigger than a duck. It is standing in the road as if it had paid for it.']],
  ['say','ash',['That is HIM. That is the one out of the pond. I won that ribbon fair and square, in the mud, with my teeth, and he has walked behind me for two days, BREATHING.','He is only cross. He will get bored. Nobody can stay that cross for...'],[['face','ash','shock'],['turn','ash','ash#0']]],
  ['wait',0,[['walk','ash#0',[1.45,.05],{run:1}],['hit','ash#0','ash','bite','knock'],['prop','bag',1.9,.75],['cam','wide'],['shake',.12],['walk','ash#0',[2.4,.9],{run:1}]]],
  ['say','ash',['My BAG! He has got my... NOT the sandwich! Get the sandwich! No! Bugger the sandwich, get the BAG!'],[['act','ash','stomp',1100]]],
  ['wait',0,[['walk','ash',[2,.4],{run:1,go:1}],['walk','me',[1.2,.9],{run:1}],['clash','ash','ash#0',4],['strike'],['prop','bag',.55,.55],['prop','mask',.05,.95,0,{k:.55,yaw:1.9}],['cam','high','ash'],['snd','clang']]],
  ['say','',['The bag goes up, and it comes down open. A map. One sock. A sandwich, which is already halfway down the duck.','And something hard, done up in a linen napkin. It rolls as far as your foot. There is a curved bit poking out. It looks a lot like a horn.'],[['cam','high','me','ash',{mv:'push',f:36}]]],
  ['wait',0,[['walk','ash','me',{run:1}],['strike'],['act','ash','bow',500],['cam','face','ash','me']]],
  ['say','ash',['(It is back in the bag before it has stopped rolling.)','That is crockery. It is my mother\'s. It is a... it is a gravy boat.'],[['face','ash','shock'],['act','ash','scratch',1500]]],
  ['say','',['{He} {is} pulling at {his} left ear. You do not think that {he} know{s} that {he} {is} doing it.']],
  ['ask','ash',['What? Plenty of people carry a gravy boat.'],[
    ['"That is a funny shape for a gravy boat"',[['flag','ra_saw',1],['say','ash',['It is a funny sort of gravy.','Drop it. I mean it nicely. Drop it.']]]],
    ['Say nothing',[['flag','ra_saw',2],['say','',['You say nothing. {lead} has got behind your legs, and it is looking at the bag. It has never been frightened of a bag before.']]]]]],
  ['say','ash',['Right! Well! He has eaten my dinner. By the law of the sea, that makes him crew.','I am going to call him Duck. I was up half the night on that.'],[['face','ash',''],['cam','two','ash','ash#0'],['act','ash#0','joy',1200]]],
  ['flag','ra_duck',1],
  ['say','ash',['Come on. You and me, before I cry about that sandwich in front of him. He wants to see what we do for a living.']],
  ['fight',{who:'ash',tm:1,types:['Water','Wind','Fire'],count:3,d:-1},
    [['say','ash',['Did you SEE him? He bit yours, he bit mine, and then he bit the floor. That is not a monster, that is a policy.','You moved your feet again. It is starting to get on my nerves, how much I look forward to it.']],['give',{coins:140,tonic:1}]],
    [['say','ash',['We WON. Duck! We won! He does not care. Look at him. He is looking for the sandwich.','Hands up. There we are. You have gravel in your eyebrow. No, it suits you.']],['give',{tonic:2}]]],
  ['rel','ash',1],
  ['say','ash',['Same deal as before, mind. Seven ribbons, and the second one there buys the dinner. With a tablecloth.','Only he comes too, now. So that is three. Book a big table, and do not let them put us near a pond.'],[['cam','ots','ash','me']]],
  ['wait',0,[['cam','back','me'],['out','ash',[5.5,-1.5],{go:1}],['out','ash#0',[5.6,-.6],{}]]],
  ['say','',['They go off down the road together. {He} {has} got both arms round the bag.']]]},

{id:'c50.coin',on:'mark',at:'ra_c50.coin',npc:{who:'rook',spot:'rest',hint:'Rook Halloway has been counting the same four coins for an hour.'},if:{rib:[1,99],has:['c50.duck']},gap:70,do:[
  ['say','rook',['Sit down. Not THERE. I was going to lean on that, and look mysterious.','?cir.rook>0|We have met. I offered you an envelope, and you were very rude about it, in front of my envelope.','?cir.rook=0|Rook Halloway. I do the sums for a lady called Magda. She runs a book. You can bet on anything with her. I once lost four coins on a sneeze.'],[['cam','two','rook','me'],['act','rook','shrug',1300]]],
  ['say','rook',['I am good at sums. I do not get upset by sums. And there is one that is upsetting me, and it is you.','Somebody has bet on every fight that you have ever had. Every one, from the first. To win. It says so on the slip. "To win, by a whisker."','And you do. Do you not? Every bloody time. By a whisker.'],[['cam','face','rook','me']]],
  ['ask','rook',['Nobody is that lucky. I have MET lucky. It drinks.'],[
    ['"Who would bet on me?"',[['say','rook',['That is what I should like to know. Most of your friends would not bet on you, and I have asked them.']]]],
    ['"What is wrong with winning?"',[['say','rook',['Nothing. It is the whisker that I do not care for. It is a very exact sort of thing, a whisker. Somebody has to MEASURE it.']]]]]],
  ['say','rook',['It never comes with a name. It comes with this.'],[['act','rook','point',900],['prop','tin',0,-.1,.55]]],
  ['say','',['He puts the stake on the table. It is two buttons, half a biscuit, and a very good stick.','{lead} has found something extremely interesting to look at on the ceiling.'],[['cam','lead','lead'],['act','lead','look',2200]]],
  ['say','rook',['Magda takes it! She says that a stake is a stake. Eleven years I have worked for that woman, and nobody has ever paid us in STICK.'],[['cam','face','rook','me'],['act','rook','facepalm',1300]]],
  ['ask','rook',['Have a button, if you like. You might know whose coat it came off.'],[
    ['Take the blue button',[['flag','ra_button',1],['say','',['It is quite small. It came off a small coat. You turn it over a few times, and you put it in your pocket, next to the others that you do not think about.']]]],
    ['Leave it where it is',[['flag','ra_button',2],['say','rook',['Suit yourself. There is a drawer. It is getting to be a big drawer.']]]]]],
  ['wait',0,[['in','man',[1,4],[2.3,1.6],{}],['lift','man',.1],['act','man','wave',2600],['cam','side','man','rook'],['snd','joint'],['wait',900]]],
  ['say','rook',['Do not look. There is a gentleman at the door, waving. He has been outside every place where I ever took that bet.','It is not his. I asked him. He said, "I only carry it." Then he said sorry to the door, and walked into it.'],[['cam','ots','rook','me']]],
  ['say','man',['(His hand is waving. He is watching it do it. He does not look as if he had been asked.)','Good evening. Well done. Oh, WELL done. (He shuts his eyes.) That is all. That is the whole message.'],[['cam','low','man'],['lift','man',.14]]],
  ['wait',0,[['out','man',[1,6],{glide:1}],['snd','door']]],
  ['say','',['He goes out backwards. The door shuts behind him, very gently, and nobody has touched it.']],
  ['say','rook',['See, I hate that. I hate that SO much.','Come on. Outside. No envelope. I would like to look at this whisker from close up. Professionally.'],[['cam','two','rook','me'],['act','rook','startle',800]]],
  ['fight',{who:'rook',tm:1,types:['Dark','Melee'],count:3,d:-1},
    [['say','rook',['By a WHISKER. I had my watch out! Did you see that? That was the exact amount!','I am not frightened. I am just going to sit with my back to this wall for a bit.']],['give',{coins:170}],['rel','rook',2]],
    [['say','rook',['Hm. No. You LOST. That is not in the book at all.','Somebody, somewhere, is out of a stick. I would not like to be in the room.']],['give',{tonic:2}],['rel','rook',1]]],
  ['say','rook',['I shall keep the slips. You keep winning. And if you ever find out who it is, do not tell me at night.'],[['cam','ots','rook','me']]]]}
]});
