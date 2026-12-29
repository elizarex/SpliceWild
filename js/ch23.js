/* Chapter twenty-three: rooms that go up, and one that goes down. The garage, the roof, the Undermarket and the clock tower. And then all sixteen of them. */
CHAPTER({id:'c23',events:[
/* ---------- the garage ---------- */
{id:'c23.garage',vn:['garage','in'],on:'mark',at:'v_garage',do:[
  ['say','',['There is a bang. There is a lot of black smoke, and somebody comes out of it on a trolley, feet first. They have got a spanner in their teeth.']],
  ['say','Tuppence Rudd',['Mmf. (She takes the spanner out.) That was meant to happen. Not to ME. What have you got? Is it a rattle or a clunk?']],
  ['ask','Tuppence Rudd',['Everybody has got a rattle or a clunk.'],[
    ['"I have not got a bike"',[['say','Tuppence Rudd',['Then you are a walker. I have heard about those. What do you do when you want to get away from yourself?']]]],
    ['"It is more of a purr"',[['say','',['She puts her ear against {lead}. She listens for a long time.']],['say','Tuppence Rudd',['Nothing wrong with that at all. I would give a hundred coins for that.']]]]]],
  ['say','Skid Rudd',['TUPPENCE! Tell them who has got the record!']],
  ['say','Tuppence Rudd',['It is my brother. He has got the record. He has also got a plate in his head. The two are related.']]]},
{id:'c23.garage.pre',vn:['garage','pre'],on:'mark',at:'v_garage',do:[
  ['say','Skid Rudd',['All right. You beat the clock. The clock is not even TRYING. Nobody has beaten me since Cass Vane.']],
  ['ask','Skid Rudd',['You know Cass Vane? Everybody knows Cass Vane.'],[
    ['"What was he like?"',[['say','Skid Rudd',['He was FUNNY. Nobody believes that. He used to do this voice. He would do my sister. She went for him with a wrench. She was laughing.']]]],
    ['"What happened to him?"',[['say','Skid Rudd',['He got good. I do not know how to say it. He was good before. But he was good like a person. And then one day he was good like a thing on a rail.']]]]]],
  ['say','Skid Rudd',['Last race, I was right next to him. I looked over. He was doing two hundred, and his eyes were shut. He was asleep. His hands were doing it.','I have not been able to win a race since. I keep looking to the side. Come on. Hit me. It might shake it loose.']]]},
{id:'c23.garage.post',vn:['garage','post'],on:'mark',at:'v_garage',do:[
  ['say','Skid Rudd',['Ow. Ha! OW. That was brilliant. That was, look, I am all over oil, I do not even know whose.']],
  ['say','',['He is lying on his back, laughing. After a while he is not laughing.']],
  ['say','Skid Rudd',['I should have said something. That day. I should have leaned over, and I should have hit him with something. I just thought: do not wake him up, he will fall off.']],
  ['ask','Tuppence Rudd',['(She has not said anything. She has picked up a rag. She is wiping the same spanner over and over again.)'],[
    ['"You could not have known"',[['say','Tuppence Rudd',['He left his dog here. That last Tuesday. He said, mind Biscuit for an hour, I am only going to the shop.','I did know. I just did not know what it was that I knew.']]]],
    ['"He might still come back"',[['say','Tuppence Rudd',['He had better. I have done his gearbox. I am not charging him. I am going to tell him what I did it with, and he is going to say that it is a disgrace.']]]]]],
  ['say','',['{lead} has gone to sit with its face in the corner. It sometimes does that when somebody has been told off. Nobody has been told off.']]]},
{id:'c23.garage.deep',vn:['garage','deep'],on:'mark',at:'v_garage',do:[
  ['say','Tuppence Rudd',['Shut the door. Skid is at his dinner. I want you to look at something, and tell me that I am tired.','That is his bike. The black one. Every morning, it is clean. I do not clean it. And there is this.']],
  ['film','gloom','moon',[
    {p:[1.2,1,1.8],p2:[.6,.8,1.2],q:[0,.5,0],f:36,d:9,at:[],pr:[['threads',0,-.2,3]],snd:'joint',say:'There is a thread tied round the throttle. It goes up to the handlebar, and it goes over the seat. It does not go to where a rider\'s hands would be.'},
    {c:'low',d:9,at:[['van',0,0,PI]],say:'"You follow it back. Go on. It goes to where a passenger would sit. There is a dent there, in the leather, as if somebody had been sitting very close."'},
    {c:'lead',d:7,at:[['lead',0,-.3,PI]],say:'You look round, to see what {lead} makes of it. {lead} is not listening. It has found a very interesting bolt.'}]],
  ['say','Tuppence Rudd',['So there it is. He was not riding on his own. Something was up there behind him, hanging on for dear life, trying to see where they were going.','I used to be angry with it. But I looked at that dent, and I thought: you were frightened to death, were you not? Whatever you are. Take the glove. I do not like it looking at me.']]]},

/* ---------- the roof ---------- */
{id:'c23.rooftopclub',vn:['rooftopclub','in'],on:'mark',at:'v_rooftopclub',do:[
  ['say','',['You come up out of a stairwell, and the whole city is under you, with all its lights on. Somebody has put a dance floor on top of it. The floor is winking.']],
  ['say','Velvet Static',['Hello, up here! Name? No, do not tell me! Tonight you are somebody else! Who is THAT? Can it dance?']],
  ['ask','',['{lead} is standing on a pink square. The square goes blue. {lead} looks at you.'],[
    ['"It is a very good dancer"',[['say','Velvet Static',['I can SEE that. Look at those hips. Which ones are the hips?']]]],
    ['"It has never tried"',[['say','Velvet Static',['Then this is the best night of its LIFE! No pressure!']]]]]],
  ['say','Velvet Static',['There is one rule. When the light comes on, you be on it. There is another rule, which is about the edge.']]]},
{id:'c23.rooftopclub.pre',vn:['rooftopclub','pre'],on:'mark',at:'v_rooftopclub',do:[
  ['say','',['The dancers have moved back. There is one man left in the middle of the floor, all in white. He is standing completely still, and somehow it is the best dancing that you have seen all night.']],
  ['say','Lorenzo Slide',['Lorenzo Slide. You have heard of me. You have not? That is all right. You are hearing of me now.','I have not slept in thirty years. Do you know why? I had a dream, once, that I danced better than anybody alive. And in the morning it was standing in my kitchen. In MY SHOES.']],
  ['say','Lorenzo Slide',['It was so good. It was so much better than me. So I thought, I will not dream it any better. I will stay up. And I will practise.']]]},
{id:'c23.rooftopclub.post',vn:['rooftopclub','post'],on:'mark',at:'v_rooftopclub',do:[
  ['say','Lorenzo Slide',['(He is on his back, on a yellow square. He is looking at the sky.) That is what it feels like. I had forgotten. It is very comfortable.']],
  ['say','',['One of his monsters comes over, on two feet. It is wearing very old, very small white shoes. It holds out a hand to him.']],
  ['ask','Lorenzo Slide',['Thirty years, it has been asking me to dance. I thought that it was showing me how it is DONE.'],[
    ['"I think that it wants a partner"',[['say','Lorenzo Slide',['With ME? But I am only... I am not...','(He takes the hand. It pulls him up. It lets him lead.)']]]],
    ['"It has got your shoes on"',[['say','Lorenzo Slide',['It has kept them so clean.','(He takes the hand. It pulls him up. They go round, once, very slowly. It treads on his foot. He starts to laugh.)']]]]]],
  ['say','Velvet Static',['I am putting on a SLOW one! Somebody hold on to somebody!']]]},
{id:'c23.rooftopclub.deep',vn:['rooftopclub','deep'],on:'mark',at:'v_rooftopclub',do:[
  ['say','Velvet Static',['Stay a minute. I want to show you the thing. I only show it to people who will not scream.','It is five to three. Watch the floor. Do not watch them, watch their FEET.']],
  ['film','gloom','night',[
    {c:'high',d:9,at:[['me',-.6,.4,PI],['lead',.6,.5,PI]],pr:[['roof']],say:'She turns the music off. Nobody stops. They go on dancing, in the quiet, all of them, with their eyes shut. And slowly, a bit at a time, they all turn round to face the same way.'},
    {c:'back',d:9,at:[['me',-.4,.6,PI],['lead',.5,.6,PI]],pr:[['roof']],say:'You can see the dome from here. It is shining. All of the feet on the roof go one, two, three, four. Then there is a gap. They wait. One, two, three, four.'},
    {c:'lead',d:8,at:[['lead',0,0,.1]],snd:'heart',say:'"It is a waltz with a bit missing," says Velvet. "I have been trying to finish it for years. I have got four hundred records, and there is nothing that goes there."'}]],
  ['say','Velvet Static',['Then I play something loud, and they all wake up, and they buy a drink.','I thought that it was a bad thing. I used to pull the plug out. But look at them. Somebody has asked everybody to dance. All at once. It just does not know the end.']]]},

/* ---------- the Undermarket ---------- */
{id:'c23.undermarket',vn:['undermarket','in'],on:'mark',at:'v_undermarket',do:[
  ['say','',['It is a street with a lid on. There are lamps in it that you do not like to look at for long. A man goes by, carrying a door.']],
  ['say','Mags Underhill',['You want something. Do not tell me. I will tell you. It is small, and you had it, and then you turned round.']],
  ['ask','Mags Underhill',['Am I warm?'],[
    ['"I do not want anything"',[['say','Mags Underhill',['Everybody wants something. If you do not want anything then you are a brick. I sell those. Four coins.']]]],
    ['"How did you know?"',[['say','Mags Underhill',['I say it to everybody. Nobody has ever said no.']]]]]],
  ['say','Mags Underhill',['Two things. You pay what you agree. And when the Landlord comes round, you look at your boots.']]]},
{id:'c23.undermarket.pre',vn:['undermarket','pre'],on:'mark',at:'v_undermarket',do:[
  ['say','',['The lamps go down, one after another, all along the street. Everybody is looking at their boots. {lead} does not have any boots. {lead} looks at yours.']],
  ['say','The Landlord',['Somebody has been buying things for what they are worth. That is no good to me. I take the difference.','It is my ground. It was my father\'s. He dug it. He was digging for something, and he never said what it was. He just went down, and down, and he called it a market so that people would leave him alone.']],
  ['ask','The Landlord',['So. What is it to be? Rent, or a fight?'],[
    ['"What was he digging for?"',[['say','The Landlord',['There was singing. That is what he said. Under the floor. I have never heard it. I have got every lamp in this place lit so that I will not.']]]],
    ['"A fight"',[['say','The Landlord',['Nobody has said that in years. I have got a man who holds my coat, and I do not know where he is.']]]]]]]},
{id:'c23.undermarket.post',vn:['undermarket','post'],on:'mark',at:'v_undermarket',do:[
  ['say','The Landlord',['(He is sitting on a crate. His hat has come off. He is a good deal younger without it.)','Nobody ever hit me before. They all just paid. I thought that they liked me.']],
  ['say','',['It is very quiet, with the lamps out. It is quiet enough to hear it. It is a long way below. It is four lines, and then a gap.']],
  ['ask','The Landlord',['Is that... Is that what he was after? That is a nursery rhyme.'],[
    ['"I know the first verse"',[['say','',['You say it for him. Something at the window. Something at the door. All the way along the street, people have stopped looking at their boots.']],['say','The Landlord',['My dad used to sing me that. I thought that he made it up. He was not digging for treasure. He was trying to get in.']]]],
    ['"It is lonely. That is all"',[['say','The Landlord',['And he heard it. And he thought, somebody ought to go down there. And he got a spade.','All those years. The daft old man. He never told me. He told me that it was GOLD.']]]]]],
  ['say','The Landlord',['Rent is cancelled. Put the lamps back on, somebody. Not all of them.']]]},
{id:'c23.undermarket.deep',vn:['undermarket','deep'],on:'mark',at:'v_undermarket',do:[
  ['say','Mags Underhill',['You are wasted up there. Come in behind. This is not for sale. This is only to show.','People sell me what they do not want any more. Mostly it is hats. This was a winter night, thirty years ago. There was a knock, and there was somebody with a sack.']],
  ['film','cellar','lamp',[
    {c:'wide',d:9,at:[],pr:[['robe',-.6,-.2,{yaw:.5,bare:1,k:1.02}],['candles',7,1.4,0]],say:'"It was a big man in a dog collar, and socks. He tipped it all out. A robe, some candle ends, a big brass thing for drawing circles. I said, what do you want for it? He said, take it."'},
    {c:'face',d:9,at:[],pr:[['robe',0,-.2,{yaw:.1,k:.88,gloves:1,bare:1}]],say:'"And the very next night there was another one. Little, in red gloves. She did not want to sell me anything. She wanted it back. All of it. She said that they had stopped too soon."'},
    {c:'low',d:8,at:[],pr:[['candles',1,0,1]],say:'"I said that I had burned it. I do not know why I said that. It was how nicely she asked."'}]],
  ['say','Mags Underhill',['She bought a jar, instead. She did not haggle. That is how I remember. I said four coins, and she just gave me the four coins, as if she had not got time.','She has been back since. Every so often. Always the one jar. Never for jam. You did not hear it from me, dear. Nobody hears anything from me. It is all second-hand.']]]},

/* ---------- the clock tower ---------- */
{id:'c23.clocktower',vn:['clocktower','in'],on:'mark',at:'v_clocktower',do:[
  ['say','',['It ticks. The floor ticks, and the walls tick, and after a moment you notice that you are breathing in time to it. A cheerful woman with a very large key is oiling a hinge.']],
  ['say','Winnie Tock',['Good morning! It is a quarter past nine! It was a quarter past nine when I got up. You cannot be late for anything up here. It is a wonderful job.']],
  ['ask','Winnie Tock',['Are you looking for the clockmaker? People do.'],[
    ['"Corbin Vane?"',[['say','Winnie Tock',['That is him. He built it, and he built the other seven. All of them stop at the same minute. I asked him what it was, once. He said, "It is as far as I got."']]]],
    ['"I only wanted the view"',[['say','Winnie Tock',['It is a good one! You will have to mend the stairs first. They come undone. He made them like that. He said that if it always worked, nobody would ever come up.']]]]]],
  ['say','',['Above you, a long way up, somebody puts down a plate.','"Mice," says Winnie Tock.']]]},
{id:'c23.clocktower.pre',vn:['clocktower','pre'],on:'mark',at:'v_clocktower',do:[
  ['say','',['The tall cupboard is open. The bolts have been drawn, quite neatly, from the wrong side.','There is a lady standing at the table. She has a plate in each hand. She puts them down. She picks them up. She puts them down. Her hands go so nicely.']],
  ['say','Winnie Tock',['Oh. That is not mice.','He told me not to open that. He said that he had cut all the strings, and it had made no difference. She did not need them any more. She had got the idea.']],
  ['say','',['She has seen {lead}. Her head goes over to one side: tick, tick, tick. She looks at it as if they had met.','She pulls out a chair for you. She does it with a great deal of force.']]]},
{id:'c23.clocktower.post',vn:['clocktower','post'],on:'mark',at:'v_clocktower',do:[
  ['say','',['She runs down. One hand is the last to stop. It pats the air, at about the height of a small boy\'s head.','Winnie Tock picks up the big key. She looks at it, and she looks at you.']],
  ['ask','Winnie Tock',['I could just leave it. It would be the kind thing. Would it?'],[
    ['"Wind her up"',[['say','',['You turn it together. It is very stiff. There is a whirr, and then a tick, and then she lifts her head. She looks at the plates, and she thinks.','She lays the table for four.']]]],
    ['"Tell her that he is grown up now"',[['say','',['Winnie Tock tells her. She bends down to do it, and she speaks up, as you would for somebody\'s gran. "He is thirty-six, dear. He is ever so tall."','You would swear that there is nobody there to hear it. The hand stops. Then it moves. It goes up, and up, until it is patting the air at about the height of a grown man.']]]]]],
  ['say','',['{lead} is under the table. It has one paw over its nose.']]]},
{id:'c23.clocktower.deep',vn:['clocktower','deep'],on:'mark',at:'v_clocktower',do:[
  ['say','Winnie Tock',['Nobody has ever got it all the way up to the top before. Come and see. There is a door. I did not know that there was a door.']],
  ['film','gloom','moon',[
    {c:'back',d:9,at:[['me',-.4,.6,PI],['lead',.5,.6,PI]],pr:[['chair',0,-1.8,0],['threads',0,-1.9,3.4]],say:'It is a very small room, behind the clock face. There is a chair in it, and the light comes through the numbers. Somebody has sat up here, night after night, looking at a window across the street.'},
    {p:[.9,1.2,1.4],p2:[.5,1,.8],q:[0,.7,-.4],f:34,d:9,at:[],pr:[['chair',0,-.5,0]],say:'It has all been scratched on the back of the door. "He talks to it in his sleep. I hear him from here. He says: hold on, I am holding on. There is nothing there. I have looked. There is only the string."'},
    {c:'low',d:9,at:[],pr:[['robe',0,-.4,{yaw:0,bare:1}]],say:'"I could make it stop. I could go across the road, and take it out of his hand. But then there would be a boy with nothing in his hand. So I came up here, and I stopped the clock instead."'}]],
  ['say','',['Under the last line there is a nail, and on the nail there is a small brass key.','And underneath that, much lower down, at about the height of a six-year-old, somebody has drawn a clock. It has got a smile, and it says ten past.']]]},

/* ---------- and all of them together ---------- */
{id:'c23.all',vn:['*','all'],on:'mark',at:'v_any',do:[
  ['say','',['Sixteen doors. You have been through all of them now. That night you empty your bag out on to the bed.','A spoon, a stone, a reel of tape. A wooden hand. The end of a rope.']],
  ['film','gloom','lamp',[
    {c:'high',d:9,at:[['me',-.7,.2,.5],['lead',.7,.2,-.5]],say:'{lead} moves them about with its nose. It puts the spoon next to the jar, and it puts the glove next to the hand. It takes a long time over it. When it has finished, it sits back.'},
    {c:'lead',d:8,at:[['lead',0,0,.1]],say:'It has not made a picture. It has not made a word. It has just put every one of them next to another one.'},
    {c:'wide',d:9,at:[['me',-.6,0,.6],['lead',.5,.1,-.6]],say:'Seven people sat down in the dark, and wanted something, and ever since then the whole island has been full of whoever turned up. Every one of them came to the wrong house. Every one of them stayed.'}],{song:'lullaby'}],
  ['say','',['There is one thing left over. It is the label with nothing on it. You find a pencil, and you write a name on it, and you tie it on. {lead} is unbearable about it for a week.']],
  ['give',{coins:2000,catalyst:3,gring:3,mutagen:3}],['toast','Sixteen keepsakes. {lead} has a label with its name on.']]}
]});
