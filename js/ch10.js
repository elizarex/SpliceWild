/* Chapters ten to twelve belong to the people of the cities. Each is the picture in the middle of one of their stories (castjobs.js), so nothing here starts by itself:
   sched.js asks for it with Saga.mark({id:'cz_...'}) when the player has got that far. */
CHAPTER({id:'c10',events:[
{id:'c10.water',on:'mark',pri:99,at:'cz_b3',if:{rib:[1,99]},now:1,do:[
  ['say','',['The canal is as flat as a plate. It is so quiet that you can hear the lamps.','{lead} sits down. It is not tired. It has just decided that this is far enough.']],
  ['film','gloom','moon',[
    {c:'wide',d:8,at:[['van',0,-1.6,.2]],up:{van:.45},pr:[['canal']],snd:'drone',say:'There is a man in a black coat in the middle of the canal. He is not in a boat. He is not in anything.'},
    {c:'low',d:8,at:[['van',0,-.4,.1]],up:{van:.5},pr:[['canal']],say:'His shoes are about a foot above the water. They are very clean. They are swinging a little, like the feet of somebody who has been hung up on a peg.'},
    {c:'facer',d:8,at:[['van',0,0,-.3]],wear:{van:'sad'},say:'He is looking at the rest house. He is looking at your window. He does not look wicked. He looks like somebody who has been told to wait there.'},
    {c:'lead',d:7,at:[['lead',0,0,.2]],wear:{lead:'shut'},say:'{lead} has shut its eyes tight. When it opens them there is nobody on the canal.'}]],
  ['ask','',['{lead} pulls at your sleeve.'],[
    ['"Did you see him, too?"',[['say','',['{lead} looks at the water. It looks at its feet. It gives you the end of a biscuit that you did not know it had.']]]],
    ['"Let us go in. You are shivering"',[['say','',['{lead} walks in front of you all the way back. It keeps checking that you are there.']]]]]]]},

{id:'c10.peas',on:'mark',pri:99,at:'cz_c3',if:{rib:[2,99],has:['c02.cellar']},now:1,do:[
  ['say','',['The ladder is still there. It is a good deal colder than it was the last time.']],
  ['film','cellar','lamp',[
    {c:'high',d:8,at:[['me',0,1.6,PI],['lead',.8,1.8,PI]],pr:[['chairs',7,2,-1]],snd:'step',say:'Seven chairs in a ring. You go round until you find the one with a C cut into the back, very neatly, with a small tool.'},
    {p:[.4,1.1,1.9],p2:[.2,.9,1],q:[0,.5,-.4],f:38,d:8,at:[],pr:[['chair',0,-.4,0],['tin',0,-.4]],say:'You put the tin down on the seat, and you take the lid off. Peas, with butter. They steam a little in the dark.'},
    {black:1,d:4,snd:'whisper',say:'Your lamp goes out. It is only for a moment.'},
    {p:[.4,1.1,1.9],p2:[.2,.9,1],q:[0,.5,-.4],f:38,d:9,at:[],pr:[['chair',0,-.4,0],['tin',0,-.4,0]],say:'The tin is empty. In front of it, on the edge of the chair, somebody has put all of the peas in a row. They have been counted.'}]],
  ['say','',['There is a folded bit of paper under the tin. It was not there before. It is a dinner ticket, sixty years old.','On the back it says, in a man\'s writing: "I did not like to say. I was always hungry. It was only that they rolled."']],
  ['give',{catalyst:1}]]},

{id:'c10.fish',on:'mark',pri:99,at:'cz_e3',if:{rib:[2,99],has:['c01.ash']},now:1,do:[
  ['say','ash',['Oh! It is you. I was not following you. I like the fish. A person can like a fish.']],
  ['film','cellar','sea',[
    {c:'wide',d:8,at:[['ash',-.7,.2,PI-.3],['me',.7,.5,PI+.3],['lead',1.5,.6,PI+.4]],pr:[['tank',-1.4]],say:'It is nearly closing time. Ash has {his} nose against the big tank, and {his} breath has made a small cloud on the glass.'},
    {p:[0,1.2,1.2],p2:[0,1.4,-.6],q:[0,1.6,-4],f:44,d:8,at:[],pr:[['tank',-1.4],['guest',.5,-4,2.8]],snd:'drone',say:'Something comes up out of the back of the tank. It has not moved for a month. It is coming quite quickly now.'},
    {c:'back',d:8,at:[['ash',0,.3,PI]],pr:[['tank',-1.4],['guest',.6,-2.9,2.7]],say:'It stops, with only the glass between them. It tips its head to one side. Ash tips {his} head to the same side. {He} {does} not seem to notice.'},
    {c:'face',d:8,at:[['ash',0,0,.1]],wear:{ash:'happy'},say:'"Look at that," says Ash. "It is as if it knows me."'},
    {c:'lead',d:6,at:[['lead',0,0,-.1]],wear:{lead:'hurt'},say:'{lead} looks at the thing in the tank. It looks at Ash. It looks at you, to see whether you have understood yet.'}]],
  ['ask','ash',['They all do that. Yours does it, too. It is probably my hair. Do you think that it is my hair?'],[
    ['"It is definitely the hair"',[['rel','ash',2],['say','ash',['I knew it. I will wear a hat. No, I will not. Let them look.']]]],
    ['"I think that it likes you"',[['rel','ash',3],['say','ash',['Well. Good. Somebody ought to. (And {he} put{s} {his} hand up flat on the glass, for a moment, before {he} go{es}.)']]]]]],
  ['say','',['There is a mark on the inside of the glass, where Ash\'s hand was. It is much bigger. It is exactly the same shape.']]]},

{id:'c10.star',on:'mark',pri:99,at:'cz_e4',if:{rib:[2,99],has:['c02.cellar']},now:1,do:[
  ['say','',['The drawing is at the bottom of the trunk, in brown paper. He has never thrown one away.']],
  ['film','cellar','fire',[
    {p:[1.1,.7,1.9],p2:[.5,.5,1.3],q:[0,.05,-.1],f:38,r:-6,d:8,at:[],pr:[['seal',0,-.1,1.2]],say:'Seven points, inside a ring. It is the same as the one on the cellar floor. In the corner he has written the date, and "Clockmaker. Would not take a sweet. Shaking."'},
    {c:'low',d:8,at:[],pr:[['robe',0,-.5,{yaw:0,bare:1}],['threads',1,-.2,2.2]],say:'"He told me that it was so that he would remember where to stand," says Bosun Tilley. "And his boy sat there on the stool. He was winding that thread round his finger, round and round, as if it was a pet."'},
    {c:'facer',d:8,at:[['van',0,0,-.2]],pr:[['threads',0,0]],wear:{van:'sad'},snd:'joint',say:'"He is the only customer I ever had who said thank you to the chair."'}]],
  ['say','',['You look at the drawing for a while. The seventh point is a bit longer than the others. Somebody had leaned on his arm.']],
  ['give',{gring:1}]]}
]});
