/* Chapter two. Two ribbons, three ribbons. A cellar, a fire on the hill, and the thing in the road. */
CHAPTER({id:'c02',events:[
{id:'c02.cellar',on:'town',if:{rib:[2,99],has:['c01.rhyme']},gap:110,pri:60,do:[
  ['say','ilse',['You, with the monster. Do you mind the dark? Good. My photographer does. He is in a tree.','They were digging a drain behind the old bakehouse, and the floor went. There is a room down there that is not on any plan. I would like a witness who does not work for me.']],
  ['ask','',['There is a hole, with a ladder in it. Cold air is coming up, in and out, as if the place was asleep.'],[['Climb down',[]],['Send {lead} first',[['say','',['{lead} looks at the hole. {lead} looks at you.','You climb down.']]]]]],
  ['film','cellar','lamp',[
    {c:'high',d:8,at:[['me',0,1.5,PI],['lead',.8,1.7,PI]],pr:[['chairs',7,2,-1]],snd:'drone',say:'Seven chairs, in a ring, all facing in. The dust on the seats is thirty years deep.'},
    {p:[1.6,.7,2.6],p2:[.6,.5,1.6],q:[0,.1,-.3],f:40,r:-8,d:8,at:[],pr:[['chairs',7,2,-1],['seal',0,-.3,1.5]],say:'You blow on the floor. Somebody has painted it. There is a star with seven points, and a pair of horns.'},
    {c:'low',d:7,at:[['lead',0,.2,.1]],pr:[['seal',0,-.3,1.5]],wear:{lead:'shock'},say:'{lead} will not step over the line.'},
    {p:[.3,1.3,1.8],p2:[.2,1.2,.9],q:[0,.9,-2.6],f:36,r:6,d:8,at:[],pr:[['chair',0,-2.5,0,{c:[.2,.13,.1]}]],snd:'whisper',say:'And there is an eighth chair, against the wall. It is bigger. There is no dust on that one at all.'}]],
  ['say','ilse',['Well. That is not a drain.','My grandmother used to talk about them. The Kindly Company. That is what they called themselves. Everybody else called them the devil-worshippers, and crossed over.','She said that they were only sad. She said that was the frightening part. Seven sad people, a goat\'s face each, and a book that one of them wrote. They did it on one night, and then none of them ever spoke to the others again.']],
  ['ask','ilse',['What do you suppose they were asking for?'],[
    ['"Somebody back"',[['say','ilse',['Yes. That is what I thought, too. I was rather hoping that you would say "gold".']]]],
    ['"I do not want to know"',[['say','ilse',['Very sensible. I shall put you down as "a bystander".']]]]]],
  ['say','',['You go up the ladder faster than you came down it.','Behind you, in the dark, a chair creaks, the way that a chair does when somebody gets up.']],
  ['give',{coins:250}]]},

{id:'c02.fire',on:'road',if:{rib:[2,99],has:['c01.duel']},gap:150,pri:65,do:[
  ['say','',['There is a fire on the hill, and somebody beside it is burning some toast. You would know that hair anywhere.']],
  ['film','gloom','fire',[
    {c:'wide',at:[['ash',-1.05,0,.9],['me',1.05,0,-.9],['lead',.55,-1.1,-.3]],pr:[['fire',0,.1]],say:'"Sit down. There is toast. It is mostly toast. Parts of it are a kind of coal."'},
    {c:'face',at:[['ash',0,0,.25]],talk:['ash'],pr:[['fire',.9,.9]],say:'"Can I tell you something odd? You are not allowed to be nice about it."'},
    {c:'facer',d:8,at:[['ash',0,0,-.2]],talk:['ash'],say:'"I do not dream. I never have. Not once. I lie down, and then it is morning. I did not know that other people did it until I was nine."'},
    {c:'lead',d:6,at:[['lead',0,0,.1]],say:'{lead} has stopped chewing.'},
    {c:'back',d:8,at:[['ash',-.45,.6,PI],['me',.45,.6,PI],['lead',1.2,.2,PI]],pr:[['fire',0,-1]],say:'"Mum used to come and look at me in the night, to check. She never said what she was checking for."'}],{song:'lullaby'}],
  ['ask','ash',['Go on. Your turn. What are you afraid of? Do not say spiders. Some of my best friends are spiders.'],[
    ['"That it will not know me, one day"',[['rel','ash',3],['say','ash',['(Nobody says anything for a bit. {He} look{s} at {lead}, and then at you.)','Then I will come and introduce you.']]]],
    ['"That I am only good at this because of it"',[['rel','ash',3],['say','ash',['I have fought you. It was not the monster that moved its feet.']]]],
    ['"Your cooking"',[['rel','ash',2],['say','ash',['I WALKED into that. I walked right into it, and I had the toast in my hand.']]]]]],
  ['say','',['It gets late. {He} fall{s} asleep in the middle of a word.','You are the only one awake when the monsters lift their heads, both of them, at once. They are not looking at the dark. They are looking at Ash. They look for a long time, the way that they look at each other.']],
  ['heal']]},

{id:'c02.road',on:'road',if:{rib:[2,3],has:['c01.door'],pre:1},gap:150,pri:62,do:[
  ['film','gloom','storm',[
    {c:'wide',d:6,at:[['me',.4,.6,PI],['lead',1.1,.9,PI]],pr:[['guest',0,-3.2,2.6]],snd:'growl',say:'There is something in the road. It has been standing there longer than the road has.'},
    {p:[.5,2.2,.8],p2:[.3,2.4,-.2],q:[0,2.4,-3],f:36,r:10,d:6,at:[],pr:[['guest',0,-3.2,2.6]],snd:'drone',say:'It has seen you.'},
    {c:'low',d:6,at:[['van',0,0,PI]],pr:[['threads',0,0]],snd:'stab',say:'And then there is a black coat in the way.'},
    {c:'facer',at:[['van',0,0,-.1]],wear:{van:'shock'},say:'"I do not want to," says the man. "I do not want to, it is ENORMOUS." His arms come up, and make themselves into fists.'}]],
  ['fight',{n:'The Eighth Guest',types:['Dark','Magic'],count:3,d:1,tier:1,bio:'gloom',must:1,lost:'It leans down to look at you. Somebody is pulling you backwards, by the collar, and saying sorry over and over.'},
    [['film','gloom','storm',[
      {c:'wide',d:7,low:['van'],at:[['van',-.7,.1,.6],['me',.8,.3,-.7],['lead',1.6,-.2,-.6]],say:'It goes out, like a lamp. There is only a road, and a man standing in it with his fists still up, shaking.'},
      {c:'face',at:[['van',0,0,.1]],wear:{van:'hurt'},say:'"I was so brave. Did you see? I was not even slightly brave. It just would not let me run."'},
      {c:'facer',d:8,at:[['van',0,0,-.1]],say:'"I think that something loves you very much," he says. "I think that it is going to be a terrible thing."'}]],
     ['say','',['You help him to stand up. He weighs almost nothing. For a second there is a red thread on his cuff, and you go to pick it off, the way you would for anybody.','{lead} barks. You have never heard it bark before. When you look back there is no thread, and there is no man.']],
     ['give',{gring:1,revive:1,coins:200}]]]]},

/* ---------- three ribbons ---------- */
{id:'c02.letter',on:'any',if:{rib:[3,99],has:['c02.fire']},gap:130,pri:68,do:[
  ['say','ash',['You. Good. I need somebody to be sensible at me.','It is a letter from my mother. She has heard where I am going with these ribbons. She wants me to stop.']],
  ['say','',['It is one line, in blue ink. "Do not go under the dome, my love. They will know what you are."','You read it twice. Ash is watching you do it.']],
  ['ask','ash',['What I AM. I am a person with a bag. What does she mean, what I am?'],[
    ['"You are my favourite rival"',[['rel','ash',3],['say','ash',['I am your only rival.','(But {his} ears have gone the same colour as {his} hair.)']]]],
    ['"Go home and ask her"',[['rel','ash',1],['say','ash',['She will put the kettle on, and she will talk about the garden. I have been asking her since I was nine.']]]],
    ['"We will find out. Both of us"',[['rel','ash',3],['say','ash',['Both of us.','Say that again some time when I am not busy being upset. I want to hear it properly.']]]]]],
  ['fight',{who:'ash',seed:'ash',types:['Wind','Fire'],count:3,d:1,tier:1},
    [['say','ash',['Better. I always think better when I have been hit with something.','Go on, take the money. I bet against myself. I am a terrible gambler and a worse liar.']],['give',{coins:320}]],
    [['say','ash',['Did you let me win? You had better not have let me win.','...Thank you for the fight. I feel like a person again. With a bag.']],['give',{tonic:3}]]]]},

{id:'c02.roof',on:'sleep',if:{rib:[3,99],has:['c02.letter']},gap:20,now:1,pri:80,do:[
  ['say','',['There is a knock on the window. You are on the second floor.']],
  ['film','gloom','moon',[
    {c:'back',d:8,at:[['ash',-.5,.4,PI],['me',.5,.4,PI],['lead',1.25,.1,PI]],pr:[['roof']],say:'The whole town is asleep under you. Every monster in it is lying the same way round. You have both noticed. Neither of you brings it up.'},
    {c:'face',at:[['ash',0,0,.3]],talk:['ash'],pr:[['roof']],say:'"I had a thing I was going to say. I practised it on a horse. It went very well with the horse."'},
    {c:'facer',d:8,at:[['ash',0,0,-.25]],talk:['ash'],pr:[['roof']],say:'"I save things up for you. All day. I saw a dog in a cart, and I thought, oh, they would like that. And then I was sad about a DOG in a CART."'}],{song:'lullaby'}],
  ['ask','ash',['So. That is the thing. I would like to know what you think of the thing.'],[
    ['Take {his} hand',[['flag','ashlove',1],['rel','ash',5],
      ['film','gloom','moon',[
        {p:[0,1.35,2.2],p2:[0,1.3,1.5],q:[0,1.12,0],f:30,d:7,at:[['ash',-.27,0,PI/2],['me',.27,0,-PI/2]],wear:{ash:'happy'},pr:[['roof']],say:'"Your hand is freezing," says Ash. "No. Leave it there."'},
        {c:'high',d:7,at:[['ash',-.27,0,PI/2],['me',.27,0,-PI/2],['lead',1.1,.5,-1.6]],pr:[['roof']],say:'{lead} turns round, very politely, and looks at a chimney.'},
        {black:1,d:4,snd:'heart',say:'You miss the first kiss by about an inch. The second one is better.'}],{song:'lullaby'}],
      ['say','ash',['I am still going to beat you. I want that to be clear. I am going to beat you, and then I am going to buy you dinner.']]]],
    ['"You are the best friend I have got"',[['flag','ashlove',2],['rel','ash',3],['say','ash',['(It takes {him} a moment. Then {he} breathe{s} out, and {he} smile{s}, and it is a real one.)','That is a good thing to be. I have not been one before. What do they get? Is there a hat?']]]],
    ['"Ask me again when this is over"',[['flag','ashlove',3],['rel','ash',2],['say','ash',['When this is over. All right. I can wait. I am very good at it. I once waited behind a bush for an hour.']]]]]],
  ['say','',['You both stay up there until the lamplighter comes. He pretends that he has not seen you.']],['heal']]}
]});
