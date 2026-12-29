/* Chapter three. The Kindly Company: six candles hidden at the places people go to look at a view, one at a time and in this order, whichever landmarks you happen to visit.
   Each belonged to one of the seven, and each still has something in it. Then a night's sleep, and what they saw. */
CHAPTER({id:'c03',events:[
{id:'c03.k1',on:'mark',if:{rib:[1,99],has:['c01.rhyme']},now:1,do:[
  ['say','',['There is a gap behind the stone, about as wide as a hand. Somebody has pushed a black candle into it, as far as it would go.','A name is scratched down the side with a pin. "Dr. Isidore Finch."','You did not bring any matches. It lights anyway.']],
  ['film','cellar','rite',[
    {p:[.5,.6,1.5],p2:[.3,.45,1],q:[0,.25,0],f:36,d:8,at:[],pr:[['candles',1,0,1]],snd:'whisper',say:'"I was a young doctor," says somebody. It is only a flame. "There was a child who could not get warm. I wrote down COLD, and I sent the bill."'},
    {c:'low',d:8,at:[],pr:[['robe',0,-.4,{yaw:0}],['candles',1,.0,1,0,.7]],say:'"Twenty years later somebody came to me with a book, and asked if I would like to have done it differently. I put on the face. I was glad that nobody could see mine."'}]],
  ['say','',['The wax runs down, and it does not stop running. It gets up.']],
  ['fight',{n:'What the Doctor Wrote',types:['Dark','Water'],count:2,d:-1,tier:0,bio:'gloom',must:1,lost:'It is so cold. You could just close your eyes for a minute. {lead} bites you, quite hard.'},
    [['say','',['The candle goes out. It is only a stub now, and you can pick it up.','Seven sat down. This is the first of them.']],['give',{coins:200,gring:1}],['toast','One candle of seven. The others will be at other landmarks.']]]]},

{id:'c03.k2',on:'mark',if:{rib:[1,99],has:['c03.k1']},now:1,do:[
  ['say','',['You know where to look, this time. It is under a loose slab, wrapped in a napkin.','"Nan Crust. Bakehouse."','It lights as soon as you touch the wick.']],
  ['film','cellar','rite',[
    {c:'face',d:8,at:[],pr:[['robe',0,-.2,{yaw:.1,k:.92}],['candles',1,0,1,0,.7]],say:'"My boy went out for flour in the snow. I left a bun on the step every night, for if he came back hungry."'},
    {c:'wide',d:8,at:[],pr:[['robe',-.8,-.2,{yaw:.6,k:.92}],['chair',.9,0,-.7]],snd:'step',say:'"I asked them for one boy. After that night there was somebody on the step every evening. A different one each time. None of them was him. They were all so hungry."'}]],
  ['say','',['So she had gone on baking. What else would you do?','There is a sound like somebody sitting down to a table.']],
  ['fight',{n:'Whoever Turned Up',types:['Normie','Dark'],count:3,d:-1,tier:0,bio:'gloom',must:1,lost:'They are not cruel about it. They are only starving.'},
    [['say','',['You have half a bun in your bag. You put it down on the slab. When you look again, it has gone, and the candle is out.']],['give',{coins:240,tonic:2}]]]]},

{id:'c03.k3',on:'mark',if:{rib:[2,99],has:['c03.k2']},now:1,do:[
  ['say','',['The third one has been tied to a branch, too high for anybody to have reached. {lead} fetches it.','"Abel Roe. Ferryman."']],
  ['film','reef','sea',[
    {c:'low',d:8,at:[],pr:[['robe',0,-.4,{yaw:0,k:1.06}],['candles',1,0,1,0,.7]],say:'"I had the one brother. I had the one boat. I could only get to one of them."'},
    {c:'wide',d:8,at:[],pr:[['robe',0,-.2,{yaw:PI,k:1.06}],['guest',0,-3.6,2.7]],snd:'drone',say:'"What came up out of the water had his coat on. It called me by the right name. I rowed home, and I have never once looked over the side since."'}]],
  ['fight',{n:'The Brother\'s Coat',types:['Water','Dark'],count:3,d:0,tier:1,bio:'reef',must:1,lost:'The water is up to your chin. There is no water here. You are lying on your back on a dry hill, holding your breath.'},
    [['say','',['There is a coat on the ground, and nobody in it. It is thirty years old, and it is wringing wet.','You fold it up. It seems like the thing to do.']],['give',{coins:320,revive:1}]]]]},

{id:'c03.k4',on:'mark',if:{rib:[2,99],has:['c03.k3']},now:1,do:[
  ['say','',['This one was never hidden very well. It is standing in plain sight, as though somebody had wanted it to be found.','You turn it round to read the name. You read it again.','"Corbin Vane. Clockmaker."']],
  ['film','cellar','rite',[
    {c:'low',d:8,at:[],pr:[['robe',0,-.4,{yaw:0}],['candles',1,0,1,0,.7]],snd:'joint',f:40,say:'"I asked for my wife. I have a son, you see. He is six. He had stopped talking. I thought, if he could only see her walk in."'},
    {c:'wide',d:9,at:[],pr:[['robe',-.9,.1,{yaw:.9}],['threads',.9,-.6],['chair',.9,-.6]],say:'"She did walk in. She laid the table. Her hands went up and down so nicely. Cassius laughed. He was the first to see that there were strings."'},
    {c:'high',d:9,at:[],pr:[['threads',0,-.4,3.4],['chair',0,-.4]],say:'"I cut them. I had to. But he had held on to one. He held on to it for years. He used to say that it was still warm."'}]],
  ['fight',{n:'The Clockmaker\'s Wife',types:['Metal','Mental'],count:3,d:0,tier:1,bio:'gloom',must:1,lost:'She picks you up. She sits you at the table. She puts the spoon into your hand, and closes your fingers round it one at a time.'},
    [['flag','vanedad'],['say','',['It winds down. The last thing to stop is one hand. It goes on patting the air, at about the height of a small boy\'s head.','{lead} has not come out from behind your legs. It is looking at the threads. It looks the way it does when it has broken something, and you have not found it yet.']],['give',{coins:360,gring:1}]]]]},

{id:'c03.k5',on:'mark',if:{rib:[3,99],has:['c03.k4']},now:1,do:[
  ['say','',['Somebody has scraped at the name on this one until it was nearly gone. You have to tilt it to the light.','"Ines Calder."']],
  ['film','cellar','rite',[
    {c:'facer',d:8,at:[],pr:[['robe',0,-.2,{yaw:-.1,k:.95}],['candles',1,0,1,0,.7]],say:'"Everybody else wanted somebody back. I had nobody to want back. That was what was wrong with me. I only wanted there to be somebody."'},
    {c:'high',d:9,at:[],pr:[['robe',-.4,0,{yaw:.5,k:.95}],['candles',7,1.5,7]],snd:'chime',say:'"Mine did not come that night. I thought that it had not heard me. Then, six winters later, there was a knock. There was a basket. There was so much red hair."'}]],
  ['say','',['There is nothing in this candle that wants to fight you. It burns down quietly, and it is warm.','You ought to tell Ash. You think about how you would say it. You think about it for quite a long time.']],
  ['ask','',['What will you do with the candle?'],[
    ['Keep it for Ash',[['flag','toldash',1],['say','',['You wrap it up carefully. You will find the right moment. There must be one.']]]],
    ['Put it back',[['flag','toldash',2],['say','',['You put it back behind the stone. {lead} watches you do it. "Not everything has to be found," you say. {lead} does not look convinced.']]]]]],
  ['give',{catalyst:1,coins:200}]]},

{id:'c03.k6',on:'mark',if:{rib:[3,99],has:['c03.k5']},now:1,do:[
  ['say','',['The sixth one is burning already.','"Father Emeric Holl," it says. Then, underneath, in the same hand, a good deal later: "not any more."']],
  ['film','cellar','rite',[
    {c:'low',d:8,at:[],pr:[['robe',0,-.4,{yaw:0,k:1.04}],['candles',1,0,1,0,.7]],say:'"I had prayed properly for thirty years, and nobody had ever answered. So I thought that I would try the other door."'},
    {c:'wide',d:9,at:[],pr:[['robe',.9,.4,{yaw:-2.5,k:1.04}],['seal',0,-.3,1.6],['guest',0,-3,2.9]],snd:'growl',say:'"I drew the horns because I thought that there ought to be somebody down there with horns. There was not. There was only something very big, and very cold, and it was crying."'},
    {p:[.6,2.3,.4],p2:[.4,2.5,-.6],q:[0,2.5,-3],f:34,r:8,d:9,at:[],pr:[['guest',0,-3,2.9]],say:'"It took the face that we had brought for it. God forgive us. It thought that it was a present."'}]],
  ['fight',{n:'The Face They Brought',types:['Dark','Magic'],count:3,d:1,tier:2,bio:'ember',must:1,lost:'It wears a goat, because somebody once told it to. It does not know how to take it off.'},
    [['say','',['Six candles. You put them in a row on the grass. {lead} counts them, and looks round for the other one.','They are getting warm. You had better not sleep with them under your pillow. You are quite sure that you are going to.']],['give',{coins:500,mutagen:1}],['toast','Six candles. Spend a night at a rest house.']]]]},

/* ---------- what they saw ---------- */
{id:'c03.rite',on:'sleep',if:{rib:[3,99],has:['c03.k6']},now:1,pri:90,do:[
  ['say','',['The soup is good, and the bed is soft. You are asleep before you have both boots off.','You wake up underground.']],
  ['film','cellar','rite',[
    {c:'high',d:8,at:[],pr:[['seal',0,-.4,1.7],['seven',2.4],['candles',7,1.7,7,0,-.4]],snd:'drone',say:'Seven people, seven lights. They have chalked the floor very neatly, because one of them mends clocks.'},
    {p:[1.5,.5,1.5],p2:[.9,.45,1.2],q:[-.2,1,-1.6],f:48,r:-10,d:8,at:[],pr:[['seal',0,-.4,1.7],['seven',2.4,{skip:[0,6]}],['candles',7,1.7,7,0,-.4]],say:'Nobody is chanting. You had expected chanting. They are each saying one name, over and over, quietly, as if they were calling somebody in for supper.'},
    {p:[-.4,1.1,.6],p2:[-.2,1,-.2],q:[-.35,.95,-2.8],f:32,r:5,d:9,at:[],pr:[['seal',0,-.4,1.7],['seven',2.4,{skip:[0,6]}],['candles',7,1.7,7,0,-.4]],snd:'heart',say:'The smallest one has kept some gloves on. They are red. One thumb has been mended, in big wandering stitches.'},
    {p:[1.4,.5,1.5],p2:[1.2,.5,1.4],q:[-.2,1,-1.6],f:48,r:-10,d:6,at:[],pr:[['seal',0,-.4,1.7],['seven',2.4,{skip:[0,6]}],['candles',7,1.7,0,0,-.4]],snd:'shut',lt:[[.02,.005,.01],[.12,.07,.09],[.6,.16,.1],4,18],say:'All seven of the candles go out.'},
    {black:1,d:4,snd:'whisper',say:'"Lin?" says somebody.'},
    {p:[.2,.45,1.7],p2:[.15,.5,1.1],q:[0,1.9,-3],f:56,d:8,at:[],pr:[['seal',0,-.4,1.7],['seven',2.4,{skip:[0,6]}],['doorway'],['guest',0,-4,3.1]],snd:'growl',lt:[[.04,.006,.01],[.16,.08,.1],[.9,.2,.12],5,20],say:'It has to bend down to get into the room. It has a very small voice. It has got every single thing about her wrong.'},
    {p:[.3,1.3,.4],p2:[0,1.4,-1.9],q:[0,1.5,-5],f:50,r:-4,d:9,at:[],pr:[['doorway'],['eyes']],say:'And behind it, all the way down, there are lights. Thousands of them. They are eyes. Somebody has left the door open.'},
    {black:1,d:5,snd:'stab',say:'Six of them ran. One of them stayed where she was, and held out her arms.'}],{song:'curse'}],
  ['say','',['You are awake. It is morning. All six of the candles are burnt down to nothing, and your pillow smells of smoke.','{lead} is sitting on your chest. It is holding on to your shirt.','So that is where they come from. All of them. They are what got in.']],
  ['ask','',['It is waiting to see what you will do.'],[
    ['Put your arms round it',[['say','',['It is shaking. It has been waiting for you to find that out for a very long time.','"I know," you say. "I know. You are a good one. You are my one."']],['flag','heldlead']]],
    ['"Are you one of them?"',[['say','',['It does not nod. It puts its head down on your collarbone, and it goes on holding your shirt.','That is a yes. You move over, so that it can have some of the pillow.']]]]]],
  ['give',{catalyst:1,gring:2}],['heal']]}
]});
