/* Chapter thirty-one. The dark one, the cold one, the one that would not end, and the one that gives things back. */
CHAPTER({id:'c31',events:[
{id:'c31.gloom',on:'mark',at:'bi_gloom',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a night watchman here. He has a lamp, and a chair, and a list. He looks under a bush, straightens up, and puts a tick.']],
  ['say','A night watchman',['Clear. That is the four hundred and twelfth bush. All clear. I do them every night, and then I do them again.','I have a girl. She is grown up now, she has a van. But when she was four I had to look under the bed for her. EVERY night. And then the cupboard. And then behind the door. I used to say, "There is nothing there, Bea. I have looked."']],
  ['film','gloom','moon',[
    {c:'wide',d:7,at:[['me',.4,.5,PI],['lead',1,.7,PI]],pr:[['doorway'],['wax',.34,1]],say:'"I had not looked," he says. "That is the thing. I only used to bend down. I had been at work since six. I bent down, and I said it."'},
    {p:[.2,1.1,1],p2:[.1,1.2,-.4],q:[0,1.2,-5],f:46,r:-4,d:8,at:[],pr:[['doorway'],['eyes']],snd:'whisper',say:'It is a bigger wood than it was a minute ago. You have the feeling of a great many people, all holding their breath, and being very good.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} is waving at it. Something, a long way in, puts up a hand, and then thinks better of it.'}]],
  ['say','A night watchman',['And then I got the job here, and I walked in with my lamp, and I thought: oh. Oh, she was right. There it all is. Four years of it.','They are not any trouble. That was what got me. They were only ever waiting for somebody to look.']],
  ['ask','A night watchman',['Would you do the last one? My back is not what it was.'],[
    ['Look under the bush. Properly',[['say','',['You get down on your hands and knees. You look, for as long as it takes.','"There is somebody there," you say. "It is all right. They are asleep."','He writes that down. He does not put a tick. He puts a small heart, and then he crosses it out, because it is an official list.']]]],
    ['"You could ring her up"',[['say','A night watchman',['At this time of night? She would think that something had happened.','(He looks at the list.)','I will do it in the morning. I will say, "Bea, I have looked."']]]]]],
  ['give',{coins:140,revive:1}]]},

{id:'c31.frost',on:'mark',at:'bi_frost',if:{rib:[2,99]},gap:45,pri:60,do:[
  ['say','',['The snow is deeper here, and it is quieter. Somebody has walked across it in front of you. They were small feet. They start in the middle of the field, and they go for about twenty steps, and they stop.']],
  ['film','frost','moon',[
    {c:'back',d:8,at:[['me',-.3,.8,PI],['lead',.5,.8,PI]],pr:[['wall']],say:'At the end of the footsteps there is a window. There is no house. There is only the window, and the snow comes right up to the sill.'},
    {p:[.3,.9,1.3],p2:[.1,1,.1],q:[0,1.2,-3.6],f:40,d:8,at:[],pr:[['wall'],['wax',.3,1]],snd:'chime',say:'On the inside, there is a candle in a saucer. Somebody has breathed on the glass, and drawn in it with one finger. Two dots, and a line.'},
    {c:'lead',d:7,at:[['lead',0,0,.05]],say:'{lead} walks up to the glass. It does not sniff it. It sits down in front of it, very straight, the way that you sit when you are waiting to be let in.'}],{song:'lullaby'}],
  ['say','',['You put your ear to it. It is so cold that it hurts. There is somebody singing, a long way inside, with their mouth full of something. It is only the first verse, and then it is only the first verse again.','You were told once about a winter, when the snow came up to the sills on the square, and a little girl used to sing out of a window. It was thirty years ago. This is a long way from the square.']],
  ['ask','',['It is a very cold night to be on the wrong side of a window.'],[
    ['Tap on the glass, twice',[['say','',['The singing stops.','You wait for a good long time. Then, right in front of your nose, a third dot comes on the glass, slowly, from the inside. It is the mark that a nose makes.','{lead} puts its own nose against it. They stay like that until the candle burns down.']],['flag','bi_tapped']]],
    ['Move up, and wait with {lead}',[['say','',['You sit down in the snow as well. {lead} moves over, and then it puts its feet on your feet.','You do not know what it is that you are waiting for. {lead} does, you think. {lead} looks as if it had done this once already, a long time ago, and that time somebody came.']],['flag','bi_waited']]]]],
  ['say','',['In the morning there is no window. There is a square on the snow where the light had been, and it has gone soft at the edges.','Whoever it was, they were not frightened. You are sure about that. They were only up too late, and it had looked so cold out there.']],
  ['give',{coins:160,gring:1}],['heal']]},

{id:'c31.amber',on:'mark',at:'bi_amber',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a tall man up a ladder, and he is putting a leaf back on a tree. He has a pot of glue. He takes hold of the leaf by the edges, and he presses it down, and he counts to ten.']],
  ['say','A man with a pot of glue',['Hand me up that one, would you? The red one. It goes just there.','They told us that she would have until the end of October. The doctor was very exact. So I thought, well then. It had better not end.']],
  ['film','amber','dusk',[
    {c:'wide',d:8,at:[['me',.4,.5,PI],['lead',1,.7,PI]],pr:[['chair',-.9,-.7,.7],['chair',-.1,-1,.1]],say:'"I am a clock man, by trade. I went round the house and I stopped every one of them. I sat with her, and I would not go to sleep, and I thought about October as hard as I could."'},
    {p:[-.9,.8,.9],p2:[-.7,.7,.2],q:[-.5,.5,-1],f:40,d:8,at:[],pr:[['chair',-.9,-.7,.7],['chair',-.1,-1,.1]],snd:'lock',say:'There are two chairs under the tree. There is a blanket on one of them. It is folded, and there are no leaves on it at all.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} has picked up a leaf. It is holding it very carefully, by the edges, the way that he does.'}]],
  ['say','A man with a pot of glue',['And here it is. Look at it. It is a lovely one. It has been the fourteenth for years.','It did not make any difference, of course. She went on the third of November. She said, "Is it still going on out there?" and I said that it was. She was so pleased.']],
  ['ask','A man with a pot of glue',['You will think that I am daft.'],[
    ['Hand him up the red one',[['say','',['He glues it on. It is a very good job. You could not tell.','You hold the ladder for him until it gets dark. It takes a long while to get dark, here. It takes its time about it.']]]],
    ['"What comes after it?"',[['say','A man with a pot of glue',['After it?','(He looks at the brush. He looks up, through the branches, as if there might be a notice.)','She liked a bit of snow, as it goes. She used to run out in it in her slippers.']],['say','',['He does not come down. But he puts the lid on the glue.']]]]]],
  ['give',{coins:140,gring:1}]]},

{id:'c31.reef',on:'mark',at:'bi_reef',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a girl on the tide line with a book and a pencil. She is about twelve. She has forty things laid out on the sand in rows, and each of them has got a label.']],
  ['say','A girl with a book of labels',['One boot, left. One boot, left. One kettle. It gives everything back, you know, here. You only have to be patient. It is the only sea that does.','I made it that way. I mean, I used to think about it. When I was little. Every night, I used to think: it has to give things back, it is only FAIR.']],
  ['film','reef','sea',[
    {c:'wide',d:7,at:[['me',.5,.5,PI],['lead',1.1,.7,PI]],pr:[['chair',-.8,-.8,.3]],say:'"My dad was on the Doris. The front half came back. It is down on the other beach. It was very late, but it came."'},
    {c:'high',d:8,at:[['lead',.2,.4,PI]],pr:[['chair',-.4,-.5,0]],snd:'fade',say:'A wave comes up the sand. It puts down a pair of spectacles, and goes away again, on tiptoe, if a wave could.'},
    {c:'face',d:6,at:[['me',0,0,.1]],say:'She writes: "One pair of spectacles. Not his." She does not look sad about it. She looks as if she was crossing off days.'}]],
  ['ask','A girl with a book of labels',['It has done all of the easy ones first. That is what I think. That is what I would do.'],[
    ['Help her with the labels',[['say','',['You do the labels until your pencil is a stub. {lead} fetches. {lead} brings back a boot. It is a right one.','She puts it next to the two left ones, and she looks at it for a long time. "It is getting the idea," she says.']]]],
    ['"Have you told it what you want?"',[['say','A girl with a book of labels',['...No. I thought that it knew.']],['say','',['She walks down to the edge, and she says something to it, quite quietly, as if it had only been a little way off. You do not listen.','The next wave comes up and does not bring anything. It stops at her feet. It stays there for longer than a wave can.']]]]]],
  ['give',{coins:140,ring:4}]]}
]});
