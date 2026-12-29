/* Chapter forty: Old Thunder. The mill in Anvildell. Started from anvildell.js. */
CHAPTER({id:'c40',events:[
{id:'c40.grist',on:'mark',pri:99,at:'av_grist',if:{},now:1,do:[
  ['say','Maud Grist',['Mind the flour, chick. No. Do not touch the flour. Look at it. What color would you say that was?','It ought to be white. Four hundred years, it has been white. Since the spring it comes out grey, and it smells of candles.']],
  ['ask','Maud Grist',['Look out of that window. The river goes south. The wheel ought to go with it. Tell me which way it is going.'],[
    ['"It is going backwards"',[['say','Maud Grist',['It is going backwards. Thank you. My sister says that it is my eyes.']]]],
    ['"Perhaps the river is wrong"',[['say','Maud Grist',['Ha! I thought of that. I went out and shouted at it. It is still going south.']]]]]],
  ['say','Maud Grist',['It only does it at night. Then it did it at dusk. Now it does it at dinner. And there is somebody down in the pit. I hear them, going round and round, counting.','I have got a customer. Seven sacks a week, and always paid. A company. "Kindly", it says on the bill. I never once saw them eat a loaf.','You have got a thing with teeth and I have got a ladle. Would you go down and ask them to stop?']]]},
{id:'c40.pit',on:'mark',pri:99,at:'av_pit',if:{has:['c40.grist']},now:1,do:[
  ['say','',['It is cold down here. The wheel goes past, and past, and past. Every time that a paddle comes up out of the water, somebody says a number.','They only say one to seven. Then there is a gap, as long as a number. Then they start again.']],
  ['film','cellar','lamp',[
    {c:'low',d:8,at:[['lead',0,0,.2]],pr:[['candles',7,1.7,7]],snd:'drone',say:'There are seven candles on the edge of the pit. They have burned in a ring. The wax has run up the wall.'},
    {c:'lead',d:7,at:[['lead',0,0,.2]],wear:{lead:'shut'},snd:'whisper',say:'{lead} is not looking at the candles. {lead} is looking at the gap in the ring, where an eighth one would go, and it is wagging its tail.'}]],
  ['say','Somebody in grey',['You are early. We are the night shift. We are only turning it back.','He said that if it went round enough times the wrong way, it would be that winter again. We are at thirty years. We are so nearly there.']],
  ['ask','Somebody in grey',['Please do not stop it. Somebody is waiting at the other end.'],[
    ['"It does not go back. It only grinds"',[['say','Somebody in grey',['...Then what is it that we have been grinding?']]]],
    ['"Who is waiting?"',[['say','Somebody in grey',['You are. Were. It is very hard to say it in order.']]]]]],
  ['fight',{n:'The Night Shift',types:['Dark','Water'],look:'av_night',count:3,d:1,tier:1},[
    ['snd','boom'],['say','',['The great wheel groans, and stops. For one breath the whole river leans on it. Then it lets go, and turns the other way. The right way.','There is nobody in the pit. There are seven grey coats on the floor, and they are full of flour.']],['give',{coins:260,ring:1}]],[
    ['say','',['You wake up on the meal floor with a sack under your head. Maud is standing over you with the ladle. "Again," she says. "When you have had some soup."']]]]]},
{id:'c40.sack',on:'mark',pri:99,at:'av_sack',if:{has:['c40.pit']},now:1,do:[
  ['say','',['Seven sacks on seven crates. And one in the corner, by itself, tied with red thread.','The label is in a very neat hand. "For the one that eats at your table. It was always hungry in the mornings."','It does not say whose table. There is a ring in the wood where somebody has put a mug down, about as high as you are. And a dent beside it, a good deal higher.']],
  ['ask','',['{lead} has put its nose against the sack.'],[
    ['Open it',[['say','',['It is not flour. It is oats. They are quite fresh. {lead} eats a mouthful, very gently, and then stops, and leaves the rest. It pushes the sack back into the corner with its head.','It is saving it for somebody.']],['flag','av_oats',1]]],
    ['Leave it tied',[['say','',['You leave it. When you look back from the stairs, {lead} is sitting next to it, up very straight, like something guarding a door.']],['flag','av_oats',2]]]]]]},
{id:'c40.end',on:'mark',pri:99,at:'av_end',if:{has:['c40.sack']},now:1,do:[
  ['say','Maud Grist',['White! Look at it! White as a goose! I have had both hands in it. I have got it in my HAIR.','I wrote to that Company to say that I would not be taking their order. The letter came back. No such address. No such street. It had been opened, though. Somebody had put a little tick at the bottom.']],
  ['ask','Maud Grist',['I cannot pay you what that was worth. But my Harold left me a thing with two wheels, and I am eighty-two, and the last time I rode it, I went into the river.'],[
    ['"I would love it"',[['say','Maud Grist',['It is called a Vesp-Arse. I did not name it. Hold on with your knees.']]]],
    ['"What happened to Harold?"',[['say','Maud Grist',['Same river, chick. Same corner. Do slow down for it.']]]]]],
  ['give',{coins:200}]]}
]});
