/* Chapter four. Four ribbons and up. The sky has started to go. What do you tell somebody who does not know what they are? */
CHAPTER({id:'c04',events:[
{id:'c04.list',on:'any',if:{rib:[4,99],has:['c03.rite','c02.letter']},gap:120,pri:70,do:[
  ['say','ash',['I have been looking for you all day. Something is wrong with the sky. Something is wrong with everybody.','My two will not come near me. They sit across the room and they stare. They look at me as if I was... they look at me the way that they look at each other.']],
  ['ask','ash',['You know something. You have got the face on. What is it?'],[
    ['Tell {him} the truth',[['flag','truth',1],['rel','ash',4],
      ['film','gloom','dusk',[
        {c:'wide',d:7,at:[['ash',-.8,0,.7],['me',.8,.1,-.8]],pr:[['candles',1,0,1,0,.5]],say:'You tell {him}. You do it badly. You tell {him} about the candle, and the basket, and the knock at the door.'},
        {c:'face',d:8,at:[['ash',0,0,.1]],wear:{ash:'hurt'},say:'"I do not dream," says Ash, slowly. "I do not dream. Because I..."'},
        {c:'facer',d:8,at:[['ash',0,0,-.2]],wear:{ash:'hurt'},snd:'heart',say:'"She wanted there to be somebody," {he} say{s}. "And then there was. And she got up in the night to see if I was still there."'}]],
      ['ask','ash',['What does that make me?'],[
        ['"Somebody she wanted very much"',[['rel','ash',3],['say','ash',['(It is some time before {he} can say anything at all.)','You are not supposed to be nice about it. I told you that. On the hill.']]]],
        ['"Twenty-four, no fixed address, and a very good sandwich"',[['rel','ash',4],['say','',['{He} laugh{s}. It turns into the other thing halfway through, and then it turns back.']],['say','ash',['You remembered the sandwich.']]]]]]]],
    ['"It is nothing. You look tired"',[['flag','truth',2],['say','ash',['Right.','(It is a very small word. {He} pick{s} up {his} bag.)','You move your feet when you are lying, too. Did you know that? I will see you out there.']],['rel','ash',-3]]]]],
  ['say','',['Overhead, something that is not a cloud goes across the sun.']]]},

{id:'c04.back',on:'road',if:{rib:[4,99],has:['c04.list']},gap:260,pri:68,do:[
  ['film','badlands','storm',[
    {c:'wide',d:7,at:[['ash',-.9,-1.2,.3],['me',.9,1.1,PI+.5],['lead',1.7,.8,PI+.4]],pr:[['guest',-2.6,-2.6,1.9],['guest',-.6,-3.3,2.3],['guest',1,-2.9,2],['guest',-3.3,-1,1.6]],snd:'growl',say:'You hear it before you see it. There are a great many of them, and they have somebody in the middle.'},
    {c:'low',d:7,at:[['ash',0,0,.1]],pr:[['guest',-1.8,-3.2,2.2],['guest',1.9,-3.5,2.5]],say:'Ash is standing quite still. They are not biting. They are sniffing at {him}. They are trying to work out which side {he} {is} on.'},
    {c:'face',d:7,at:[['ash',0,0,-.1]],wear:{ash:'shock'},say:'"I think that they want me to go with them," {he} say{s}. "It is all right. They are only cold."'}]],
  ['fight',{n:'The Ones Who Got In',types:['Dark','Mental'],count:3,d:1,tier:2,bio:'badlands',must:1,lost:'You cannot get to {him}. You can see {his} yellow bag. You can see it getting further away.'},
    [['film','badlands','dusk',[
      {c:'wide',d:7,at:[['ash',-.5,0,.9],['me',.5,0,-.9],['lead',1.4,-.4,-.7]],say:'They go. They look back at Ash as they go, the way that people look back at a warm window.'},
      {c:'face',d:8,at:[['ash',0,0,.1]],talk:['ash'],say:'"You came and got me," says Ash. "I was one of them, and you came and got me."'}],{song:'lullaby'}],
     ['ask','ash',['Why?'],[
       ['"You owe me a dinner"',[['rel','ash',4],['say','ash',['With a tablecloth.','(And {he} put{s} {his} forehead down on your shoulder, and {he} stay{s} there until your arm goes to sleep.)']]]],
       ['"I would do it for {lead}. I would do it for you"',[['rel','ash',4],['say','ash',['That is the nicest thing that anybody has ever said to me. It is also slightly insulting. I am keeping both parts.']]]]]],
     ['say','ash',['Whatever they put under that dome, my mother helped to put it there. So I am coming with you. All the way up.','You can still go first. I like to see where you put your feet.']],['give',{coins:700,gring:2,catalyst:1}]]]]}
]});
