/* Chapter fifty-three: the rivals, four ribbons. The gravy boat comes out of the bag, and Gus takes somebody a pie.
   The Kindly Company was a baker, a doctor, and a woman who does the church flowers. */
CHAPTER({id:'c53',events:[
{id:'c53.masks',on:'mark',at:'ra_c53.masks',npc:{who:'ash',spot:'town',hint:'Ash has something to show you, and has told you twice not to laugh.'},if:{rib:[4,99],has:['c52.taken']},gap:25,
 cast:{ash:[.85,-.15],me:[-.85,.1],lead:[-1.6,-.6]},do:[
  ['say','ash',['Do not laugh.','I am going to put something down on this table, and I am going to tell you what it is, and if you laugh I will set the duck on you.'],[['prop','table',0,-.55],['cam','two','ash','me'],['act','ash','no',1000]]],
  ['wait',0,[['prop','mask',0,-.5,.62,{k:.75}],['snd','thud'],['cam','high','ash','me',{mv:'push'}],['wait',900]]],
  ['say','ash',['It is not a gravy boat.','?ra_saw=1|You KNEW. You stood there in the road, and you said "that is a funny shape for a gravy boat", and you have let me carry on being an idiot about it ever since.','?ra_saw=2|You saw it. That day, with Duck. You saw it, and you did not say a word. I have been waiting for you to say one. It has been HORRIBLE. Thank you.'],[['cam','face','ash','me']]],
  ['say','ash',['I was sixteen. I was looking for the good tablecloth. It was underneath, in the linen cupboard, wrapped up in a napkin. There is a name on the inside. I. C.','That is my mother. She does the flowers at the church. She cries at other people\'s dogs.'],[['face','ash','hurt'],['cam','face','ash','me',{mv:'arc'}]]],
  ['say','ash',['So I did not set out for the ribbons. I never cared about the sodding ribbons. I showed that thing to nine people, and not one of them would say a word. But every one of them looked at the dome.','And you need seven to go in there.','?c02.letter|She wrote to me, you know. You read it. "They will know what you are." I did not tell you that I knew who "they" were.'],[['cam','ots','ash','me']]],
  ['say','crust',['Morning! I brought a bun for the... ah.','Ah. You have got one, too.'],[['in','crust',[5.5,.8],[1.9,.35],{}],['cam','face','crust','ash'],['face','crust','shock']]],
  ['wait',0,[['prop','mask',-.5,-.5,.62,{k:.78,yaw:.5}],['snd','thud'],['cam','high','crust','ash'],['wait',500]]],
  ['say','crust',['It was behind the big oven. It had been in there so long that it was baked on. There is a number, look. Mine is a two.']],
  ['say','ash',['Mine is a five.','Your gran and my mum sat down in a cellar together with goats on their heads. And neither of them ever thought to bloody MENTION it.'],[['cam','two','ash','crust'],['act','ash','facepalm',1300]]],
  ['say','crust',['In fairness, she did say that she had company.'],[['cam','ots','crust','ash']]],
  ['ask','ash',['There is a thing that you do, with a mask. You have been looking at it for some time.'],[
    ['Put it on',[['flag','ra_wore',1],['wait',0,[['fade',1],['snd','whisper'],['wait',900]]],['say','',['It is cold inside. It is much further back than it ought to be.','Somebody is humming, a long way down. It is four lines, and then a gap. The gap is the worst part. It is just the length of somebody waiting for you to join in.']],['wait',0,[['fade',0],['cam','face','me','lead'],['walk','lead','me']]],['say','',['When you take it off, {lead} is standing on both of your feet.']]]],
    ['Leave it where it is',[['flag','ra_wore',2],['say','ash',['Good. I did, once. I was sixteen, you would have to.','There was somebody humming in there. And then they stopped, as if they were waiting for me. I put it back, and I went and stood in the garden until it was light.']]]]]],
  ['say','otto',['Is that a genuine Kindly Company ritual mask? In use as a TABLE ornament? How perfectly vulgar. Name a price.'],[['in','otto',[-5.5,.9],[-1.9,.75],{}],['cam','low','otto'],['act','otto','preen',1500]]],
  ['say','ash',['They are not for sale.'],[['cam','two','ash','otto']]],
  ['say','otto',['Everything is for sale, dear. One simply has to insult it first.','I have the doctor\'s. Number one. I had it at auction, and it was going to be a planter. My three monsters against your friend\'s, and the loser gives up the goats. I am a woman of the world. I have fought for worse hats.'],[['cam','face','otto','ash']]],
  ['fight',{who:'otto',tm:1,types:['Magic','Metal'],count:3,d:0},
    [['say','otto',['Take it. No, TAKE it. It upset Button. He looked it in the eye, and then he wrote something on the floor. He is a worm, of course. It was mostly a line.']],['rel','otto',2]],
    [['say','otto',['I have won. How tiresome. I find that I do not want them at all.','Take mine. It has been looking at me since Tuesday. One does not mind being looked at, but one likes to be ADMIRED.']],['rel','otto',1]]],
  ['wait',0,[['prop','mask',.5,-.5,.62,{k:.75,yaw:-.5}],['snd','thud'],['cam','wide']]],
  ['say','ash',['One. Two. Five.','A doctor, a baker, and my mum. I thought that it would be monsters. I wanted it to be monsters. It is just PEOPLE.'],[['cam','face','ash','crust'],['face','ash','hurt']]],
  ['say','crust',['It generally is.'],[['cam','ots','crust','ash']]],
  ['say','',['{lead} is counting the masks. It gets to three, and it looks round for the others, and then it looks at you, and it stops.'],[['cam','lead','lead']]],
  ['give',{coins:360,catalyst:1}],['rel','ash',2],['rel','crust',1]]},

{id:'c53.pie',on:'mark',at:'ra_c53.pie',npc:{who:'gus',spot:'stadium',hint:'Gus is sitting outside with a pie, and he is not on his own.'},if:{rib:[4,99],has:['c53.masks']},gap:80,
 cast:{gus:[-.6,-.9,.25],man:[.42,-.95,-.2],me:[-1.6,.5,'gus'],lead:[-2.4,.2]},do:[
  ['say','gus',['Shh. Come and sit. Do not make any sudden moves.','?ra_gus=1|I did what you said! I brought a pie!','?ra_gus=2|I know that you told me to keep away. I did TRY. Only it was a very good pie, and there was nobody to give it to.'],[['prop','bench',-.1,-1.25],['prop','pie',-.1,-.75,.38],['cam','wide'],['act','gus','wave',1200]]],
  ['say','gus',['He has been sat here since nine. I do not think that he is allowed to get up. I do not think that he is allowed to do very much.'],[['cam','two','gus','man']]],
  ['say','man',['I remember you. You cried on my shoes.'],[['cam','face','man','gus']]],
  ['say','gus',['I did! I did do that! You did not mind!'],[['cam','ots','gus','man'],['face','gus','happy']]],
  ['say','man',['They were new. I did not mind.','(He picks up the spoon. His other hand takes it off him, and puts it down. He picks it up again. This goes on for some time.)'],[['act','man','tap',1500]]],
  ['say','man',['Six ribbons, I had. One to go. And I put them in the kitchen drawer, with the string, and I thought, that is plenty.','I got a dog. I was going to be so ordinary. I was going to be the most ordinary man in the whole street. I had only gone out for the milk.'],[['cam','face','man','gus',{mv:'arc',d:9}],['music','lullaby']]],
  ['ask','man',['I have got about a minute. It is busy. It is looking at the pigeons. What do you want to know?'],[
    ['"Who is doing this to you?"',[['say','man',['It is not anybody bad. It lo...','(His jaw shuts, with a click. He tries again. You can see him go right up to the word, and be turned round, and walked away from it.)','Lovely weather for it.']]]],
    ['"Why take them, if you give them back?"',[['flag','ra_ask'],['say','man',['So that when you look round, there is only the one there.','(He puts his hand over his own mouth. It is not clear whose idea that was.)']]]],
    ['"How do we get you out?"',[['flag','ra_two'],['say','man',['?ra_hand=1|You held on. I remember that. Nobody does. It was heavy, with the two of us. It nearly dropped me.','?ra_hand=2|Nobody ever holds on. I do see why.','If it comes to it, right at the end, then get somebody to hold on to me. It is very strong. But I do not think that it can lift two.']]]]]],
  ['wait',0,[['music','curse'],['snd','joint'],['act','man','startle',700],['lift','man',.3],['cam','low','man','gus'],['wait',500]]],
  ['say','man',['Oh. That was not a minute.','I am so sorry. It wants to know who you are, Gus. It says that you have been very KIND.'],[['cam','face','man','gus'],['face','man','hurt']]],
  ['wait',0,[['put','gus#2',-1.5,-1.5,'man'],['walk','gus#2',[1.7,-.6],{run:1}],['turn','gus#2','me'],['face','gus#2','angry'],['snd','snap']]],
  ['say','gus',['That is SILVER. That is my Silver. Sir. Sir, please, he is the only one who thinks that I am any good.'],[['cam','ots','gus','man'],['act','gus','gasp',1100]]],
  ['fight',{who:'man',tm:1,k:'silver',types:['Dark','Melee'],count:3,d:0,must:1,lost:'Gus is holding your coat, so that you do not fall any further. "It is all right," he says. "You get used to it down here. But he needs you to get up."'},
    [['wait',0,[['lift','man',.1],['walk','gus#2','gus',{run:1}],['act','gus#2','joy',1100],['heart','gus#2'],['cam','two','gus','gus#2']]],['say','gus',['There you are. There you are! No harm done. Look, he has been brushed.']]]],
  ['say','man',['It was a good pie. Leek. You remembered, too.'],[['cam','face','man','gus'],['lift','man',.8]]],
  ['wait',0,[['lift','man',2.4],['cam','low','man','gus',{f:50}],['wait',900],['hide','man'],['music','auto']]],
  ['say','gus',['He ate nearly half of it. Did you see? That is a very good sign, in a person.','I did not come second at that. I did not come anything. I was just sitting with my friend.'],[['cam','face','gus','me'],['act','gus','slump',2200]]],
  ['say','',['There is a spoon on the bench. It is bent in the middle, from two hands wanting it.']],
  ['give',{coins:380,revive:1}],['rel','gus',3]]}
]});
