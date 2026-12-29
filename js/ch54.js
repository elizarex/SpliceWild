/* Chapter fifty-four: the rivals, five ribbons. A car horn that apologises, a woman who would like to talk about beans, and a pond.
   Ash finds out, one way or another. What you said in chapter four matters here, and so does what you did not say. */
CHAPTER({id:'c54',events:[
{id:'c54.goat',on:'mark',at:'ra_c54.goat',npc:{who:'Gaz Gasket',spot:'town',hint:'Gaz Gasket is not frightened of his own car, and wants that understood.'},if:{rib:[5,99],has:['c53.pie']},gap:25,do:[
  ['say','Gaz Gasket',['Mind the paint! Mind the PAINT! I am not shouting. This is how I talk.','Gaz Gasket. You have heard of me. No? You have heard me, then. Both exhausts.'],[['cam','two','Gaz Gasket','me'],['act','Gaz Gasket','flexing',1500]]],
  ['say','Gaz Gasket',['You are the one who is collecting the goats. Everybody knows. Do not ask me how I know. The duck told me, I got it out of the DUCK.','I am not scared of it. I want that clear. I only want to know how much you would pay me to take it OFF MY BONNET.'],[['cam','face','Gaz Gasket','me']]],
  ['wait',0,[['prop','stump',0,-.4],['prop','mask',0,-.38,.34,{k:.95}],['cam','high','Gaz Gasket','me'],['snd','clang']]],
  ['say','Gaz Gasket',['It was in a church porch, holding a door open. I thought, there is a goat with AMBITION. I put it on the front. It looked bloody marvellous.','Only then I did the horn. It used to go PAAARP. It was a horn with real opinions.'],[['act','Gaz Gasket','point',1000]]],
  ['wait',0,[['snd','whisper'],['cam','low','Gaz Gasket','me'],['wait',500]]],
  ['say','',['He leans in, and he presses it.','"Sorry," says the car. It says it quite quietly. It sounds as if it had been meaning to say so for thirty years.']],
  ['say','Gaz Gasket',['It will not STOP! I overtook a nun! I overtook a NUN, at a hundred and ten, and it APOLOGISED TO HER!'],[['cam','face','Gaz Gasket','me'],['face','Gaz Gasket','shock']]],
  ['ask','Gaz Gasket',['You can have it. But I cannot just GIVE it to you, there are people looking. You will have to beat me for it. I have got a strategy. It is loud.'],[
    ['"And then you will owe me a lift"',[['flag','ra_gaz',1],['say','Gaz Gasket',['A lift? In the DUMPA? With your SHOES on?','...One. One lift. Anywhere. I am a man of my word, it is only the one word, but I am a man of it.']]]],
    ['"Fine. Then we are square"',[['flag','ra_gaz',2],['say','Gaz Gasket',['Square! Lovely. I do not like to owe people. It slows me down in the corners.']]]]]],
  ['fight',{who:'Gaz Gasket',tm:1,types:['Metal','Fire'],count:3,d:0},
    [['say','Gaz Gasket',['The sun was in my eyes! It was behind me, and it came ROUND! Take it! Take the goat!']],['give',{coins:420}]],
    [['say','Gaz Gasket',['WAHEY! Who is the king of the... take it anyway. Please. I am not sleeping in there with it.']],['give',{tonic:3}]]],
  ['wait',0,[['strike'],['prop','stump',0,-.4],['snd','riff'],['shake',.1],['cam','wide']]],
  ['say','Gaz Gasket',['"PAAARP!" THAT IS MY GIRL! Oh, listen to her! She called somebody a WANG!'],[['act','Gaz Gasket','cheer',1500]]],
  ['say','',['There is a number six on the inside. There is a name, too, in a neat hand. "E. Holl." Underneath that, somebody has written "sorry", over and over, until they ran out of goat.'],[['cam','face','me','lead']]],
  ['rel','gaz',1]]},

{id:'c54.ines',on:'mark',at:'ra_c54.ines',npc:{who:'Ines Calder',spot:'rest',hint:'A woman with an apron and a familiar chin is asking for you by name.'},if:{rib:[5,99],has:['c54.goat']},gap:80,cast:{'Ines Calder':[.75,-.2],me:[-.8,.15],lead:[-1.55,-.55]},do:[
  ['say','Ines Calder',['You will be the one with the feet. I have had four pages about the feet. I said to the postman, either that is a dancer, or it is love.','Ines Calder. Sit down. I have come a long way on a bus with these beans, and I am going to be brave in a minute.'],[['prop','basket',.1,.6],['cam','two','Ines Calder','me']]],
  ['say','Ines Calder',['I am going to talk to you about my garden. I always do. It has worked for fifteen years.'],[['cam','face','Ines Calder','me']]],
  ['ask','Ines Calder',['So. What would you like to hear about? There are beans.'],[
    ['Put the masks down in front of her',[['wait',0,[['prop','mask',-.35,.7,0,{k:.7}],['prop','mask',.1,.95,0,{k:.7}],['prop','mask',.55,.75,0,{k:.7}],['prop','mask',.95,.6,0,{k:.7}],['snd','thud'],['cam','high','Ines Calder','me'],['wait',600]]],['say','Ines Calder',['Oh. There we all are.','That was Isidore. He never took his hat off. That was Nan, there was flour in it even then. She kept wiping her hands and saying sorry to the floor.']]]],
    ['"Tell me about the beans"',[['say','Ines Calder',['They want something to climb, that is all. They wave about. They are looking for it before it is even there. So you put a stick in, and you say, here you are, love, hold on to that, and they...','(She stops.) Oh, damn the beans.']],['rel','ash',1]]]]],
  ['say','Ines Calder',['Everybody else in that cellar wanted somebody BACK. I had got nobody to want back. I used to lay the table for one, and then go and sit in the other chair, so that it would not be empty.','When it was my turn to say a name, I had not got one. So I said, "Anybody. I am not fussy."'],[['cam','face','Ines Calder','me',{mv:'arc',d:10}],['music','lullaby']]],
  ['say','Ines Calder',['It was six winters before anybody knocked. I had forgotten that I had asked.','"Anybody," I said. And look who I got. I got the best one there was.'],[['cam','ots','Ines Calder','me']]],
  ['wait',0,[['in','ash',[-5.5,-2.6],[-1.7,-1.9],{}],['cam','back','ash'],['music','curse'],['snd','step'],['wait',500]]],
  ['say','ash',['Mum?'],[['cam','face','ash','Ines Calder'],['face','ash','hurt']]],
  ['say','',['There is a bun in {his} hand. {He} {has} stopped with it halfway.']],
  ['wait',0,{if:'truth=1',then:[
    ['say','ash',['It is all right. I know. I have known since the sky went. This one told me. Badly, but {lead} did the hard bits with its eyebrows.','I just wanted you to be the one who said it, Mum. I would have waited. I am really good at waiting.'],[['walk','ash',[-.1,-1.1]],['cam','two','ash','Ines Calder']]]],
   else:[['wait',0,{if:'truth=2',then:[
    ['say','ash',['You said that it was NOTHING.','I stood there, and I asked you, and you looked me in the face and you told me that I looked TIRED.','You moved your feet. I saw you do it. I told myself that you were just standing on something.'],[['walk','ash',[-.1,-1.1]],['turn','ash','me'],['cam','face','ash','me'],['face','ash','angry']]],['rel','ash',-2]],
   else:[
    ['say','ash',['A knock. You said that I came EARLY. You said that it was the night of the snow, and that there was no time to get the doctor.','You told me that I was born on the KITCHEN FLOOR. I have told people that at PARTIES.'],[['walk','ash',[-.1,-1.1]],['cam','face','ash','Ines Calder'],['face','ash','shock']]],
    ['say','Ines Calder',['You did come in the night. There was snow. I was on the kitchen floor. I have never told you one thing that was not true, love. I only told them to you in the wrong order.'],[['cam','ots','Ines Calder','ash']]],['flag','truth',3],['flag','c04.list',1]]}]]}],
  ['say','ash',['You used to come in and look at me. In the night. You would stand there. I thought that I had done something.','What were you checking for?'],[['cam','face','ash','Ines Calder'],['face','ash','hurt']]],
  ['say','Ines Calder',['I was checking that you were still there.','I thought that it was only me. I thought, that is what I get, for how I got you. I asked the other mothers about it in the end. They ALL do it. Every one of them.'],[['cam','face','Ines Calder','ash'],['snd','heart']]],
  ['say','ash',['Am I a person?'],[['cam','low','ash','Ines Calder']]],
  ['say','Ines Calder',['You put salt in your tea by accident when you were eight. And you said that you liked it that way. And you drank it like that for a YEAR.','I have met a great many people. I have never met one who was more of a person than that.'],[['cam','ots','Ines Calder','ash']]],
  ['ask','ash',['Somebody say something. Not her. You.'],[
    ['"Go to her"',[['flag','ra_ines',1],['wait',0,[['walk','ash','Ines Calder'],['act','ash','slump',2600],['act','Ines Calder','nod',1500],['cam','side','ash','Ines Calder',{mv:'arc'}],['wait',1200]]],['say','ash',['I am FURIOUS. I want that written down. I can be furious from here. It is warmer.']],['rel','ash',2]]],
    ['Give {him} some room',[['flag','ra_ines',2],['say','',['You step back out of the way. {He} look{s} at the gap you have made. {He} nod{s}.']],['say','ash',['Thanks. I am going to go and stand next to some water.']],['rel','ash',1]]]]],
  ['say','ash',['I am not cross about the basket. I am cross that you were by yourself with it. All that time! You bought me a kite, and you never said.','I need to walk up and down. Do not follow me. Not straight away.'],[['cam','two','ash','Ines Calder']]],
  ['wait',0,[['out','ash',[6,-1.6],{go:1}],['cam','back','Ines Calder'],['wait',1500]]],
  ['say','Ines Calder',['There were seven of us. You have got four. Take ours up with you, love, all that you can find, and put them down on the last step. We none of us ever said sorry to it. We ran. We were very good at running.'],[['cam','face','Ines Calder','me'],['music','auto']]],
  ['ask','Ines Calder',['There was one who did not run, you know. I looked back, on the ladder. She had her arms out.'],[
    ['"Who was she?"',[['say','Ines Calder',['No. I promised her, and it was the only promise that anybody made that night. (She is doing up the lid of the beans, and it is already done up.)','You go after that child of mine. Give it ten minutes. Take a scarf.']]]],
    ['Help her up',[['say','Ines Calder',['Oh, you ARE nice. (She has hold of your sleeve. She goes on having hold of it.) Is {he} eating? {He} say{s} toast. Toast is not eating.','Ten minutes. Then go after {him}. Take a scarf.']]]]]],
  ['give',{coins:300,tonic:3}],['rel','ines',2]]},

{id:'c54.pond',on:'mark',at:'ra_c54.pond',npc:{who:'ash',spot:'stadium',hint:'Ash said not to follow. It has been more than ten minutes.'},if:{rib:[5,99],has:['c54.ines']},gap:12,
 cast:{ash:[.6,-.5,.5],'ash#0':[1.55,-.75,.2],me:[-1.1,.35,'ash'],lead:[-1.9,-.1]},do:[
  ['say','ash',['Go away.','No. Come back. That was a test. I do not know what of.'],[['prop','fire',-.1,-1.1],['cam','back','me'],['music','lullaby']]],
  ['say','ash',['Duck knew. That is why he bit me. It was not the ribbon. It was professional.','I went and looked us up, in the guide. Do you want to know what it says about us? "Habitat: various." Twenty-four years old. "Habitat: various."'],[['cam','two','ash','ash#0'],['act','ash#0','nod',1200]]],
  ['say','ash',['She wished for anybody. I have been sitting here, trying to work out which bits are the wish, and which are me. The hair, that is me. Nobody would have ASKED for the hair.'],[['cam','face','ash','me',{mv:'arc'}],['act','ash','scratch',1500]]],
  ['wait',0,{if:'truth=2',then:[['say','ash',['I am still angry with you, about the other thing. I am going to go on being angry until about Thursday. You can sit here while I do it.']]],else:[['say','ash',['You are not being nice about it. Good. Keep it up.']]]}],
  ['say','ash',['Fight me. Not kindly. I have won things that I was supposed to win. I would like to do one thing today that nobody ever wished for.'],[['cam','low','ash','me'],['walk','ash',[.5,.15]]]],
  ['fight',{who:'ash',tm:1,types:['Water','Wind','Fire'],count:3,d:1},
    [['say','ash',['That HURT. That was a real, proper, embarrassing beating. In front of the duck.','Nobody would wish for that. That one is all mine.'],[['act','ash','laugh',1500],['cam','face','ash','me']]]],
    [['say','ash',['I won. I have got a stitch in my side, and something in my shoe, and I WON.','Nobody ever dreamed about somebody with a stitch. Did they? (And {he} sit{s} down, quite suddenly.)'],[['act','ash','slump',2200],['cam','face','ash','me']]]]],
  ['ask','ash',['Go on, then. What am I? You are allowed one go. I will be watching your feet.'],[
    ['"The one I would come second to"',[['flag','ra_what',1],['rel','ash',4],['say','ash',['Oh, you SOD.','(It is a good while before {he} say{s} anything else.) That is not fair. You practised that.']]]],
    ['"Late. You still owe me a dinner"',[['flag','ra_what',2],['rel','ash',4],['say','ash',['I am having a crisis, and you want a STARTER.','(But {he} {is} laughing, and it stays a laugh all the way to the end this time.)']]]],
    ['"I do not know. I am staying anyway"',[['flag','ra_what',3],['rel','ash',4],['say','ash',['(It takes {him} a moment. {He} look{s} at your feet. They have not moved.)','All right. Budge up.']]]]]],
  ['wait',0,[['walk','me',[-.3,-.2]],['cam','back','me',null,{f:40}],['heart','ash#0'],['wait',600]]],
  ['say','',['?love|{He} put{s} {his} cold feet under yours. You move them over, without thinking, to make some room. {He} notice{s}. {He} {does} not say a word about it, and that is how you know.','You sit there until the fire goes out. The duck has gone to sleep on somebody\'s foot. It is not clear whose, and nobody wants to be the one to check.']],
  ['heal'],['give',{gring:1}]]}
]});
