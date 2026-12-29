/* Chapter twenty-one: rooms with an audience. The theatre, the radio, the auction and the aquarium. */
CHAPTER({id:'c21',events:[
/* ---------- the theatre ---------- */
{id:'c21.theatre',vn:['theatre','in'],on:'mark',at:'v_theatre',do:[
  ['say','',['It is dark, and red, and enormous. There is one light, on the stage. There is one person under the light.','"NO!" she says. "No, no, no. He does not WEEP there. He looks at the clock, and WE weep. Who is that? Who has let the weather in?"']],
  ['ask','Dame Hester Rusk',['Can you act?'],[
    ['"No"',[['say','Dame Hester Rusk',['Oh, thank goodness. Everybody else can. It has been dreadful.']]]],
    ['"Yes"',[['say','Dame Hester Rusk',['Then you will have to stop. But it can be cured. I have cured worse.']]]]]],
  ['say','Dame Hester Rusk',['The Clockmaker\'s Wife. One act, three people, no jokes. They laugh anyway. It is nerves.','My leading man has gone home with a cold. He went home with it nine days ago. I believe that they are happy together.']]]},
{id:'c21.theatre.pre',vn:['theatre','pre'],on:'mark',at:'v_theatre',do:[
  ['say','',['There is a young woman standing at the side of the stage. She is mouthing all of the words. When you stop, she goes on for half a line, and then she puts her hand over her mouth.','The hand makes a small wooden sound.']],
  ['say','Dame Hester Rusk',['That is the understudy. Do not ask me. We have never had one. She was in the third box of puppets, folded up, and one night the lead was ill, and somebody went on.','She was WONDERFUL. I cried so much that I had to be wrung out. Then I looked in the box, and it was empty.']],
  ['say','The Understudy',['I know everybody\'s part. I know yours, too. You do not know it yet.','I have never had one of my own. Would you mind if I had this one?']]]},
{id:'c21.theatre.post',vn:['theatre','post'],on:'mark',at:'v_theatre',do:[
  ['say','',['There is a silence. Then somebody at the back begins to clap. There is nobody at the back.']],
  ['ask','The Understudy',['It says here that I fall down now, and he cuts the strings, and it is sad. Do I have to?'],[
    ['"You could sit down instead"',[['say','The Understudy',['I could what?','(She sits down on the edge of the stage. She swings her legs. She looks at them, going backwards and forwards. Nobody is doing it.)']]]],
    ['"What would you like to do?"',[['say','The Understudy',['(She opens her mouth. There is no line there. You can see her look for it. It takes a long time.)','I would like to see what is in the street.']]]]]],
  ['say','Dame Hester Rusk',['(In a whisper, which can be heard in the gallery.) That is not in the play.','Keep it in.']]]},
{id:'c21.theatre.deep',vn:['theatre','deep'],on:'mark',at:'v_theatre',do:[
  ['say','Dame Hester Rusk',['It came in a box, you know. There was a letter with it. I have never shown anybody the letter. Hold this candle.']],
  ['film','cellar','lamp',[
    {c:'low',d:9,at:[],pr:[['robe',0,-.4,{yaw:0,bare:1}],['chair',.9,.1,-.6]],say:'"Madam. I am a clockmaker, and I cannot write. But my boy does not talk, and I thought that he might listen, if it was somebody else\'s father who had done it."'},
    {c:'wide',d:9,at:[],pr:[['threads',0,-.5,3.6],['chairs',3,1.3,-1]],say:'"In the play he cuts all of the strings, because people should be able to go home. That is not how it went. There was one that I could not find. I looked in all of the drawers."'},
    {c:'high',d:9,at:[['van',0,.2,.3]],say:'"I looked everywhere, except in his hand. He was standing right in front of me. He was holding it out for me to see."'}]],
  ['say','Dame Hester Rusk',['He was in the front row on the first night. The boy. He was about eight. He did not cry. He got up, at the end, and he came to the edge of the stage, and he took hold of the puppet\'s hand, and he asked her if she was tired.','It was the first thing that he had said in two years. His father was not there to hear it.','You have it, darling. It is only a prop.']]]},

/* ---------- the radio station ---------- */
{id:'c21.radio',vn:['radio','in'],on:'mark',at:'v_radio',do:[
  ['say','',['There is a red light over the door. There is a man with headphones on. He has one finger up, for quiet, and he is keeping it up.','A record goes round. It comes to the end. It goes on going round.']],
  ['say','Moss Tully',['...And that was some rain. Next, some more of it. This is Radio Night Owl, for everybody who ought to be asleep.','(He takes the headphones off.) Hello. Do not say anything beginning with P.']],
  ['ask','Moss Tully',['Can you hear it? Behind the rain.'],[
    ['"I can hear somebody singing"',[['say','Moss Tully',['Oh, good. I mean, oh no. I mean that I thought it was me.']]]],
    ['"I cannot hear anything"',[['say','Moss Tully',['That is it. That is the one. It is a very particular sort of nothing. It has got somebody in it.']]]]]],
  ['say','',['{lead} has its head on one side. It is humming the low part.']]]},
{id:'c21.radio.pre',vn:['radio','pre'],on:'mark',at:'v_radio',do:[
  ['say','',['The rain stops. The hiss stops. The needle is still down, and the record is still going round, and there is no sound of any kind.','There is somebody standing at the microphone, with their back to you.']],
  ['say','Moss Tully',['(You can see his lips move. There is nothing. He writes it on the back of a sleeve, and he holds it up.)','"DEAD AIR. IT GETS IN WHEN NOBODY IS TALKING. THIRTY YEARS I HAVE NEVER LEFT A GAP. I SNEEZED."']]]},
{id:'c21.radio.post',vn:['radio','post'],on:'mark',at:'v_radio',do:[
  ['say','',['It comes back all at once: the clock, the rain, somebody breathing. It is you.','The one at the microphone has not gone. It is much smaller. It is holding on to the stand with both hands. It is about to say something. It has been about to say something for thirty years.']],
  ['ask','',['It looks at you.'],[
    ['"Go on. It is on"',[['say','Dead Air',['...','Is anybody else awake?']],['say','',['Moss Tully has got his hand over his mouth. Then the telephone rings. Then the other telephone rings. All of the little lights come on, all the way along the desk.']]]],
    ['Turn the microphone towards it',[['say','Dead Air',['...','Is anybody else awake?']],['say','',['And the telephone rings. Then the other telephone rings. All of the little lights come on, all the way along the desk.']]]]]],
  ['say','Moss Tully',['There are forty calls. There are forty of them, and they are all saying the same thing. They are saying "yes".']]]},
{id:'c21.radio.deep',vn:['radio','deep'],on:'mark',at:'v_radio',do:[
  ['say','Moss Tully',['I worked it out. I have been going through the tapes. It is always at ten past two. It does the four lines, and then there is a gap.','I timed the gap. It is not always the same. It has been getting longer. A second every year, about. As if it is thinking: perhaps they did not hear. I will give them a bit more time.']],
  ['snd','chime'],
  ['ask','Moss Tully',['It is nine minutes past. I have never had anybody here for it before. Do you want to say something? You do not have to.'],[
    ['Say "We can hear you"',[['say','',['You lean in. You say it. It goes out over the roofs, and over the fields, and under the stairs.','Nothing happens. Then all the needles on the desk lie down, very softly, the way that grass does.']]]],
    ['Hum the next bit, as far as you know it',[['say','',['You hum it. You do not know the end. Nobody does. You get to where it stops, and you stop.','Nothing happens. Then all the needles on the desk lie down, very softly, the way that grass does.']]]],
    ['Let {lead} do it',[['say','',['{lead} puts both feet up on the desk, and breathes on the microphone.','Nothing happens. Then all the needles on the desk lie down, very softly, the way that grass does.']]]]]],
  ['say','Moss Tully',['Eleven past.','It did not do it again. It usually does it twice. (He takes the reel off. He looks at it for a bit, and he gives it to you.) I think that it only wanted to know if it was plugged in.']]]},

/* ---------- the auction ---------- */
{id:'c21.auction',vn:['auction','in'],on:'mark',at:'v_auction',do:[
  ['say','',['There is a cough. There is a rustle. A lady with a hammer looks at you over her glasses, and you find that you have put your arm down very slowly.']],
  ['say','Perpetua Gavell',['Was that a bid? It was not a bid. A pity. It would have been a very good boat.']],
  ['ask','Perpetua Gavell',['Are you a collector?'],[
    ['"I collect ribbons"',[['say','Perpetua Gavell',['Do you, indeed. How many have you got? Do not tell me. Never tell anybody how many you have got.']]]],
    ['"I am only looking"',[['say','Perpetua Gavell',['That is how it begins. My mother was only looking. We had to build another house.']]]]]],
  ['say','',['There is a telephone on a table at the side. Everybody in the room is sitting a little bit further away from it than they need to.']]]},
{id:'c21.auction.pre',vn:['auction','pre'],on:'mark',at:'v_auction',do:[
  ['snd','ding'],
  ['say','',['The telephone rings. The whole room stops breathing. Perpetua Gavell picks it up, and she listens. She puts it down on the table, very gently, with the wrong end towards you.']],
  ['say','The Telephone Bidder',['Good evening. I should like to make an offer for what you have got.','I do not mean the hat.']],
  ['say','Perpetua Gavell',['They ring for the goat. Every time that it comes up. I have asked for a name. They say, "Put down that it was a friend."','They have never asked for anything else. Not in thirty years. What HAVE you got?']]]},
{id:'c21.auction.post',vn:['auction','post'],on:'mark',at:'v_auction',do:[
  ['say','The Telephone Bidder',['Oh.','They stood in front of you. Did you see? I had a copy of everything that you have got, and mine did not do that. I paid a great deal for it. I did not know that it was extra.']],
  ['ask','The Telephone Bidder',['Where do you buy that?'],[
    ['"You cannot"',[['say','The Telephone Bidder',['No. No, that is what I was told the last time. I thought that it might have changed.']]]],
    ['"Why do you want the mask?"',[['say','The Telephone Bidder',['Because the person who ought to have it cannot bear to look at it. And they cannot bear that somebody else should.','So I ring up. I am only what they lie awake and think about. I do have very good manners.']]]]]],
  ['say','',['There is a click. It is quite a sad one.','Perpetua Gavell brings her hammer down on nothing at all. "Withdrawn," she says.']]]},
{id:'c21.auction.deep',vn:['auction','deep'],on:'mark',at:'v_auction',do:[
  ['say','Perpetua Gavell',['Come round the back. Mind the harp.','You have an eye. I do not say that. I once said it to a man, and he gave me a glass one. Tell me what you make of these.']],
  ['film','cellar','lamp',[
    {c:'wide',d:9,at:[],pr:[['robe',-1.4,-.6,{yaw:.4}],['robe',-.5,-1,{yaw:.1}],['robe',.5,-1,{yaw:-.1}],['robe',1.4,-.6,{yaw:-.4}]],say:'Six masks, on six stands. Somebody has written on the inside of each of them, in pencil. "I wanted my boy." "I wanted my brother." "I wanted to have done it differently."'},
    {c:'face',d:9,at:[],pr:[['robe',0,-.2,{yaw:0,k:.9,gloves:1}]],say:'And the seventh. The felt has worn thin, where a face was. You have to hold it right up to the lamp. It does not say what they wanted. It says: "It worked. It worked. It worked."'},
    {c:'high',d:8,at:[],pr:[['candles',7,1.6,1]],say:'Underneath, there is one more line. The pencil has gone right through the lining. "That is not her."'}]],
  ['say','Perpetua Gavell',['I have sold a great many things to a great many people. I do not think that I have ever sold anybody the thing that they came in for.','Here. It is a paddle. It was on the seventh chair, that night. We counted them. There ought not to be an eight.']]]},

/* ---------- the aquarium ---------- */
{id:'c21.aquarium',vn:['aquarium','in'],on:'mark',at:'v_aquarium',do:[
  ['say','',['The whole wall is water. It is lit from behind. Everybody in the room is blue, and they are all talking in the voice that people use when there is a baby asleep.']],
  ['say','Marlow Tench',['Come in, come in. Slowly. That is right. They do not like a fast person.','I had a tank. I had not got anything to put in it. Then one winter there was a tide, and there they all were, up and down the slipway, looking embarrassed.']],
  ['ask','Marlow Tench',['Do you like fish?'],[
    ['"Yes"',[['say','Marlow Tench',['That is good. I cannot stand them, myself. But somebody dreamed every one of these, and forgot about it by breakfast. I think that is a shame.']]]],
    ['"I am not sure that these ARE fish"',[['say','Marlow Tench',['Shhh. They are not sure either. They are doing so well.']]]]]],
  ['say','',['Something goes past, on the other side of the glass. It goes on going past for eleven seconds.']]]},
{id:'c21.aquarium.pre',vn:['aquarium','pre'],on:'mark',at:'v_aquarium',do:[
  ['say','',['It has come right up to the glass. You can only see part of it at a time. {lead} is looking up, and up.']],
  ['say','Marlow Tench',['That is the deep end. I do not mean the end of the tank. I mean him.','There was a ferryman, years ago, he had a bad dream. He went on having it. The same one, every night for a year. The water, and his brother, and something underneath, holding on.','He thought that it was pulling him down. I have watched it for thirty years. I have never seen it pull anybody.']],
  ['say','Marlow Tench',['It wants to know what you are made of. It is not rude. It only has the one way of asking.']]]},
{id:'c21.aquarium.post',vn:['aquarium','post'],on:'mark',at:'v_aquarium',do:[
  ['say','',['It goes back into the blue. Then it comes back, and it is carrying something. It puts it down on the sand, on the other side of the glass, where you can see it. It moves away, so as not to be in the light.','It is a boot. It is an old one. It has been polished.']],
  ['ask','Marlow Tench',['Oh. Oh, my word. There is a name in it. Can you read it from there?'],[
    ['Read it out',[['say','',['"Roe," you say. "J. Roe."']],['say','Marlow Tench',['That is the brother.','It was not holding on to pull him under. It was holding him UP. Look at the size of it. It has been trying to give him back for thirty years, and everybody has run away.']]]],
    ['Say that you cannot',[['say','Marlow Tench',['No. No, my eyes are not what they were, either.','(But he has read it. He takes his hat off, and he stands there with it, for some time.)']]]]]],
  ['say','',['It has put one enormous eye against the glass. {lead} breathes on the other side, and draws a face in it, with one claw. Two dots and a line.']]]},
{id:'c21.aquarium.deep',vn:['aquarium','deep'],on:'mark',at:'v_aquarium',do:[
  ['say','',['It is after closing. Marlow Tench has turned off all the lamps but one, and he has gone to find his keys. You sit down on the bench to wait.','You only shut your eyes for a moment.']],
  ['film','reef','sea',[
    {c:'high',d:8,at:[['me',-.4,0,.3],['lead',.6,.1,-.4]],say:'You are a long way down. It is quite all right. There is no hurry about anything.'},
    {c:'back',d:9,at:[['me',-.4,.9,PI],['lead',.4,.9,PI]],pr:[['guest',0,-3.2,3]],say:'There is somebody very big with you. They have their back to you. They are looking up, at where the light is, the same as you are.'},
    {c:'low',d:9,at:[['lead',0,.2,.1]],say:'"I did not know that you could breathe down here," you say. "I cannot," says somebody. "I am only holding it. I said that I would, until they came back for him."'}],{song:'lullaby'}],
  ['say','',['You wake up. There is a coat over you. It is wringing wet, and it is warm.','There is a green stone in your hand. {lead} has got wet feet.']]]}
]});
