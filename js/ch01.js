/* Chapter one. No ribbons, and then the first one. Somebody who is always there. Somebody who starts on the same day. A rhyme nobody remembers teaching. */
CHAPTER({id:'c01',events:[
{id:'c01.rhyme',on:'town',if:{rib:[0,7]},gap:50,pri:40,do:[
  ['film','meadow','day',[
    {c:'wide',at:[['nell',.2,0,.2],['lead',-1.3,.6,.7],['me',1.6,.9,-.8]],walk:['nell'],snd:'step',say:'A small girl is skipping in the square. She does not look up.'},
    {c:'face',at:[['nell',0,0,.1]],walk:['nell'],d:8,say:'"Seven sat down with a light apiece. Six of them wanted the crying to cease."'},
    {c:'low',at:[['nell',0,0,-.1]],walk:['nell'],d:8,say:'"One brought the ribbon and one brought the knife. One of them wanted it back to life."'},
    {c:'back',at:[['nell',.55,-1.2,0],['me',-.75,.6,PI-.4]],d:8,snd:'whisper',say:'"Seven sat down in the dark for a bet. Eight got up. And it has not gone yet."'}]],
  ['ask','nell',['You are standing on my bit.'],[
    ['"Who taught you that?"',[['say','nell',['Nobody. We all just know it.','My mum knows it. She went white and dropped a pie.']]]],
    ['"Who was the eighth?"',[['say','nell',['It is only a RHYME.','...You are not meant to ask that until you have finished skipping. Now I have to do it again from the start.']]]]]],
  ['say','',['She does it again from the start. {lead} has sat down on your foot, and will not look at the rope.']]]},

{id:'c01.man',on:'road',if:{rib:[0,3],pre:1,has:['c01.rhyme']},gap:70,pri:60,do:[
  ['film','meadow','dusk',[
    {c:'wide',d:7,at:[['van',-.4,-1.6,0],['me',1.1,1.1,PI],['lead',.3,1.3,PI]],say:'There is a man standing in the long grass. It is a windy evening. His coat is not moving.'},
    {c:'low',at:[['van',0,0,0]],snd:'joint',say:'"There you are," he says. He is out of breath, like somebody who has been carried here quickly.'},
    {c:'face',at:[['van',0,0,.12]],say:'"You slept with your feet out of the way again. That is kind. It is a small bed for two."'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'He has not been talking to you.'}]],
  ['ask','man',['Oh. Hello. You as well.'],[
    ['"Do I know you?"',[['say','man',['No. No, I should not think so. I am only here so that you will have seen me.','Later on, when it is worse, you will think, I have seen him before. Then you will be careful. That is what it is for.']]]],
    ['"How do you know about my bed?"',[['say','man',['Do I? What did I say?','(He looks at his own hand. It is waving. He takes hold of it with the other one, and he puts it in his pocket.)']]]]]],
  ['film','meadow','dusk',[
    {c:'back',d:7,at:[['me',-.85,.7,PI-.3],['van',.6,-2.2,PI]],walk:['van'],snd:'joint',say:'He goes away over the grass. He is walking. It takes you a moment to see what is wrong with it.'},
    {c:'low',d:7,at:[['van',0,-.4,PI]],up:{van:.16},walk:['van'],say:'His feet are a hand\'s width off the ground.'}]],
  ['say','',['There is something on the path where he was standing. It is a tonic. It is still warm from somebody\'s pocket.']],['give',{tonic:2}]]},

{id:'c01.stub',on:'room',at:'lab',if:{rib:[0,2],has:['c01.rhyme']},gap:30,pri:50,do:[
  ['say','',['{lead} has its nose under the big cupboard. It backs out, with something black in its mouth, and puts it down on your shoe.','It is the end of a candle. It is as black as a boot all the way through, and there is a tiny goat\'s head pressed into the wax.']],
  ['ask','tansy',['What have you got? Drop it. Drop it, dear.'],[
    ['Give it to her',[['say','tansy',['That is for power cuts.','(She puts it in her pocket. She wipes her hand on her coat, and then she wipes it again.)']]]],
    ['"Why is it black?"',[['say','tansy',['I bought them cheap. They were a job lot. Thirty years ago. Nobody wants a black candle, do they? I got seven for the price of six.','(She has gone on smiling. It is the same smile. It has not moved for some time.)']],['flag','askwax']]]]],
  ['say','tansy',['Off you go, then! Lots of weather. Mind how you go.']]]},

/* ---------- one ribbon ---------- */
{id:'c01.ash',on:'any',if:{rib:[1,99]},now:1,pri:100,do:[
  ['say','',['Somebody is clapping. It is one person. They are doing it slowly, but they seem to mean it.','You turn round. Whoever it is has red hair, a green jacket, a yellow bag, and a ribbon exactly like yours.']],
  ['ask','',['It is...'],[['A young woman, grinning',[['flag','ashis',1]]],['A young man, grinning',[['flag','ashis',2]]],['Somebody your age, grinning',[['flag','ashis',3]]]]],
  ['film','meadow','dawn',[
    {c:'wide',at:[['ash',-1,0,.6],['me',1,.1,-.7],['lead',1.9,-.5,-.6]],talk:['ash'],wear:{ash:'happy'},say:'"First ribbon! Mine fell in a pond. I had to fight a duck for it. So yours counts for more."'},
    {c:'face',at:[['ash',0,0,.1]],talk:['ash'],wear:{ash:'happy'},say:'"Ash Calder. Twenty-four, no fixed address, two monsters and a very good sandwich."'},
    {c:'lead',d:5,at:[['lead',0,0,-.1]],wear:{lead:'happy'},say:'{lead} is looking at the sandwich.'},
    {c:'facer',at:[['ash',0,0,-.1]],talk:['ash'],say:'"I saw your last bout. You moved your feet when it got close. Everybody else looks at the teeth. Who taught you to move your feet?"'}],{song:'town'}],
  ['ask','ash',['Do not say your mother. Everybody says their mother.'],[
    ['"My mother"',[['rel','ash',2],['say','ash',['Ha! All right. Tell her that it is working.']]]],
    ['"Were you watching me?"',[['rel','ash',2],['say','ash',['I was watching your MONSTER. You were in the way of it.','...I was watching you a bit.']]]],
    ['"I have to be going"',[['say','ash',['So do I. Same way, I expect. There is only the one road.']]]]]],
  ['say','ash',['Here is my proposal. Seven ribbons, two of us. Whoever gets there second buys dinner. A proper dinner, with a tablecloth.','I hope that you lose. I am extremely hungry.']],
  ['say','',['{He} give{s} {lead} the crusts. {He} go{es} off down the road without looking back, and then {he} look{s} back.']],
  ['give',{ring:3}],['toast','Ash Calder will turn up at rest houses. Your bag has a Journal now.']]},

{id:'c01.duel',on:'road',if:{rib:[1,99],has:['c01.ash']},gap:160,pri:70,do:[
  ['say','ash',['Stop there! This is an ambush. I have been behind this bush for an hour. I have got a leaf in my ear.','I want to see it up close. The thing you do with your feet.']],
  ['fight',{who:'ash',seed:'ash',types:['Wind','Fire'],count:3,d:0,tier:0},
    [['rel','ash',2],['say','ash',['Right. Yes. That is very annoying.','No, I am not upset. This is my face. Do it again some time. I nearly saw how it works.']],['give',{coins:150,tonic:1}]],
    [['rel','ash',2],['say','ash',['I won. I WON? I had a whole speech for when I lost.','Sit down a minute. You are bleeding on your good shoes. Hold still. There. Now you can be cross with me.']],['give',{tonic:2}]]],
  ['say','',['You share the bush for a while. It is not a very good bush. Neither of you says that it is time to go.']]]},

{id:'c01.door',on:'room',at:['rest','shop'],if:{rib:[1,3],has:['c01.man'],pre:1},gap:110,pri:55,do:[
  ['say','',['Somebody holds the door for you. You say thank you. Then you see who it is.']],
  ['film','gloom','storm',[
    {c:'wide',at:[['van',-.7,0,.4],['me',.9,.2,-.8],['lead',1.7,-.4,-.7]],pr:[['rain'],['umbrella',-.36,.05]],snd:'drone',say:'It has started to rain. He is holding an umbrella over the place where you are about to be.'},
    {c:'face',at:[['van',0,0,.08]],pr:[['rain']],say:'"You were going to forget yours. So it went and got me out of bed."'},
    {c:'facer',at:[['van',0,0,-.1]],pr:[['rain']],wear:{van:'hurt'},say:'"Please. What day is it? I was going to the shop. I think that it was a Tuesday."'},
    {c:'high',d:7,at:[['van',-.6,0,.6],['lead',.7,.2,-1.1]],pr:[['rain'],['umbrella',-.26,.05]],snd:'joint',say:'His arm goes up by itself, and lifts the umbrella a little higher. It is over {lead} now. It has been over {lead} the whole time.'}]],
  ['ask','man',['It does not like it when you get wet.'],[
    ['"WHAT does not like it?"',[['say','man',['(He opens his mouth to tell you. You can see him try. His jaw shuts, quite gently, with a click.)','Lovely weather for it.']]]],
    ['"Do you need help?"',[['flag','kindvane'],['say','man',['Nobody has... yes. Yes, I...','(He looks so surprised. It stays on his face for one whole second.)','No, thank you. I am very well looked after.']]]]]],
  ['say','',['He hands you the umbrella and walks out into the rain. When you turn round, {lead} is sitting very straight, like somebody who has not done anything.']],['give',{revive:1}]]}
]});
