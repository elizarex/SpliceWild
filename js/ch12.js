/* Chapter twelve: a mirror, a ghost train with some passengers too many, and somebody who is always just going round the corner. */
CHAPTER({id:'c12',events:[
{id:'c12.mirror',on:'mark',pri:99,at:'cz_k3',if:{rib:[3,99]},now:1,do:[
  ['say','',['It is a small room with a bed, a table and a kettle. The cloth over the mirror is an old altar cloth. Somebody has pinned it at all four corners, and then in the middle as well.','"I have been told that I am not a coward," says Father Ignace. "I have never been told it by anybody who has seen me look at that cloth."']],
  ['film','cellar','fire',[
    {c:'wide',d:7,at:[['me',-.8,.6,PI],['lead',.7,.9,PI]],pr:[['doorway'],['candles',7,1.6,7,0,-1]],snd:'shut',say:'You take out the pins. There is a mark on the glass, at the height of a tall man\'s forehead. He must have leaned there every night.'},
    {p:[0,1.4,.6],p2:[0,1.5,-.8],q:[0,1.6,-4],f:40,d:8,at:[],pr:[['doorway'],['robe',0,-3.4,{yaw:0,k:1.05}]],say:'Father Holl is in the mirror. He has got the mask on. He puts up both his hands, to take it off, and it does not come.'},
    {c:'low',d:8,at:[],pr:[['guest',0,-3,2.9],['doorway']],snd:'growl',say:'"I did tell it that it could go," he says. "I told it every night. It said that I would have to take my face back first."'}]],
  ['fight',{n:'The Other Side of the Glass',types:['Dark','Magic'],count:3,d:0,tier:1,bio:'gloom',must:1,lost:'It is only a reflection, and it hits exactly as hard as you do. You sit down for a moment. So does it.'},
    [['film','cellar','dawn',[
      {c:'wide',d:8,at:[],pr:[['robe',0,-1,{yaw:0,k:1.05,bare:1}],['candles',7,1.6,0,0,-1]],say:'The mask is on the floor, on your side. There is an old man in the mirror with a very tired, very ordinary face. He looks at it. He touches his own nose.'},
      {black:1,d:5,snd:'chime',say:'"Oh, that is better," says Father Holl. And somebody blows out the candle.'}]],
     ['say','Father Ignace Sorrow',['(He puts the kettle on. It takes him three goes.)','He left it on the stove, you know, the day that he went. The kettle. It was still warm when I got here. I have often thought that he meant to come back.']],
     ['give',{coins:360,revive:1}]]]]},

{id:'c12.train',on:'mark',pri:99,at:'cz_n4',if:{rib:[2,99],has:['c02.cellar']},now:1,do:[
  ['say','',['The car bumps through the doors. It is dark, and it smells of paint and old sugar. A skeleton falls down next to you, and says "sorry".','There are eleven ghosts on the payroll. You have been told to count.']],
  ['film','cellar','night',[
    {c:'wide',d:7,at:[['me',-.4,1.3,PI],['lead',.5,1.4,PI]],pr:[['robe',-2.2,-1.8,{c:[.7,.72,.8],bare:1}],['robe',2.1,-2.2,{c:[.7,.72,.8],bare:1}]],snd:'squeak',say:'Nine. Ten. There is one with no head, who waves. Eleven.'},
    {p:[0,1.2,1.4],p2:[0,1.2,.2],q:[0,1.1,-3],f:46,d:8,at:[],pr:[['seven',3]],snd:'drone',say:'Then you go round the last bend, and there are seven more. They are in goat masks, and they are sitting in the car in front of yours.'},
    {p:[.4,1.2,.6],p2:[.2,1.1,-.6],q:[-.2,.95,-3],f:34,d:9,at:[],pr:[['robe',-.5,-3,{yaw:PI}],['robe',.4,-3,{yaw:PI,gloves:1,k:.88}]],say:'They do not turn round. They are thirty years ago. The big one at the end is crying, and the small one next to him has got hold of his hand. She has red gloves on.'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],say:'{lead} leans right out over the front of the car. It holds its paw out to the one in the red gloves. It cannot quite reach.'}]],
  ['say','',['And then there are doors, and daylight, and a man selling onions.','"Well?" says Madame Fay. "How many?"','You tell her. She writes it down in the wages book.']],
  ['give',{coins:220,ring:3}]]},

{id:'c12.corner',on:'mark',pri:99,at:'cz_n3',if:{rib:[4,99]},now:1,do:[
  ['say','',['It is late. They have turned off everything on the pier except for one string of bulbs.','There is somebody in front of you. She is about seven. She has a nightdress on, and no shoes. There is snow on the planks, but only where she has been standing.']],
  ['film','reef','moon',[
    {c:'back',d:8,at:[['me',-.6,1,PI],['lead',.6,1.2,PI]],pr:[['wall']],snd:'step',say:'"Hello?" you say. She is just going round the corner. She is always just going round the corner.'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],wear:{lead:'shock'},say:'{lead} makes a sound that you have never heard before. It is a very small sound. It runs.'},
    {c:'wide',d:8,at:[['lead',0,-.6,PI]],pr:[['wall'],['wax',.5,1]],snd:'chime',say:'When you get there, {lead} is on its own. It is sitting up very straight, like a dog that has been told to wait. There is a balloon tied to its wrist. It is blue.'},
    {black:1,d:6,snd:'heart',say:'"Not yet," says somebody, a long way along the beach. "But soon. I asked."'}],{song:'lullaby'}],
  ['ask','',['{lead} will not let go of the string.'],[
    ['"Who was that?"',[['say','',['It does not know. It shows you that it does not know. It holds up both of its paws, and they are empty, and it looks at them for a long time.']]]],
    ['"Come on. Let us take it to Jonty"',[['say','',['It walks all the way back along the pier on its hind legs, so that the balloon will not touch the ground.']]]]]],
  ['give',{gring:2}]]}
]});
