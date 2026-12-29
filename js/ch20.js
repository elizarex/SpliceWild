/* Chapter twenty: rooms with people in them. The dojo, the boxing hall, the eighth stool and the baths.
   These wait in their own buildings. vn:[place, when]: in (the first time through the door), pre (before the champion), post (after), deep (all three tiers won). They can be found in any order. */
CHAPTER({id:'c20',events:[
/* ---------- the dojo ---------- */
{id:'c20.dojo',vn:['dojo','in'],on:'mark',at:'v_dojo',do:[
  ['say','',['It is very quiet in here. There is a smell of straw. A tiny old woman is standing in the middle of the floor with her eyes shut.','She throws a spoon at you.']],
  ['ask','Master Quill',['Well?'],[
    ['Catch it',[['say','',['You catch it. You are as surprised as anybody.']],['say','Master Quill',['With your hand. Hm. Everybody uses the hand. The hand is the last thing to find out.']]]],
    ['Step to one side',[['say','',['It goes past your ear, and into a bucket. There are a great many spoons in the bucket.']],['say','Master Quill',['Oh! Your feet went first. Who taught you that? Do not tell me. It was a small bed, and somebody large.']]]],
    ['"Ow"',[['say','Master Quill',['That is what most people say. It is an honest answer. We can work with honest.']]]]]],
  ['say','Master Quill',['I have not seen anything for forty years. I have not missed anything, either.','You may have a go. The one behind you may sit on the mat. It has been listening harder than you have.']]]},
{id:'c20.dojo.pre',vn:['dojo','pre'],on:'mark',at:'v_dojo',do:[
  ['say','',['There were two straw men in here before. One of them is standing in the middle of the ring. It has taken its hat off.']],
  ['say','Master Quill',['Ah. It has got up, has it? It does that, when it likes the look of somebody.','I had a boy here, once. Twelve years old. He never missed. Not one blow, not in four years. He used to practise on that thing at night, all by himself, because he had nobody else to stand in front of.']],
  ['say','Master Quill',['Then he went out one day, for good, and it kept on turning up for lessons.','Somebody dreamed it, I expect. I expect that it was him. Bow first. It is very particular.']]]},
{id:'c20.dojo.post',vn:['dojo','post'],on:'mark',at:'v_dojo',do:[
  ['say','',['The straw man goes down on one knee. A bit of string falls out of its sleeve. It is red. {lead} puts a foot on it before you can pick it up.']],
  ['ask','Master Quill',['That boy. He is famous now, I hear. He goes about. Have you met him?'],[
    ['"I think so. In a black coat"',[['say','Master Quill',['Is he eating? He used to forget. No. How would you know?']]]],
    ['"What was wrong with him?"',[['say','Master Quill',['Nothing was wrong with him. He was the best that I ever had. That was what was wrong with him.']]]]]],
  ['say','Master Quill',['When you move, it starts in your belly. Everybody\'s does. His started in the wrists. Every time. As if somebody had picked him up by them.','I hit him with a stick for four years, trying to find out whether there was anybody in there. And on the last day, he missed one. On purpose. And he laughed.','I should like to have that one again.']]]},
{id:'c20.dojo.deep',vn:['dojo','deep'],on:'mark',at:'v_dojo',do:[
  ['say','Master Quill',['There. That is all I have got. I have not got a secret one. People are always so disappointed.','Sit. I will tell you what I tell them on the last day.']],
  ['film','meadow','dusk',[
    {c:'wide',d:8,at:[['me',-.7,.1,.5],['lead',.7,.2,-.5]],say:'"You cannot stop a thing by being strong. There is always a stronger thing. You find out where it is going, and you are not there."'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],say:'"But if somebody stands behind you, and you know that they are there, you will not move. You will let it hit you."'},
    {c:'back',d:8,at:[['me',-.4,.4,PI],['lead',.5,.4,PI]],say:'"That is the only mistake that I never could cure anybody of. I stopped trying. I think that it may be the point."'}],{song:'lullaby'}],
  ['say','',['She holds something out to you. It is a strip of black cloth. When you look up, she is already sweeping.']]]},

/* ---------- the boxing hall ---------- */
{id:'c20.boxing',vn:['boxing','in'],on:'mark',at:'v_boxing',do:[
  ['say','',['It smells of leather and soup. There are forty-one cups in a cabinet. There is a very large old man on a very small stool, and an old lady is shouting at him.']],
  ['say','Dolly Maroney',['He will not do his ankles! I say, do your ankles, and he says, they are my ankles. Who are you? Are you a boxer?']],
  ['ask','Knuckles Maroney',['They are not a boxer, Doll. Look at the ears. They have still got both.'],[
    ['"I have a monster"',[['say','Knuckles Maroney',['So have I, son. Or miss. So have I. It does my ankles.']]]],
    ['"I would like to learn"',[['say','Dolly Maroney',['Would you? Oh, that IS nice. Nobody ever says that. They say, I would like to WIN. Get your coat off.']]]]]],
  ['say','',['A monster comes round the side of the stool. It has got a flat nose, and a black eye that is part of its face. It gives the old man a towel.']]]},
{id:'c20.boxing.pre',vn:['boxing','pre'],on:'mark',at:'v_boxing',do:[
  ['say','Knuckles Maroney',['Forty-one fights. I never lost. Then there was the winter with the snow. I lost one.','I went home. I lay there, and every time that I shut my eyes, there he was, that lad, coming out of his corner. About four in the morning I must have dropped off.','When I woke up he was sitting on the end of the bed.']],
  ['ask','Knuckles Maroney',['Well. It was not him. It had his nose.'],[
    ['"Were you frightened?"',[['say','Knuckles Maroney',['I put my fists up. It put its fists up. Then it had a look at my face, and it went and got me a cold spoon.']]]],
    ['"What did you do?"',[['say','Knuckles Maroney',['I said, one more round. It said nothing. We have been on that one round for a very long time.']]]]]],
  ['say','Knuckles Maroney',['Come on, then. In the ring. Mind, I am old. You will have to come and stand where I can hit you.']]]},
{id:'c20.boxing.post',vn:['boxing','post'],on:'mark',at:'v_boxing',do:[
  ['say','',['The old man is sitting in the corner of the ring, with his arms along the ropes. He is laughing so much that he cannot get up.']],
  ['say','Knuckles Maroney',['That is forty-one and TWO. Doll! Did you see? I went over like a wardrobe!']],
  ['say','Knuckles Maroney',['Listen. I will tell you a thing. I thought that it came to finish me off. For years, I thought that. I used to sleep with my boots on.','It did not come for that. I lay there, that night, and I was not thinking, I wish I had won. I was thinking, I wish that somebody had stopped it.','That is all it ever was. It is the lad I wanted in my corner.']],
  ['say','',['The monster has brought a cold spoon. It looks from him to you. It breaks the spoon in half, quite carefully, so that there is one each.']]]},
{id:'c20.boxing.deep',vn:['boxing','deep'],on:'mark',at:'v_boxing',do:[
  ['say','Dolly Maroney',['He has gone for his nap. He does not know that I know this. Sit down.','There was a fellow used to come in here with money in his hat. He wanted fights to go a certain way. He asked my brother, and my brother put him in the bin. The actual bin.','He asked the young one in the other corner, that night. And the young one said yes.']],
  ['ask','Dolly Maroney',['It was the only fight that he ever lost, and he did not lose it. The other lad was meant to go down. He forgot to.'],[
    ['"You should tell him"',[['say','Dolly Maroney',['I was going to. And then I saw it doing his ankles. If he had won, dear, who would he have had?']]]],
    ['"I will not say anything"',[['say','Dolly Maroney',['No. You have got a kind sort of face. It is a pity what is going to happen to it.']]]]]],
  ['say','Dolly Maroney',['Here. They were his. I have been sitting on them. They make a lovely cushion.']]]},

/* ---------- the eighth stool ---------- */
{id:'c20.noodle',vn:['noodle','in'],on:'mark',at:'v_noodle',do:[
  ['say','',['There are seven stools along the counter, and then there is another one. It is bigger than they are. Nobody is sitting on it. Nobody is sitting next to it, either.']],
  ['say','Ma Ladle',['In or out! You are letting the steam go. That is my good steam.']],
  ['ask','Ma Ladle',['Sit. Not THAT one.'],[
    ['"Who is that one for?"',[['say','Ma Ladle',['How should I know? They have not turned up yet.']]]],
    ['"Is it broken?"',[['say','Ma Ladle',['It is not broken. It is reserved. There is a difference. The difference is manners.']]]]]],
  ['say','',['She puts a bowl down in front of the empty stool. She wipes the counter all round it. When you look again it is still full. The spoon is on the other side.']]]},
{id:'c20.noodle.pre',vn:['noodle','pre'],on:'mark',at:'v_noodle',do:[
  ['say','',['There is somebody on the eighth stool.','You did not see them come in. They have a hat on, and a long grey coat. You can see the stool through the coat.']],
  ['say','Ma Ladle',['(She does not turn round.) Is it there? I heard it creak. I do not look. It is rude, to watch a person being hungry.','I gave it a bowl. It put the spoon in, and it lifted the spoon up, and it did not know what came next. Thirty years. It has never had a mouthful. It is not that it cannot. I think that nobody ever showed it.']],
  ['say','',['It has turned its head. It is looking at {lead}, and it is looking at the crumbs on {lead}.','It gets down off the stool. It goes on getting down for quite a long time.']]]},
{id:'c20.noodle.post',vn:['noodle','post'],on:'mark',at:'v_noodle',do:[
  ['say','',['It sits on the floor in a puddle of coat. {lead} goes over to it. {lead} has got half a bun from somewhere.','{lead} opens its own mouth, very wide, and points inside. Then it holds out the bun.']],
  ['wait',500],
  ['say','',['There is a small, wet, surprised noise.']],
  ['say','Ma Ladle',['Was that...? Did it...?','(She has turned round. She has got her apron up to her face. She is going to say that it is the onions.)','It is the onions.']]]},
{id:'c20.noodle.deep',vn:['noodle','deep'],on:'mark',at:'v_noodle',do:[
  ['say','Ma Ladle',['You have earned a story. It is not a nice one. I will do you an egg with it.','It was a Tuesday. There was snow. Seven of them came in, all together, and they did not talk to each other. One of them had a big flat parcel under his arm. It had horns on.']],
  ['film','cellar','fire',[
    {c:'wide',d:9,at:[],pr:[['seven',2.4,{bare:1}]],say:'"They had one bowl each. They ate it as if it was going to be a long night. There was a ferryman, and there was a doctor. There was Nan Crust from the bakehouse, who would not look at the bread."'},
    {c:'face',d:9,at:[],pr:[['robe',0,-.2,{bare:1,gloves:1,k:.9,yaw:.1}]],say:'"And the little one in the red gloves did not touch hers. I said, is it too hot? She said, could you wrap it up. I have to take it to somebody. A small spoon, if you have got one."'},
    {c:'high',d:8,at:[],pr:[['chairs',7,2,-1]],say:'"She left it on the counter. I ran out after her with it, into the snow. There were seven sets of footprints going. I found the same road in the morning. There were eight coming back."'}]],
  ['say','Ma Ladle',['So I got another stool. What else are you going to do?','I still have the spoon. You take it. I never could find out who it was for.']]]},

/* ---------- the baths ---------- */
{id:'c20.bathhouse',vn:['bathhouse','in'],on:'mark',at:'v_bathhouse',do:[
  ['say','',['It is like walking into somebody\'s mouth. Everything drips. There is a man in a towel, and he is holding another towel, and his moustache is made of water.']],
  ['say','Mister Sudds',['Welcome to the Kingfisher! Shoes there, coat there, worries in the basket. You get those back at the end. We have tried keeping them. It clogs the drain.']],
  ['ask','Mister Sudds',['Warm, hot, or deep?'],[
    ['"What is wrong with the deep one?"',[['say','Mister Sudds',['There is nothing wrong with it. It is only that it goes further down than we dug.']]]],
    ['"I will just look"',[['say','Mister Sudds',['Everybody says that. Then I turn round, and there is a pile of clothes.']]]]]],
  ['say','',['Behind the wall, something very big breathes in. All of the taps run a little faster.','{lead} has got into the basket with the worries.']]]},
{id:'c20.bathhouse.pre',vn:['bathhouse','pre'],on:'mark',at:'v_bathhouse',do:[
  ['say','',['The furnace door is open. Two eyes are looking out of it. They are the colour of the inside of a kettle.']],
  ['say','Mister Sudds',['Ah. Now. Do not run. It is not wet, it is just hot. It lives in there. It has done since the doctor\'s time.','He used to come and sit by that door, every night, with a thermometer, and shout at it. "Hotter," he would say. "It is not enough. It is not ENOUGH." I would find him asleep on the coal.','And one morning there was somebody in there, doing as they were told.']],
  ['say','Mister Sudds',['The trouble is that nobody has ever told it to stop.']]]},
{id:'c20.bathhouse.post',vn:['bathhouse','post'],on:'mark',at:'v_bathhouse',do:[
  ['say','',['It sits in the coal and it steams. It is looking at you as if you were going to give it a number.']],
  ['ask','',['What do you say to it?'],[
    ['"That is hot enough"',[['say','',['You say it quite quietly. It does not seem to understand. So you put your hand flat on the pipe, and you leave it there, and you nod.']]]],
    ['"She was never going to get warm"',[['say','',['It is a hard thing to say to anybody. It looks down at its own hands. They have been glowing for thirty years. You put yours on the pipe, next to them, and you nod.']]]]]],
  ['say','',['There is a long, long sigh. Every tap in the building stops dripping, one after another.','Then it starts to hum. It has the first verse. It is rather flat.']],
  ['say','Mister Sudds',['Well, I never. Listen to that. It is on LOW.']]]},
{id:'c20.bathhouse.deep',vn:['bathhouse','deep'],on:'mark',at:'v_bathhouse',do:[
  ['say','',['The old man in the deep pool has opened one eye. He is looking at the ceiling with it.','"You are the one who has been minding the valves," he says. "It has been a good heat. My brother liked a good heat."']],
  ['film','reef','sea',[
    {c:'wide',d:9,at:[],pr:[['robe',0,-.3,{yaw:PI,k:1.06,bare:1}]],say:'"The doctor and I, we used to sit in here. Afterwards. We never said a word about it. He would look at his thermometer, and I would look at the roof."'},
    {c:'low',d:9,at:[],pr:[['robe',-.8,-.3,{yaw:.7,bare:1}],['robe',.8,-.3,{yaw:-.7,bare:1,k:1.06}]],say:'"And one night he said: Abel. Has it ever crossed your mind that they came because we were kind to them? Before. All of them. What if it was only that we left the light on?"'},
    {c:'face',d:8,at:[],pr:[['robe',.1,-.2,{yaw:0,bare:1}]],say:'"I said, that is a horrible thought. He said, is it? He got out, and he dried in between his toes, and I never saw him again."'}]],
  ['ask','',['He has shut his eye. His hands are under the water. They are shaking.'],[
    ['"You could look down"',[['say','',['"No," he says. "No, I do not think so."','You wait. After a while he says, "Is there anything there?"','You look for him. There are two old feet, and a brass plug. You tell him. He laughs so hard that he goes under.']]]],
    ['Sit on the side for a bit',[['say','',['You put your feet in. {lead} puts its feet in. Nobody says a word about anything. The water goes up and down.']]]]]]]}
]});
