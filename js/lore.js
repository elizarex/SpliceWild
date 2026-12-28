/* The heart of the story, as data. Nothing here runs; the bond player and the finale read it.
   A step is [who,[lines]]. who '' is narration; the others are mom dad tansy pim wren otto gus ilse rook hob crust vale lead, plus
   'bag' (Marrow Vale with a paper bag on), 'first' (The First One) and 'linnet' (once, at the end).
   Tokens: {lead} {pal} {lost} {hearts}.
   The threads, so that nobody cuts one by accident: moving your feet, the fourth plate, the pencil marks on the door frame, two halves of a sandwich,
   Dad's wave, being cold, the jar, "tell me tomorrow", Button's open door, a bun for whoever turns up. Each is set early and paid late. */
const LORE={
/* Linnet's song. Everybody has a piece and nobody has the end, because she never did the end */
verses:{
  verse1:{n:'The first verse',from:'Mom',t:["Something's at the window,","something's at the door.","Move your feet a little,","there's room for one more."]},
  verse2:{n:'The second verse',from:'Old Hob',t:["It hasn't got a candle,","it hasn't got a name.","It walked here in the winter","and I'm so glad it came."]},
  verse3:{n:'The middle bit',from:'Dad',t:["It's bigger than the table,","it's bigger than the bed.","It's scared the same as I am,","so here's my hand, I said."]},
  verse4:{n:'The one in the floor',from:'Nobody Special',t:["The snow is on the rooftops,","the lamp is burning low.","I'll tell you when it's morning.","I'll tell you when to go."]},
  verse5:{n:'The last verse, nearly',from:'Professor Tansy',t:["Now morning's at the window","and morning's at the door.","You can let go of my hand now,","..."]}
},
bonds:[
/* ---------- no ribbons ---------- */
{id:'mom_plate',at:0,who:'mom',where:'home',steps:[
  ['',['There are four plates on the table. There are three of you.']],
  ['mom',['That one is for {lead}. Do not look at me like that. It saved your life, it can have a potato.','You used to make me lay four when you were little. There was somebody at the foot of your bed that only you could see.','I put a plate out every night for a year. It always came back clean. I assumed that was your father.']]],
  ask:{q:['mom',['Then one day you told me not to bother. Do you remember what you said?']],opts:[
    ['"No"',[['mom',['You said it had gone out to look for some legs.','You were four. You were very calm about it. I cried in the pantry.']]]],
    ['"Was it hungry?"',[['mom',['Always. You said it had gone out to look for some legs, and it would be starving when it got back.','Eat your potato.']]]]]}},
{id:'tansy_book',at:0,who:'tansy',where:'lab',steps:[
  ['tansy',['Quick, before it goes! What did you dream last night? I write them all down. The whole town. It is a very silly book.','Dill dreams about benches. The baker dreams about an oven that loves him.']]],
  ask:{q:['tansy',['Go on. Yours.']],opts:[
    ['"Something was following me"',[['tansy',['A big something or a small something? Small. Oh, lovely. Would you say that it had ears?','A lady down the road dreamed about a duck with a temper. On Monday. On Tuesday it was in her kitchen. Coincidence! Put the kettle on.']]]],
    ['"I was late for something"',[['tansy',['Everybody is late in theirs. I should like to know who is keeping us all waiting.','A lady down the road dreamed about a duck with a temper. On Monday. On Tuesday it was in her kitchen. Coincidence! Put the kettle on.']]]],
    ['"Nothing"',[['tansy',['Nobody dreams nothing, dear. It has only got out before you woke up.','That was a joke. Put the kettle on.']]]]]}},
{id:'lead_feet',at:0,who:'lead',where:'home',steps:[
  ['',['It is the first night. {lead} is on the floor beside your bed. It is pretending to like the floor.','It sighs. It waits. It sighs again, louder, in case you missed it.']]],
  ask:{q:['',['There is a space at the foot of the bed. Your feet are in it.']],opts:[
    ['Move your feet',[['',['It is up before you have finished moving them. It turns round three times and lies down on both of them.','You cannot feel your toes. You do not say anything about it.']]]],
    ['Pretend to be asleep',[['',['It pretends to believe you. Then there is a weight on the blanket, a little at a time.','You move your feet. Neither of you mentions it.']]]]]}},
/* ---------- one ---------- */
{id:'dad_pocket',at:1,who:'dad',where:'home',steps:[
  ['dad',['A ribbon! I had one of those. I had two, as it goes.']],
  ['',['In the kitchen, Mom turns the tap off.']],
  ['dad',['Mine was called Pocket. That was where it lived. It ate two buttons and a love letter.','Everybody else was teaching theirs to bite. I taught mine to wave. We did not win much. It was very well liked.']]],
  ask:{q:['dad',['It could do it with either hand. It never could stop once it had started.']],opts:[
    ['"Where is Pocket now?"',[['dad',['Hm? Oh. It got too big for the pocket.','I might have a look at that lamp.']]]],
    ['"Can you teach {lead}?"',[['dad',['Of course I can. Up. And down. And up. No, that is falling over. Up.','There. That is a wave. If anybody asks, that is a wave.']]]]]}},
{id:'mom_frame',at:1,who:'mom',where:'home',gives:'verse1',steps:[
  ['mom',['Shoes off. Back against the door frame. Let me see what they have been feeding you.','You have grown the width of a pencil. At twenty-one. It is all this fresh air.']],
  ['',['{lead} has got into the queue behind you.']],
  ['mom',['Oh, all right. Back straight. Ears do not count.']],
  ['',['She writes {lead} on the door frame, in pencil, next to your name.','Later she comes up to shut your window. She is singing under her breath, the way she does when she is not listening to herself.']],
  ['mom',["\"Something's at the window, something's at the door. Move your feet a little, there's room for one more.\"",'My mother sang me that. Everybody on the square has the first verse. I never met anybody who knew how it went on.']]]},
{id:'crust_leek',at:1,who:'crust',where:'outside',steps:[
  ['crust',['You are just in time! It is a leek pie. Gus grew the leek.']],
  ['gus',['It came second in the leek show. There were two leeks.']],
  ['crust',['And this bun is for {lead}. I make one extra every night, with nobody\'s name on it. My gran did the same. It is for whoever turns up.']],
  ['gus',['Has somebody always turned up?']],
  ['crust',['Forty years. Every single night. You would be amazed who is out there and has not had a bun.']],
  ['gus',['I was going to ask for that bun.']]]},
{id:'pim_bed',at:1,who:'pim',where:'outside',steps:[
  ['pim',['I make Wren\'s bed every day. Biscuit sleeps in it. That is to keep it warm for her. I told Biscuit that it is temporary.','I have been practising what I will say when I find her. So far I have got "Wren".']]],
  ask:{q:['pim',['What comes after "Wren"?']],opts:[
    ['"Tell her you are angry"',[['pim',['I AM angry. I will put it second.','If I get up there and I go quiet, you have to say it for me. Promise? Good. Obviously. That is how she says it. Ob-viously.']]]],
    ['"Tell her supper is ready"',[['pim',['It always is. Mum puts hers out, and then she puts it in the cupboard, and then it is my breakfast.','If I get up there and I go quiet, you have to say it for me. Promise? Good. Obviously. That is how she says it. Ob-viously.']]]]]}},
/* ---------- two ---------- */
{id:'tansy_tea',at:2,who:'tansy',where:'lab',steps:[
  ['',['Professor Tansy has put out three cups. One is in front of you. One is in front of her. One is in front of a jar.']]],
  ask:{q:['tansy',['Milk? It is only slightly blue.']],opts:[
    ['Ask about the jar',[['tansy',['That is my sister. Linnet. Do not pull that face, she is not IN it. Well. A bit of her is.']],
      ['',['The glass is misted on the inside. Somebody has drawn a face in it with one finger. Two dots and a line.']],
      ['tansy',['She had a ribbon for every day of the week, and she lost all seven of them every week. I was forever sewing them back on.','That reminds me. When you get to the end they will ask you to hand your ribbons back. Do not, dear. You earned them.']]]],
    ['Drink your tea',[['tansy',['You are very polite. Linnet would have asked. She would have asked with her mouth full. That is my sister, dear, in the jar. Well. A bit of her is.']],
      ['',['The glass is misted on the inside. Somebody has drawn a face in it with one finger. Two dots and a line.']],
      ['tansy',['She had a ribbon for every day of the week, and she lost all seven of them every week. I was forever sewing them back on.','That reminds me. When you get to the end they will ask you to hand your ribbons back. Do not, dear. You earned them.']]]]]}},
{id:'hob_winter',at:2,who:'hob',where:'outside',gives:'verse2',steps:[
  ['hob',['Sit down, there is room. Bramble, budge up. She will not. We will manage.','I was thirty-four when she turned up. That was the winter they all started.','Oh, there were none before that. People forget. There were cows. Then one morning there was Bramble, in the coal shed, as if I was the one who was late.','I had dreamed about her the night before. Something big and warm, that did not mind my singing.']],
  ['',['Bramble minds his singing. She puts her chin on his boot and puts up with it.']],
  ['hob',["\"It hasn't got a candle, it hasn't got a name. It walked here in the winter and I'm so glad it came.\"",'A little girl used to sing that out of a window on the square. Snow right up to the sill. I only ever got the second verse. I was always late past there.']]]},
{id:'otto_door',at:2,who:'otto',where:'stadium',steps:[
  ['otto',['I am running an experiment. I have left my front door open, to see whether the worm will leave.']],
  ['',['You ask how long it has been open.']],
  ['otto',['Four years.','There is a cushion beside it. That is for the draught. The worm happens to be lying on it. It is velvet. Draughts are very particular.','I step over him twice a day. He looks up each time. As if it might be somebody better, and then it is me, and he is delighted.','I expect it is a fault in the eyes.']]]},
{id:'lead_half',at:2,who:'lead',where:'outside',steps:[
  ['',['You sit on a wall and unwrap Mom\'s sandwich. {lead} sits down as well, a polite distance away. The distance is about an inch.','You tear the sandwich in two. One half is bigger. You both look at it.']]],
  ask:{q:['',['Somebody has to decide.']],opts:[
    ['Give it the big half',[['',['It takes it round the corner to eat in private. Then it comes back, and puts the best bit on your knee. It is quite wet.','"You have it," you say. It has it.']]]],
    ['Keep the big half',[['',['Its half is gone in one go. Then it leans on you and does not look at yours. It is not looking so hard that it shakes.','There is one corner left. "You have it," you say. It has it.']]]]]}},
/* ---------- three ---------- */
{id:'dad_photo',at:3,who:'dad',where:'home',steps:[
  ['dad',['Look what was behind the stove.']],
  ['',['It is a photograph. It is Dad, but your age, and thin, and in somebody else\'s hat. There is a smudge coming out of his top pocket.']],
  ['dad',['That is Pocket. It would not keep still for the picture. It was waving at the man.']],
  ['mom',['Show them the back.']],
  ['dad',['There is nothing on the back.']],
  ['',['On the back it says: "Me and Pocket. Champions soon."','He looks at it a bit longer. Then he puts it behind the stove again, the right way up.']]]},
{id:'tansy_scarf',at:3,who:'tansy',where:'lab',steps:[
  ['tansy',['Hold still. I have knitted you a scarf. And one for {lead}. I was not certain how many holes it needed, so I kept going.','I always make two. It is only habit.']],
  ['',['{lead} puts its head through the wrong hole, and then through another wrong hole, and is now wearing the scarf very thoroughly.','Professor Tansy laughs until she has to sit down on a crate. The crate says something rude. That sets her off again.']]],
  ask:{q:['tansy',['Oh, dear. Oh, look at you both. Are you warm enough? You must say if you are not. People do not say.']],opts:[
    ['"I am warm"',[['',['She does up your top button anyway. She does it quickly, with one hand, as if she had done it every morning for years.']],['tansy',['There. Off you go. Three ribbons! You will tell me if you get cold.']]]],
    ['"A bit cold"',[['tansy',['Then have mine. No, have them. I do not feel it.']],['',['They are red gloves. One thumb has been mended, in big wandering stitches. A child did that. They are much too small for her. They always must have been.']]]]]}},
{id:'rook_floor',at:3,who:'rook',where:'stadium',steps:[
  ['ilse',['For the Gazette, Mister Halloway. When you used to throw a match, you say that your monsters looked at the floor. Why?']],
  ['rook',['Shame. I thought it was shame.','Only, I stopped. Weeks ago. And they still do it. Not when they lose. When they are asleep.']],
  ['ilse',['All of them?']],
  ['rook',['All of them. And everybody else\'s. Go and look, at night. They lie down facing the same way. Every town.']],
  ['ilse',['I drew it on a map. A line from each town. They all cross in one place. It is under the dome.']],
  ['rook',['I would honestly rather it had been shame.']]]},
{id:'lead_wave',at:3,who:'lead',where:'outside',steps:[
  ['',['You come round a corner and catch {lead} by itself. It is waving at a post.','It is Dad\'s wave. It has got the up and the down. It has not got the stopping.','It sees you. It looks at the post, as if the post had started it.','You wave at the post as well. It seems only fair.']]]},
/* ---------- four ---------- */
{id:'mom_fifth',at:4,who:'mom',where:'home',steps:[
  ['',['There are five plates on the table.']],
  ['mom',['I know. I counted. I put it away, and I turned round, and I had laid it again.','I do not know who it is for. It is cold. Touch it. It is so cold.']],
  ['',['You put the plate back in the cupboard together. You both hold it. Neither of you says why.']],
  ['mom',['Does {lead} still sleep on your feet? I used to come up and make it get down. For the sheets.','I still come up. I only look, now. I look to see that it is there.']]]},
{id:'dad_song',at:4,who:'dad',where:'home',gives:'verse3',steps:[
  ['',['It is the middle of the night. Dad is sitting by the back door with the lamp off.']],
  ['dad',['I am not guarding anything. Sit down.','After the second ribbon, Pocket went funny about the dark. It was as big as the shed by then. It used to try and get its whole head under my arm.',"I sang to it. \"It's bigger than the table, it's bigger than the bed. It's scared the same as I am, so here's my hand, I said.\"",'Tansy taught me that. She used to mind us, when we were small. She would do the middle bit, and then she would stop, and go and see to the kettle.']],
  ['',['He turns the lamp on. He turns it off again.']],
  ['dad',['I told your mother that it ran away. It did not. I took it to the long grass, and I said stay. It was good at stay.']],
  ['',['Mom is on the stairs. She has been there for some time.']],
  ['mom',['I know, love. Come to bed.']]]},
{id:'crust_forty',at:4,who:'crust',where:'outside',steps:[
  ['crust',['Forty buns this morning. Same as every morning. There were eleven people.','I could make fewer. But then I would have to pick the number.']],
  ['gus',['I went early, to get a good place in the queue. There was no queue. I was first.','I always wondered what it would be like. I went and stood outside until somebody else came.']],
  ['crust',['Here. This is the spare one. Nobody turned up last night. First time in forty years.','You take it. Take it with you, and give it to whoever it is.']]]},
{id:'lead_door',at:4,who:'lead',where:'home',steps:[
  ['',['{lead} will not get on the bed. It is sitting in the doorway with its back to you, looking out at the stairs.','You say its name. It hears you. It does not turn round.','You move your feet, in case.','In the morning it is still there. It has not slept. There are marks all down the door, and they are on the other side.']]]},
/* ---------- five ---------- */
{id:'tansy_drawing',at:5,who:'tansy',where:'lab',steps:[
  ['',['The lamps are all lit and it is the middle of the day. There are drawings over every table. They are in crayon.','They are all the same drawing. Snow, a window, a bed. A very small person holding hands with something very big. Both of them are smiling.','On every one, the big thing\'s smile has been rubbed at with a thumb until the paper went through.']],
  ['tansy',['Is it five? It is five! Clever. You are being so clever. You have no idea how near you are.']],
  ['',['She straightens the scarf that she made you. She goes on holding the two ends of it. Her hands are like ice.']],
  ['tansy',['You are warm enough, are you not? You would say. She said that she was fine. She said it all day.','Go on, now. Two more. Quickly, before it gets dark.']]]},
{id:'pim_voice',at:5,who:'pim',where:'outside',steps:[
  ['pim',['A postcard came. There is no writing on it. It is only wet.','Mum has stopped putting supper out. So I put it out. I am doing it wrong. She likes the carrots not touching.','I have been doing Wren\'s voice, at night, so I do not lose it. Do you want to hear?']],
  ['',['He does the voice. "Obviously," he says. It is very good.','Biscuit gets up and goes to look at the door.']],
  ['pim',['He does that every time. I ought to stop. I am not going to stop.']]]},
{id:'otto_names',at:5,who:'otto',where:'stadium',steps:[
  ['',['Duchess Ottoline has a long sheet of paper and ink on her nose. Button is holding down one corner of it, by lying there.']],
  ['otto',['I am writing down the donors. All fifty-three. I never asked what they were called, so I am having to give them something.','Clement. Toast. Little Ann. One feels a perfect fool.','Last night I got as far as Toast, and something in the cellar said yes.','So now I read it down the stairs each evening. All of it, slowly. It is quieter afterwards. I think that it is only that nobody had.']]],
  ask:{q:['otto',['There is room at the bottom. Were there any of yours?']],opts:[
    ['Tell her about {lost}',[['',['You tell her. What it liked, and which side it walked on. She does not say anything clever.','She writes it down with a capital letter, and she blots it, and Button moves over.']]]],
    ['"There were none"',[['otto',['Good. Then you are a good deal brighter than I was. Hold this corner, would you. He has gone to sleep.']]]]]}},
{id:'ilse_bill',at:5,who:'ilse',where:'stadium',steps:[
  ['ilse',['I went looking for the first monster anybody ever caught. There is no such record. There is a doctor\'s bill.','It is fifty years old. The winter with the snow. A house on your square. A child, seven. Under "complaint" he has only put "Cold".','And then, very small, as if he was afraid somebody would read it: "The thing on the bed would not let me near her. I believe it was trying to keep her warm."','I asked your professor about it. She made me a lovely cup of tea. I was home with my coat off before I noticed that she had not answered.']],
  ['rook',['I used to fetch things for a person who smiled a lot. You never get told what it is that you are fetching.','What is it that you are fetching?']]]},
/* ---------- six ---------- */
{id:'hob_hand',at:6,who:'hob',where:'outside',steps:[
  ['hob',['Mind the step. Mind Bramble. She is not herself. None of them are.','The man next door had one that slept on his feet for nine years. On Monday it did not know him.']],
  ['',['There is a bandage on his hand. It goes up a long way under the sleeve. Bramble has her chin on it.']],
  ['hob',['Only the once. I do not think that it was her. It was like when a person talks in their sleep.','I could not think what to do. So I sang at her. You know how she hates it. And she stopped, and she looked so embarrassed.','It is not much, is it? A song. I had a stick right there by the door. I never thought of the stick.']]]},
{id:'vale_soup',at:6,who:'vale',where:'outside',gives:'verse4',steps:[
  ['',['Somebody is sitting on the stadium steps with a paper bag on their head. They are eating soup, under the bag. It is not going well.']],
  ['bag',['Hello. I am an ordinary person, having an ordinary soup.','I cannot stop. If I am off it for more than an hour it begins to... If I am away from WORK. For more than an hour.','It sings, my work. Up through the floor. The same four lines, all night long. I put a carpet down. Then I put down another carpet.',"\"The snow is on the rooftops, the lamp is burning low. I'll tell you when it's morning. I'll tell you when to go.\"",'It has got quite a nice voice. That is what I cannot stand.']]],
  ask:{q:['bag',['I used to be able to sleep through anything.']],opts:[
    ['"What does it want?"',[['bag',['I think it wants somebody to sing the next bit. It leaves a gap, and it waits.','I do not know the next bit. I stamp.']]]],
    ['"Are you cold?"',[['bag',['Me? No. It is. It comes up through my boots.','Nobody has asked me that in eleven years. Finish my soup. I have to run.']]]]]}},
{id:'dad_garden',at:6,who:'dad',where:'home',steps:[
  ['dad',['There has been something in the garden. Every night, since you got the fourth one. That is what the boards are for.','I looked tonight. Through the gap. Come here. Do not make a noise.']],
  ['',['It is bigger than the shed. Its legs fold in too many places. It is sitting with its back against your door, looking out.','There are other things in the lane. A lot of them. They come as far as the gate, and they look at it, and they do not come any further.','Dad puts his hand flat on the glass.','Out in the dark, without turning round, it lifts one long arm as far as it will go. It moves it up. It moves it down. It does not stop.']],
  ['dad',['I said stay.']],
  ['',['He takes the boards down. He puts his coat on over his pyjamas, and he goes out and sits on the step.','After a while he holds his coat pocket open. It thinks about it. Then, very carefully, it puts one finger in.']]]},
{id:'lead_wrist',at:6,who:'lead',where:'any',steps:[
  ['',['You wake up, and {lead} has your wrist in its mouth.','It is not biting. It is not doing anything. It is looking at you, and it does not know who you are.']]],
  ask:{q:['',['You can feel your own pulse against its teeth.']],opts:[
    ['Keep still',[['',['You keep still for a long time. Something goes out of its eyes, and then it sees what it is holding.','It gets as far away from you as the wall will let it. You move your feet to make room. It takes until morning.']]]],
    ['Sing the first verse',[['',['Your voice is no good. You get as far as "room for one more". It opens its mouth, and you have your hand back.','It gets as far away from you as the wall will let it. You move your feet to make room. It takes until morning.']]]]]}},
/* ---------- seven ---------- */
{id:'mom_pencil',at:7,who:'mom',where:'home',steps:[
  ['mom',['I am not going to say do not go. I have been practising not saying it.','I made you a sandwich. I have cut it into two, so you do not have to tear it. They are the same size. I used a ruler.','Come here. Back against the door frame.']],
  ['',['She marks it. The pencil is not steady. She does not say how much.','Then she does {lead}. "Ears do not count," she tells it.']],
  ['mom',['There. That is so I know where to start from. When you are back.']]]},
{id:'tansy_verse',at:7,who:'tansy',where:'lab',gives:'verse5',steps:[
  ['',['There are three cups out. The lab is freezing. Professor Tansy has not got her coat on.']],
  ['tansy',['She made up a song that winter. She did a bit more of it every night. That great daft thing lay across her feet and hummed the low part.',"\"Now morning's at the window, and morning's at the door. You can let go of my hand now...\"",'And she stopped. I said, what is the end? She said that she had not thought of it yet. She was yawning.','And I said, tell me tomorrow.']],
  ['',['Nobody has touched the tea. The third cup is empty.']],
  ['tansy',['I only want to hear how it ends. It is not such a lot to ask. Is it?','Up you go, dear. Wrap up warm.']]]},
{id:'lead_stairs',at:7,who:'lead',where:'outside',steps:[
  ['',['There are nine hundred and eighty-four steps. You look at them. {lead} looks at them.','"You do not have to come," you say.','It goes up one step. It sits down there. It is shaking all over, and it will not look at the top.','It moves along a bit, to make room for you.']]]}
],
/* ---------- under the dome, once The First One has been beaten and the player has not chosen to let it out ---------- */
finale:{
reveal:[
  ['',['It has stopped. It is not dead. It is tired, and it is cold, and it does not know where else to go.','Its hands are as long as doors. It keeps looking at them, as if somebody had asked it to hold something.','Somebody is coming up the stairs. All nine hundred and eighty-four. You can hear her stop for breath.']],
  ['tansy',['There you are, dear. I have brought the silly book. I thought that you should see it first.']],
  ['',['It is the book of dreams. The first page is not in her writing. It is in crayon.','"I dreamed a big thing was outside and it was cold so I let it in. In the morning it was still here. Linnet, age 7."']],
  ['tansy',['There were no monsters before that page. Then everybody began to do it.','They were never cut from some great animal. I told people that. People like there to be an animal.','They are ideas. We go to sleep, and one gets out, and it goes and finds itself some legs.']],
  ['',['She turns to a page near the back. You would have been four.','"Child across the square. Dreams there is somebody at the foot of the bed. Arrived: not yet."','"Not yet" has been crossed out. Next to it, in new ink, she has written: {lead}.','{lead} cannot read. It leans over and breathes on the word.']],
  ['vale',['Then what is THAT? I have stood on that for eleven years. Nobody dreamed that.']],
  ['tansy',['An idea can be bent. It is quite easy. You only have to want something from it, and not stop.','Then it turns round, and goes to find the person who dreamed it. And the next one catches it, like a cold. They all ran here to be away from it.','But it comes the same way that they do.']],
  ['',['She touches the side of her head.']],
  ['vale',['Who bent it?']],
  ['',['Professor Tansy takes her hat off. You have never seen her without it. She does not seem to know where to put it.']]],
tansy:[
  ['tansy',['We could not get her warm. It lay on the bed all that night, and in the morning it would not move off her. It took four men.','It came back every evening. It sat by her bed, and it waited. Nobody had told it.','It took me twenty years to learn how to make it listen. I said, she made you. So there is some of her in there. Give her back.']],
  ['',['Behind her, something very large shifts its weight.']],
  ['tansy',['And it tried. It was never wicked. It tried so hard. It had her voice exactly. It had the wrong number of everything else.','It saw my face. And it went and got her ribbons, and it climbed down there, and it sewed itself in.','I told everyone that somebody had shut it away. But I have seen the stitches, dear. The knots are on the inside.']],
  ['vale',['It was holding it shut. All that time. We were both holding it shut.']],
  ['tansy',['I could not undo them. It knows my hands. I needed somebody that it would not mind. Somebody kind.','The one outside my door, that first morning. I let it out of the shed. I needed you to say yes.','I did not want anybody hurt. I only wanted her to come in.']],
  ['first',['Tansy?']],
  ['',['It is a small voice. It is coming out of something the size of a barn.']],
  ['first',['Tansy. Is it morning?']],
  ['',['Professor Tansy opens her mouth, and nothing comes.']]],
tell:[
  {prompt:'You go and stand where it can see you. It is bitterly cold there. It stops moving. It is waiting for you to begin.',
   opts:['"There was once a terrible monster."','"Something was at the window. So she moved her feet."','"There was once a brave trainer with seven ribbons."'],right:1,
   after:[['first',['And was there room?']],['',['You tell it that there was room.','It sits down on the floor, to hear the rest.']]]},
  {prompt:'"It did not have a candle," it says. "It did not have a name. Was it a bad thing, that came in?"',
   opts:['"Yes. They had to shut it away."','"Nobody ever found out."','"No. It was scared, the same as her. So she gave it her hand."'],right:2,
   after:[['',['A hand comes down. It is bigger than the table. It is bigger than the bed. It stops, and it lies there, open.','You take hold of one finger. You need both arms.','Marrow Vale gets down on the floor that she has stood on for eleven years, and takes hold of another.','{lead} looks at the hand for some time. Then it goes and lies across the wrist, where it is coldest.']]]},
  {prompt:'You sing it as far as it goes. Morning is at the window. Morning is at the door. You can let go of my hand now. Then there is the gap.',
   opts:['"Stay with me evermore."','"You are not cold any more."','"There is nobody here any more."'],right:1,
   after:[['',['You say it quietly. It does not look at you. It is looking past you.']],['tansy',['You are not cold any more.']],['first',['No.','No, I am not.']]]}],
release:[
  ['',['It lets go of your hands.','It does not fall. There is only less of it, and then less. For a moment it is about the right size to lie across the end of a bed.']],
  ['linnet',['That is a good end.']],
  ['',['Then there is a hole in a floor, and you can see the bottom. It is not deep. There is a small red ribbon in it.','Professor Tansy takes the jar out of her pocket. Two dots and a line. A child breathed on that glass, and she put the lid on, fifty years ago.','It takes her three goes to get the lid off.']],
  ['tansy',['Good night, Lin.']],
  ['',['The face goes. It is just a jar.','Marrow Vale lifts one foot off the seam. She waits. She lifts the other one.']],
  ['vale',['It has stopped humming. Listen to that. Listen.']],
  ['tansy',['Oh. Oh, no. Dear. Look at {lead}.']]]
},
/* ---------- what it costs ---------- */
farewell:[
  ['',['You get it as far as the grass, at the bottom of the steps. You can see the grass through it.']],
  ['tansy',['It is the dreaming. It has stopped. All of it, everywhere. I did not know that it would.','I would have told you. I think that I would have told you.']],
  ['',['{pal} goes first. It looks round, to see if you are looking. You are. Then there is a warm place on the ground.','The others do not make a fuss. One of them waves.','{lead} has sat down between you and the dome. There is nothing in the dome. It is only used to sitting there.','You find Mom\'s sandwich. Two halves, the same size. You put one down in front of it.','It looks at it for a long time. Then it pushes it back across the grass to you, with its nose.']],
  ['lead',['"You have it."']],
  ['',['It has never said anything before. It seems as surprised as you are.','You put your hand on its head, on the place that it likes.']],
  ['lead',['"You moved your feet."']],
  ['',['Your hand goes down slowly, until it is resting on the ground.','The ground is warm. You leave your hand there until it is not.']]],
empty:[
  'You slept with your knees pulled up. In the morning there was room for somebody.',
  'Mom had laid four plates. Nobody said anything. Dad ate from two of them, so that it would not be clean.',
  'Old Hob went for his walk. He went at Bramble\'s speed.',
  'Pim and Wren made her bed together. They left a dip in the blanket.',
  'Duchess Ottoline did not shut the door.',
  'Mom painted the kitchen. She painted round the pencil marks.',
  'Nobody on the island dreamed about anything.',
  'Eleven mornings.'],
dream:[
  'On the twelfth night you could not sleep, so you sang it, to hear how it went.',
  'You got all the way to the end.',
  'There was snow. It was not cold.',
  'Something was at the window.',
  'It did not have a candle. You knew its name.',
  'You moved your feet.'],
back:[
  ['',['It sighs. It waits. It sighs again, louder, in case you missed it.','You cannot feel your toes. You do not say anything about it.']],
  ['mom',['Are you up? There is something down here with its head in the bread bin, and I think that it is one of yours.','I have put a plate out for it. It was already out.']],
  ['',['{lead} opens one eye, and sees that it is you, and shuts it.','Outside, all the way down the street, people are opening their front doors in their night things, and looking down.']]],
after:{
  mom:['It has grown. I measured. Where has it been, that it has grown?','I make five sandwiches now. I do not ask who the fifth one is for. It goes.','You were singing in your sleep. You did the whole thing. I sat on the stairs.'],
  dad:['I put my hand in my coat for the keys, and something bit me. Look. Look how SMALL it is. It is as small as it was.','It has eaten a button. I have sewn on some more. I have sewn on eleven.','I said, you do not have to stay. It got back in the pocket.','The photograph is on the wall now. I put the other side of it up as well. We used two nails.'],
  tansy:['I went to every door and I told them what I did. It took all day. Some of them shut it. They were quite right.','Old Hob made me a cup of tea. I did not know what to do. I drank it.','I dreamed about her last night. She was being rude about my hat. In the morning there was nothing there. It was only a dream. It was a lovely one.','I have put jam in the jar.','I will not ask you to forgive it, dear. Are you warm enough? No. Do not answer that. You would say.'],
  vale:['I slept for nine hours, on a floor that did not say anything.','I went to look at a cow. It was very good. I am going again tomorrow.','I still stand very still, sometimes. Then I remember, and I hop.','People keep asking me what it is like at the top. I tell them that you can see everybody\'s house.']},

/* ---------- replacements for dread.js. A null or a missing entry means: keep what is there ---------- */
home:{lab:[null,null,
  ['People will tell you that they were all cut from one great animal. I started that one. It saves such a lot of questions.','Nobody asks me what I dream about. I do not, dear. Not for thirty years. I lie down, and it is dark, and then it is time to get up.'],
  ['The soul rings are my design. I told everybody that they were for catching.','They are for holding a thing still, so that you can ask it for something. And ask it. And ask it.'],
  ['That is all seven. Look at your hands. They are not even shaking.','I tried to pull those out myself. Every time that I touched one, it drew tighter. It knows my hands. It does not mind yours.','Go up the stairs. Please. She will be so cold.'],null]},
/* extra small talk: add these to the rows of DARK_TALK, do not swap them */
town:[[],
  [['I had a lovely dream, and then something leaned over and looked at it.'],['My youngest drew a monster on Sunday. On Monday we had it. She says it is not how she drew it.']],
  [['Try not to dream about yours. Mine was all right until I had that dream about the teeth.'],['It ran all this way to get away from something. I do not think that it got away. I think that it brought it.']],
  [['I stay awake. If I do not sleep then I cannot make any more of them.'],['It has my dream\'s face on. I knew it at once. It knew me.']],
  [['We were not afraid of them. They were afraid. We never asked them what of.'],['It is only what we think about at night. It has got up and come downstairs.']],[]],
omen:[null,null,null,['The ribbons have stuck together in your pocket. When you pull them apart there is a sound like thread, and somebody, somewhere, screams.','Look at the edges. They were never pinned to anything. They were sewn to it. The knots are all on the wrong side.'],null,null,null,null],
leader:[null,null,null,null,null,null,null,'That was the last one that was holding. You are supposed to give them back, at the end. We all gave them back. Did somebody tell you not to?'],
mon:['It is looking at the ground between your feet.','It has been counting something. It gets to seven and starts again.','It puts itself between you and the door. There is no door.','It smells your hands for a long time, as if it was trying to remember a word.','When it sleeps, it faces the dome. You turn it round. In the morning it has turned back.','It looks at its own arm as if somebody else had thought of it.','It is glad that you are here. You can tell. It is the only thing you can tell, any more.']
};
