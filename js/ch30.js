/* Chapter thirty. Whose place is this? One short scene for each country, the first time that you have walked about in it for a while.
   Nobody says out loud what these places are. The people in them have noticed something, that is all. */
CHAPTER({id:'c30',events:[
{id:'c30.meadow',on:'mark',at:'bi_meadow',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is an old man on a gate. He is watching the grass, the way that you would watch a kettle.']],
  ['say','An old man on a gate',['I had the scarlet fever, the summer that I was nine. June to September, in the back bedroom. I could hear them all outside. I could not see them, there was a wall in the way.','So I used to lie there and do the field. Every day I did a bit more of it. I put in the oak. I put in a hill, for rolling down.']],
  ['film','meadow','day',[
    {c:'wide',d:7,at:[['me',.5,.4,PI],['lead',1.1,.7,PI]],pr:[['chair',-.6,-.6,.5]],say:'There is a chair in the middle of the field. It is a bedroom chair. It has been there for so long that a daisy has come up through the seat.'},
    {p:[-.2,.7,1.2],p2:[-.4,.6,.5],q:[-.6,.5,-.7],f:38,d:7,at:[],pr:[['chair',-.6,-.6,.5]],say:'"There was no hill here, before," he says. "You can ask anybody. It was turnips."'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} is looking at the hill as if it had met it before.'}]],
  ['ask','An old man on a gate',['It is always about ten past four here. Have you noticed? It is never quite teatime. I never could bear it when they were called in.'],[
    ['"It is a very good hill"',[['say','An old man on a gate',['It is, though I say so myself. I was never well enough to go up it.','Oh, I am all right now. I am all right. I just do not like to put my feet on it. It would be like walking on somebody\'s bed.']]]],
    ['"Come and roll down it, then"',[['say','',['He looks at the hill. He looks at his knees. He gets down off the gate, one leg and then the other.','He goes down it sideways, with his arms in, shouting all the way. He is eighty-one. When he gets to the bottom, he lies there on his back, and does not say anything for a good while.']],['say','An old man on a gate',['It is softer than I made it.']]]]]],
  ['give',{coins:80,tonic:1}]]},

{id:'c30.marsh',on:'mark',at:'bi_marsh',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a woman out on the boards, wringing out a handkerchief. She does it very well. She hangs it on a reed, next to some others. There are about forty.']],
  ['say','A woman with a line of washing',['Do mind the edge. It comes up without telling you.','My sister Rose lost her boy, the winter before it all began. She never cried. Everybody said how brave it was. She went back to the shop on the Monday. She would say that she had not been sleeping very well, and that her pillow was damp.']],
  ['film','marsh','storm',[
    {c:'wide',d:7,at:[['me',.6,.5,PI],['lead',1.2,.8,PI]],pr:[['rain'],['umbrella',-.7,-.7]],say:'Out in the water there is an umbrella, standing up by itself, open, over nothing at all.'},
    {c:'high',d:8,at:[],pr:[['rain'],['umbrella',-.2,-.4],['chair',-.2,-.5,0]],snd:'drone',say:'No. There is a chair underneath it. It is a small one. The rain comes down all round it, and does not touch it.'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],pr:[['rain']],say:'{lead} has stopped shaking itself dry. It seems to have decided that it would be bad manners.'}]],
  ['say','A woman with a line of washing',['This was the car park of a garden centre. I am not joking, love. It was tarmac. Then one morning it was up to my shins, and it was WARM.','She never said a word about it. But she comes and stands here, some evenings. She always brings her own handkerchief, and it is always dry.']],
  ['ask','A woman with a line of washing',['I do not know why I do the washing. Somebody ought to.'],[
    ['Hang one up for her',[['say','',['You hang one on the next reed. The two of you do the rest of the basket. It does not take long, with two.','The rain gets lighter. It does not stop. It looks as if it had only wanted somebody to notice.']]]],
    ['"Did you tell her that you knew?"',[['say','A woman with a line of washing',['No. No, I never did.','(She folds the one that she is holding into four, and then into eight.)','I might walk over there tonight. I might take a cake.']]]]]],
  ['give',{coins:80,tonic:2}]]},

{id:'c30.badlands',on:'mark',at:'bi_badlands',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a table in the middle of nowhere, and a farmer sitting at it. In front of her there is a glass with some water in it. She is not drinking it. She is keeping an eye on it.']],
  ['say','A farmer, at a table',['It is not my farm. People always think that. Mine was over by the coast, and it was as wet as a sponge. I used to lie awake and listen to it rain, and worry that it would stop.','Every night, the same. What if it stopped? I did the cracks in the ground. I did the cows. I was ever so thorough.']],
  ['film','badlands','dusk',[
    {c:'wide',d:8,at:[['me',.5,.6,PI],['lead',1.1,.9,PI]],pr:[['chair',-.7,-.5,.6],['chair',.5,-.9,-.4]],say:'"And then I came round that corner with the cart one day, and here it all was. My drought. I knew it at once. I knew every stone. That one is in the wrong place."'},
    {p:[.2,.4,1.2],p2:[.1,.3,.5],q:[-.3,.2,-1.6],f:42,r:-6,d:7,at:[],pr:[['chair',-.7,-.5,.6]],snd:'creak',say:'The ground is dry all the way down. It looks as though it has been worried at.'},
    {c:'low',d:6,at:[['lead',0,.1,.2]],say:'{lead} puts one foot into one of the cracks. It fits. It takes it out again, quickly, and looks innocent.'}]],
  ['say','A farmer, at a table',['It never did stop raining, on my place. Not once. I need not have bothered.','You do not think about it, do you? Where it all goes, when you have finished lying awake with it. You think that it just goes.']],
  ['ask','A farmer, at a table',['That is the last of it, in the glass. Somebody has to sit with it.'],[
    ['Fill the glass from your bottle',[['say','',['You fill it up to the top. She looks at it for a long time. She drinks half of it, and then she pours the other half on the ground, slowly, in a circle, as if she was putting out a fire.','By the time you have packed up your things, there is something green in the circle. It is about as long as an eyelash.']]]],
    ['Move the stone that is in the wrong place',[['say','',['It takes all three of you. "Left," she says. "Left a bit. There."','You all stand back and look at it. It does not rain. But she lets go of the glass.']]]]]],
  ['give',{coins:120,tonic:1}]]},

{id:'c30.storm',on:'mark',at:'bi_storm',if:{rib:[0,99]},gap:45,pri:50,do:[
  ['say','',['There is a boy sitting under a rock, with a torch and a book. He is about ten. He is counting under his breath. The sky goes bang, and he turns over a page.']],
  ['say','A boy with a torch',['Eleven. It is eleven off. It was seven. It is going away.','Mum says I should not come out here. But it is all right if you know what sort it is. This is the sort where it is about money.']],
  ['film','storm','storm',[
    {c:'wide',d:7,at:[['me',.4,.5,PI],['lead',1,.8,PI]],pr:[['rain'],['chair',-1.3,-1,-.5],['chair',1.5,-1.1,.6]],say:'Out on the flat rock there are two kitchen chairs. They are facing apart. Each time the thunder goes, one of them has moved.'},
    {p:[0,.5,1.7],p2:[0,.45,1.1],q:[0,.6,-1.4],f:50,r:5,d:7,at:[],pr:[['rain'],['wall']],snd:'thunder',say:'"You can hear it better through a wall," he says. "You cannot hear the words. You can hear who is winning. Nobody is ever winning."'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],pr:[['rain']],snd:'boom',say:'{lead} has got behind you, and in front of you, at the same time. It has had practice at this.'}]],
  ['ask','A boy with a torch',['I used to do it in bed. I used to make it be weather. If it is weather then it is not anybody\'s fault.'],[
    ['"It was never your fault"',[['say','A boy with a torch',['(He turns over a page. It is upside down, the book. It has been the whole time.)','I know. They told me that. They both told me, on different days.','It is nice to hear it from somebody who does not live there, though.']]]],
    ['Sit down, and count with him',[['say','',['You count. Eleven. Fourteen. Twenty. You get to a hundred and six, and there is nothing at the end of it.','He turns off his torch, to save it. It is quite light. One of the chairs has been put back.']]]]]],
  ['say','A boy with a torch',['I am all right now. We have got two houses. One of them has a cat.','I just come and see to it, sometimes. It does not know that it can stop.']],
  ['give',{coins:120,catalyst:1}]]}
]});
