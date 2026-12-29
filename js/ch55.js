/* Chapter fifty-five: the rivals, six ribbons. Magda closes the book, and everybody comes to supper. */
CHAPTER({id:'c55',events:[
{id:'c55.book',on:'mark',at:'ra_c55.book',npc:{who:'rook',spot:'stadium',hint:'Rook has a biscuit tin under his coat, and he is holding it like a baby.'},if:{rib:[6,99],has:['c54.pond']},gap:25,cast:{rook:[.8,0],me:[-.75,.15],lead:[-1.5,-.6]},do:[
  ['say','rook',['Magda has shut the book. In eleven years she has never shut the book. She shut it on her own THUMB once, and she went on taking bets.','It is about the league. The whole island has put money on what happens to you when you go up there. I am not going to tell you what they said. It was very nearly unanimous.'],[['cam','two','rook','me']]],
  ['say','rook',['And there is one on the other side. Just the one. It came this morning. It was on the step.'],[['cam','face','rook','me'],['snd','heart']]],
  ['wait',0,[['prop','stump',0,-.35],['prop','tin',0,-.35,.34],['cam','high','rook','me'],['snd','clang'],['wait',500]]],
  ['say','',['It is a biscuit tin. It is so full that the lid will not go on. Buttons. A blue sock. A milk tooth. A very good stick, and then another one, not as good.','There is no money in it at all. It is just everything that somebody has got.']],
  ['say','rook',['?ra_button=1|You have still got that button, have you not? Then this is the whole set.','That is not a bet. I have seen bets. That is somebody turning out their POCKETS.'],[['cam','face','rook','me']]],
  ['say','rook',['And I thought that I knew what it would say. "To win, by a whisker." So I did not look. And then I did look.','I have read it in four different lights.'],[['cam','ots','rook','me']]],
  ['say','',['It is in pencil. It has been rubbed out and done again. Whoever it was had to lean on something, and there is a tooth mark in one corner.','"To come home," it says. "By a whisker."'],[['cam','face','me','rook',{mv:'push'}],['music','lullaby']]],
  ['say','',['{lead} has got your sleeve in its mouth. It is not pulling. It will not look at the tin.'],[['cam','lead','lead'],['walk','lead','me']]],
  ['ask','rook',['I have never had to ask this before. What do you want me to DO with a stake like that?'],[
    ['"Look after it until I am back"',[['flag','ra_tin2',1],['rel','rook',3],['say','rook',['Me? I have looked after worse things, for worse people. Yes. All right.','What do you swear on, when you are honest? I have never had to find out.']]]],
    ['"Put it back on the step"',[['flag','ra_tin2',2],['rel','rook',2],['say','rook',['On the step. Tonight. Right.','I will stand over the road. I will not look. I will just stand there, so that nobody else does.']]]]]],
  ['say','rook',['And now you can do something for me. One round, out here, where people can see. I have told all of my lot to actually try. They keep looking at me to check.'],[['music','auto'],['cam','two','rook','me'],['act','rook','bow',1100]]],
  ['fight',{who:'rook',tm:1,types:['Dark','Melee'],count:3,d:1},
    [['say','rook',['Straight. That was straight! And do you know, that was NOT a whisker. That was miles. You did that one by yourself.']],['give',{coins:560,gring:1}]],
    [['say','rook',['We won. In the daylight! There is a woman over there with a SHOPPING BAG, and she saw it!']],['give',{revive:2}]]],
  ['say','rook',['If I were a sensible man, I would have put my own money with the rest of them.','I put it on the tin. You are not to tell anybody. I have got a reputation, and it is nearly dead, and I would like to be there at the end.'],[['cam','face','rook','me']]]]},

{id:'c55.supper',on:'mark',at:'ra_c55.supper',npc:{who:'crust',spot:'town',hint:'Bellamy Crust has put two tables together in the street. You are late.'},if:{rib:[6,99],has:['c55.book']},gap:60,
 cast:{crust:[.9,-1.75,.1],ash:[1.9,-1.45,'me'],gus:[-.1,-1.8,.1],ilse:[-1.15,-1.7,.4],rook:[-2.2,-1.35,.8],otto:[2.75,-.7,-.9],hob:[-2.85,-.35,1.2],pim:[2.55,.35,-1.3],'Ines Calder':[1.55,.75,-2.4],me:[-.7,.65,PI],lead:[-1.5,.85,2.6]},do:[
  ['say','crust',['Sit anywhere! Not there. That is Gus\'s. He came second to it, but nobody else wanted it.','There is pie, there is the other pie, and there is a thing that Ottoline has brought. We are being nice about the thing.'],[['prop','table',-.75,-.75,1.7],['prop','table',.95,-.75,1.7],['prop','cloth',.95,-.75,1.7],['prop','pie',-.9,-.72,.62],['prop','pie',-.3,-.7,.62],['cam','wide',null,null,{d:10}],['music','town'],['act','crust','wave',1500]]],
  ['say','otto',['It is a terrine. It took Button and me four hours. He did the edges.'],[['cam','two','otto','crust']]],
  ['say','pim',['I did a picture of everybody. I ran out of paper, so Rook has not got any legs. He says that he does not mind.'],[['cam','face','pim','rook'],['act','pim','hop',900]]],
  ['say','rook',['I mind a bit.'],[['cam','face','rook','pim']]],
  ['wait',0,{if:'ra_press=1',then:[['say','ilse',['I printed it, you know. The map. I thought that you would be eating on your own until you were ninety.','Dill read it. He came into the office in his good hat. He says that he will carry your bag up any hill he likes, and if the coat wants to come round, it can bloody well take its shoes off.'],[['cam','face','ilse','me']]]],
    else:[['say','crust',['You knew. Ilse said. You knew that he went for people who had been good to you, and you let me go on giving you buns.','He had my Sourdough for a whole night. I sat up with the light on. (He puts a plate down in front of you, and it is a big one.) Next time, tell me. I would still have given you the bun, you daft sod. I would just like to have been ASKED.'],[['cam','face','crust','me']]],['rel','crust',1]]}],
  ['say','hob',['I went up there the once, and I came down again, and I have never told anybody what it was like. It is like a very tall chair.','And I left a girl sitting in it. If you see her first, tell her that the old fool is on the stairs, and he has brought biscuits.'],[['cam','face','hob','me']]],
  ['say','ilse',['May I? It is not a nice bit.','One person goes in. That is the rule, it is on page nine. And everything on this island with teeth lies down at night with its nose pointing at that dome. When you open the door, I think that they are all going to come. I think that they want to go home.'],[['cam','two','ilse','ash'],['snd','drone']]],
  ['say','ash',['So the rest of us stand on the stairs. In the way.'],[['cam','face','ash','me']]],
  ['say','rook',['There are nine of us. One of us is a baker, and one of us is eleven.'],[['act','rook','facepalm',1200]]],
  ['say','pim',['And three QUARTERS.'],[['cam','face','pim','rook'],['act','pim','stomp',900]]],
  ['say','crust',['You are on hot drinks, Pim. At the BACK. Behind the wall, with my mother. That is not a small job. You cannot hold a stair on a cold stomach.'],[['cam','ots','crust','pim']]],
  ['say','gus',['Could I say something? Only, I have been thinking.','We do not have to beat them. Do we? We only have to lose SLOWLY.','I am really good at that.'],[['cam','face','gus','me',{mv:'push',d:9}]]],
  ['say','',['Nobody laughs. Then Ash puts a hand flat on the table, and so does Rook, and then there are a lot of hands on it, and a paw, and a small, damp worm.'],[['cam','high','crust','me']]],
  ['ask','ash',['And who do you want nearest the door? When you look back, I mean. There will be one of us who is nearest.'],[
    ['Ash',[['flag','ra_side',1],['rel','ash',2],['say','ash',['Well, OBVIOUSLY. I was only asking to be polite.']]]],
    ['Gus',[['flag','ra_side',2],['rel','gus',3],['say','gus',['Me? FIRST? In the...? Oh. Oh, no. I have not got a face for that.']]]],
    ['Rook',[['flag','ra_side',3],['rel','rook',3],['say','rook',['You want the crook at your back. You have thought about this, have you, and that is the answer that you got.','Right. Well. I am not going to cry in front of a terrine.']]]],
    ['Bellamy',[['flag','ra_side',4],['rel','crust',3],['say','crust',['I shall bring the big tray. You can hit a man with it, and then you can put a bun on it.']]]]]],
  ['ask','Ines Calder',['Go on, love. You have to say something. It is that sort of a supper.'],[
    ['"Thank you"',[['flag','ra_toast',1],['say','gus',['(He has got something in his eye. It is the other pie.)']]]],
    ['"Bring a coat. It is going to be cold"',[['flag','ra_toast',2],['say','Ines Calder',['There. THAT is how you tell people. Did you all hear that? That is how you tell people.']]]],
    ['"If it goes wrong, run"',[['flag','ra_toast',3],['say','otto',['Run? In THESE?','No, dear. I ran out on something once. It sat by the door for nine years and waited for me. I do not intend to do it twice.']]]]]],
  ['wait',0,[['cam','wide',null,null,{mv:'rise',d:9}],['wait',1200]]],
  ['say','',['Nobody says good night. They all say something else instead. Mind how you go. Have you got your key. Take the rest of the pie.','It takes an hour. Nobody wants to be the one who goes first, and for once in his life, Gus does.']],
  ['heal'],['give',{tonic:5,revive:2}]]}
]});
