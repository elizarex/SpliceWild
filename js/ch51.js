/* Chapter fifty-one: the rivals, two ribbons. A pair of shoes, and seven biscuits.
   Threads: who the man in the coat used to be (Gus only ever saw his shoes), and what Bellamy's gran did once a year in the cellar. */
CHAPTER({id:'c51',events:[
{id:'c51.shoes',on:'mark',at:'ra_c51.shoes',npc:{who:'gus',spot:'stadium',hint:'Gus Second is having his picture taken. He is not enjoying it.'},if:{rib:[2,99],has:['c50.coin']},gap:25,
 cast:{gus:[.7,-.1],ilse:[1.75,.55,'gus'],me:[-.85,.2]},do:[
  ['say','ilse',['Hold that face. "Local man, beaten again." No. Sadder. Think about the quilt.'],[['cam','two','ilse','gus'],['act','ilse','point',1100]]],
  ['say','gus',['I am always thinking about the quilt.','Hello! You are the one who wins! I am Gus. I am the one who nearly does. I have come second at sixty-one tournaments. Sixty-two, if you count the queue for the toilet.'],[['act','gus','wave',1400]]],
  ['say','ilse',['Ilse Quill, Gazette. I am doing a piece on the ones who stop. Every few years, the best trainer on the circuit just is not there on the Wednesday. Six ribbons, and one to go. Nothing broken. Kettle still warm.','I have got a list. It is not a long list. What it is, is a GOOD list.'],[['cam','face','ilse','me']]],
  ['wait',0,[['music','curse'],['in','man',[-6,-3.2],[-3.4,-3.1],{glide:1,go:1}],['lift','man',.13],['wait',500],['cam','side','man','gus',{trk:1}],['act','man','look',1500],['wait',1500]]],
  ['say','',['Somebody is going past, on the far side. There is a good wind up. His coat is not moving.','His feet are not, either.']],
  ['say','gus',['I know those shoes.'],[['cam','face','gus','man'],['face','gus','shock'],['turn','gus','man']]],
  ['say','ilse',['You know his SHOES?'],[['cam','ots','ilse','gus']]],
  ['say','gus',['I never saw his face. I was lying down. But I know those shoes, I was right next to them. I came second to those shoes!','He was ever so good. He went like... no. I could not tell you how he went. I was standing up, and then I was looking at some shoes.','And then he bought me a pie. He sat down on the floor with me until I had finished it. Nobody ever does that. They mostly step over.'],[['face','gus',''],['cam','face','gus','ilse',{mv:'arc'}]]],
  ['ask','ilse',['A name, Gus. For the love of God. A name.'],[
    ['"Think, Gus"',[['say','gus',['?!vane|Big lad. Quiet. He had a dog that bit people. It began with a V. Vincent? Vernon? Vegetable?','?vane|Cassius! That was it. Cassius. He used to say it as if it were nobody in particular.']],['say','ilse',['?!vane|I am not printing "Vegetable".','?vane|(She has stopped writing. She does not do that very often.)']]]],
    ['"What sort of pie?"',[['say','gus',['Leek! It was a LEEK pie! He asked them what I would like, and nobody knew, so he sat and thought about it. And he was RIGHT.']],['say','ilse',['Three days I have been after a lead on that man. And I have got a pie.']]]]]],
  ['wait',0,[['walk','man',[-1.9,-3.6],{glide:1}],['cam','low','man'],['snd','joint'],['wait',600],['out','man',[2,-7],{glide:1,go:1}],['music','auto']]],
  ['ask','gus',['He did not look at all well. Somebody ought to say hello to him. Do you not think? I would want somebody to.'],[
    ['"Go and find him. Take a pie"',[['flag','ra_gus',1],['say','gus',['A pie. Yes! That is only manners.','Oh, I do feel better. I like it when there is a thing to do.']],['rel','gus',2]]],
    ['"Keep away from him, Gus"',[['flag','ra_gus',2],['say','gus',['Right. Yes. You would know. You are the one who wins.','It is only that nobody ever DOES say hello to him. You can tell, from the way he stands.']]]]]],
  ['say','gus',['Shall we have a go, then, since we are all here? Do not worry about me. I have got my gracious face with me. It is in my pocket.'],[['cam','two','gus','me'],['act','gus','bow',1300]]],
  ['fight',{who:'gus',tm:1,types:['Melee','Grass'],count:3,d:-1},
    [['say','gus',['Second! There it is! Hello, old friend.','You are very good. You do not step over people, either. I was watching for it.']],['give',{coins:180,ring:3}]],
    [['say','gus',['I... have I...? Oh no. Are you ill? Sit down. Put your head between your knees. Ilse, do not write that I won, my mother will want to have it framed!']],['give',{ring:4,tonic:1}]]],
  ['rel','gus',1],
  ['say','ilse',['One more thing. He did look, you know. The man in the coat. As he went by.','He did not look at you. He looked at your monster. And I would swear on my typewriter that he nodded.'],[['cam','face','ilse','me'],['act','ilse','tap',1500]]],
  ['say','',['{lead} is chasing a leaf. It is taking a great deal of trouble over the leaf.'],[['cam','lead','lead'],['act','lead','hop',900]]]]},

{id:'c51.tin',on:'mark',at:'ra_c51.tin',npc:{who:'crust',spot:'town',hint:'Bellamy Crust is selling buns off a cart, and Ash is not paying for one.'},if:{rib:[2,99],has:['c51.shoes']},gap:80,
 cast:{crust:[.75,-.5],ash:[1.75,.25,'crust'],me:[-.8,.25],lead:[-1.6,-.4]},do:[
  ['say','crust',['Buns! Hot buns! Cold buns! The cold ones were the hot ones, and I will not lie to you about it!'],[['prop','cart',.7,-1.35],['cam','wide'],['act','crust','wave',1500]]],
  ['say','ash',['Good, you are here. I am buying you breakfast. It is two coins. I have got one coin. So you are buying me breakfast.'],[['act','ash','cheer',1000]]],
  ['say','crust',['On the house, the pair of you. I am in a mood. The bank wants the cellar measured, so I have been clearing it out, and I have found my gran\'s tin.','Look at these. Her own cutter, and everything. Thirty years, and they are still good! That is the ginger. Ginger does not know when to stop.'],[['prop','tin',.1,.55,0],['cam','two','crust','ash']]],
  ['say','',['They are gingerbread. They have got long faces, and two holes for the eyes. They have got horns.','It is a goat. It is a goat that has had some very bad news.'],[['cam','high','crust','me']]],
  ['say','crust',['Same night, every winter, she baked seven. She did not eat them. We were not to touch them. She took them down to the cellar on the good plate, and she put them out in a ring, and she sat with them.','And in the morning she came up, and did the bread. Lovely woman. We did think that it was a bit much, for biscuits.'],[['cam','face','crust','me']]],
  ['say','crust',['Six plain ones. And one with red on its hands. It is only icing. I licked it, once, when I was seven. She slapped me.','She never slapped anybody. She was a hugger.'],[['act','crust','shrug',1200]]],
  ['say','ash',['What did she call it?'],[['cam','face','ash','crust'],['face','ash','hurt'],['snd','heart']]],
  ['say','crust',['Call what?','Oh! She said that she was having company.'],[['cam','ots','crust','ash']]],
  ['say','',['Nobody says anything. {lead} has got its back to the tin.']],
  ['ask','',['Ash has gone quite white. It makes the hair look redder.'],[
    ['Ask {him} what is wrong',[['flag','ra_tin',1],['say','ash',['Wrong? Nothing. I am fine. I have gone off ginger, that is all.','(There is that ear again.)']],['rel','ash',1]]],
    ['Eat a goat',[['flag','ra_tin',2],['say','',['It is as hard as a roof. It tastes of ginger, and then for quite a long time it tastes of somebody being sorry.']],['say','crust',['You ATE one! Good God. Is it all right? Is it... do not tell me. Is it better than mine?']]]]]],
  ['say','ash',['I have to go. I have left a... I have got a landlady.'],[['cam','two','ash','me'],['act','ash','startle',700]]],
  ['wait',0,[['out','ash',[6,1.4],{run:1,go:1}],['cam','side','ash','crust',{trk:1}],['wait',1300]]],
  ['say','crust',['Was it the goat? Some people do not care for a goat.','Well, I cannot think on a cold oven. Give me a round, would you? I will heat up. Then we will both feel better, and I will have something to blame.'],[['cam','ots','crust','me']]],
  ['fight',{who:'crust',tm:1,types:['Fire','Earth'],count:3,d:-1},
    [['say','crust',['Oh, that is better. Nothing clears the pipes like losing.']],['give',{coins:180,tonic:2}]],
    [['say','crust',['Ha! Did you see Sourdough RISE? I am sorry. I am not sorry. Have a bun for your face.']],['give',{tonic:2,ring:3}]]],
  ['rel','crust',1],
  ['say','crust',['I am putting them back. In the cellar, on the good plate, the way she did. I feel daft. But I have moved them, and now it feels as if I have been rude to somebody.'],[['cam','face','crust','me'],['act','crust','scratch',1300]]]]}
]});
