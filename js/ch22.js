/* Chapter twenty-two: rooms where you have to be quiet. The observatory, the library, the church and the Quiet House. */
CHAPTER({id:'c22',events:[
/* ---------- the observatory ---------- */
{id:'c22.observatory',vn:['observatory','in'],on:'mark',at:'v_observatory',do:[
  ['say','',['It is as cold inside as it is outside. That is because there is a hole in the roof. There is a very old man, asleep, with one eye against a very large telescope. The eye is open.']],
  ['say','Dr Hale Umber',['Six hundred and four, six hundred and five. Do not make me lose count. Six hundred and... Oh. Good evening. One.']],
  ['ask','Dr Hale Umber',['Have you come about the extra one?'],[
    ['"The extra what?"',[['say','Dr Hale Umber',['Star. There is one more than there was. There always is. I wrote to the newspaper. They sent a photographer, and he fell off the roof.']]]],
    ['"Yes"',[['say','Dr Hale Umber',['Have you? Nobody ever has. Is it yours?']]]]]],
  ['say','Dr Hale Umber',['Whenever somebody on this island has a really good dream, there is another one up there in the morning. That is my theory. I am not allowed to say it indoors.']]]},
{id:'c22.observatory.pre',vn:['observatory','pre'],on:'mark',at:'v_observatory',do:[
  ['say','',['There is a woman standing under the hole in the roof. The starlight does not fall on her. It stops all round the edge.']],
  ['say','Dr Hale Umber',['Can you see somebody? Can you? I have been seeing her for twenty-four years. I thought that it was a smudge.','There was a girl used to clean in here. She asked me which star was for people who have not got anybody. And there was a gap, just there, with nothing in it. So I said: that one. I said that you could not see it, because it was shy.']],
  ['say','Dr Hale Umber',['She used to say good night to it. Every Tuesday. You ought to be careful what you say good night to.']]]},
{id:'c22.observatory.post',vn:['observatory','post'],on:'mark',at:'v_observatory',do:[
  ['say','The Star That Is Not There',['She stopped coming. The girl with the mop. I thought that I had done something.']],
  ['ask','The Star That Is Not There',['I waited where she could see me. I waited for years. Did she find somebody?'],[
    ['"Yes. I think that she did"',[['say','The Star That Is Not There',['Oh.','Oh, that is good. That was all that I was for.']]]],
    ['"I do not know"',[['say','The Star That Is Not There',['No. It is a long way to see.','I think that she did. I think that somebody knocked. You would stop coming, would you not? If somebody knocked.']]]]]],
  ['say','Dr Hale Umber',['(He has taken his eye away from the telescope. It has left a ring.)','Young lady. If you are not doing anything. There is a chair. It is a very good chair, and I have been on my own up here for fifty years.']],
  ['say','',['She sits down in it. A very little bit of the starlight comes over, and has a look at her.']]]},
{id:'c22.observatory.deep',vn:['observatory','deep'],on:'mark',at:'v_observatory',do:[
  ['say','Dr Hale Umber',['Where did you get that last one from? The red one? That is not in my book. That is not in anybody\'s book.']],
  ['film','gloom','moon',[
    {c:'back',d:9,at:[['me',-.4,.7,PI],['lead',.5,.7,PI]],pr:[['seal',0,-2.2,1.7]],say:'You have drawn it on the glass. Seven points, and a ring round it. He holds it up against the sky, and he turns it, and he turns it. It fits.'},
    {c:'high',d:9,at:[],pr:[['seal',0,0,1.8],['candles',7,1.8,7]],say:'"Somebody came up here, thirty years ago, and asked me how to draw a star with seven points, so that it would close. It is not easy. Six is easy. Six closes by itself."'},
    {c:'low',d:9,at:[],pr:[['robe',0,-.4,{yaw:0,bare:1,k:1.04}]],say:'"He was a priest. I said, what is it for, Father? He said, it is so that something will know where to stand."'}]],
  ['say','Dr Hale Umber',['Do you know, I was flattered. I got the good compass out.','I thought about it afterwards. Seven is a door that you have to hold shut from the inside. If you let go of any one of them, the whole thing comes undone. You had better have the page. I do not want it in the house.']]]},

/* ---------- the library ---------- */
{id:'c22.library',vn:['library','in'],on:'mark',at:'v_library',do:[
  ['say','',['It is so quiet that you can hear the books. A shelf goes slowly past you, from left to right. Nobody looks up.']],
  ['say','Miss Folio',['Good afternoon. Do not lean on that. That is Geography, and it is on its way to lunch.']],
  ['ask','Miss Folio',['Are you a member?'],[
    ['"I do not think so"',[['say','Miss Folio',['How odd. I have your ticket here. It is quite an old one. You must have been a very organised baby.']]]],
    ['"What does it cost?"',[['say','Miss Folio',['Nothing. You only have to bring them back. You would be surprised how many people find that too much.']]]]]],
  ['say','',['{lead} has sat down in front of a very low shelf. It is looking at a picture book about a dog. It is upside down. You do not say anything.']]]},
{id:'c22.library.pre',vn:['library','pre'],on:'mark',at:'v_library',do:[
  ['say','',['There is an old man between two shelves. He is the colour of paper. He has a book held against his chest with both arms, and there are thirty years of slips sticking out of it, like feathers.']],
  ['say','Miss Folio',['(She has gone white. She is holding a rubber stamp in front of her, like a sword.) That is him. That is The Overdue.','Somebody took a book out, and never brought it back, and lay awake about it. For thirty years. That is what comes of it. It is not a large sin. But they would not let it go.']],
  ['say','The Overdue',['I am not finished. I am NOT finished. I have only got the one page left. I have been on it for some time.']]]},
{id:'c22.library.post',vn:['library','post'],on:'mark',at:'v_library',do:[
  ['say','The Overdue',['(He is sitting on the bottom step of the ladder. He has opened his arms. The book is lying on his knees.)','It is only that I do not like the ending. I thought, if I did not read it, then it would not be it.']],
  ['ask','The Overdue',['Would you? I have lost my glasses. I lost them in the spring. A spring.'],[
    ['Read him the last page',[['say','',['You turn to it. There is one line, written by hand. "If they come, be kind to them. They did not ask to be asked."','Then there is a stain, and then it is the back cover.']]]],
    ['Look at the front of the book first',[['say','',['It is called ON THE LETTING IN OF THINGS. There is nobody\'s name on it.','He turns it over for you, to the last page. There is one line. "If they come, be kind to them. They did not ask to be asked."']]]]]],
  ['say','The Overdue',['Oh. Well, that is not so bad. That is quite sensible.','I do not think that they can have read that far, do you?']],
  ['say','Miss Folio',['(Stamp.)','There. That is thirty years, two months and a day. We will say no more about it.']]]},
{id:'c22.library.deep',vn:['library','deep'],on:'mark',at:'v_library',do:[
  ['say','Miss Folio',['You have a gift. I have only known one other person who could walk straight up to the right shelf like that.','She was in here every day, one winter. She sat just there. She would read anything, as long as it was about how to bring something back. Tides. Swallows. Boomerangs. In the end, she had read everything that we had. So she wrote one.']],
  ['film','cellar','lamp',[
    {c:'back',d:9,at:[],pr:[['robe',0,-.6,{yaw:PI,bare:1,gloves:1,k:.88}],['chair',.9,-.3,-.8]],say:'"I never saw her face, to remember. She had a scarf. She used to turn the pages with her gloves on. I thought that it was so as not to leave a mark."'},
    {c:'wide',d:9,at:[],pr:[['robe',-.9,-.3,{yaw:.8,bare:1,gloves:1,k:.88}],['chair',.7,-.3,-.7]],say:'"She put it on the shelf herself, when she thought that I was not looking. She did not put her name on it. She stood there for ages. And then she wrote that line on the last page."'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],wear:{lead:'hurt'},say:'{lead} has shut the picture book. It pushes it back into the gap, with its nose, until it is quite straight.'}]],
  ['say','Miss Folio',['Six people came in and asked for it by name. I have never known how they heard of it. I think that when you are sad enough, somebody always tells you about a book.']]]},

/* ---------- the church ---------- */
{id:'c22.church',vn:['church','in'],on:'mark',at:'v_church',do:[
  ['say','',['There are three people in the pews, all sitting as far as they can from each other. A man with a broom is telling off a pigeon.']],
  ['say','Sexton Barrow',['You are not a wedding, are you? You are not dressed for one. Funeral? No. Then you are just a visitor. That is allowed. It says so on the door.']],
  ['ask','Sexton Barrow',['The Father is not in.'],[
    ['"When will he be back?"',[['say','Sexton Barrow',['He did not say. He went out for a walk, the winter that it all started. He left his collar on the hook. I dust it.']]]],
    ['"I came to hear the bells"',[['say','Sexton Barrow',['Did you? You are in the wrong place. You have to be a mile off to hear a bell. In here you only feel it in your teeth.']]]]]],
  ['say','',['Over your head, a long way up, something swings, without making a sound. The pigeon leaves.']]]},
{id:'c22.church.pre',vn:['church','pre'],on:'mark',at:'v_church',do:[
  ['say','',['The rope at the end of the row has been moving for some time. There is nothing on the end of it. There is not really an end.']],
  ['say','Sexton Barrow',['There is no eighth bell. I am going to say that first.','He rang the seven of them himself, the night before he went. All on his own, running from one to the next one, in his socks. I came down, and I said, Father, who is it for? He said, "It is so that it will know the way back."']],
  ['say','Sexton Barrow',['He rang seven. I counted. I was standing where you are. And then there was one more, underneath. You could not hear it. All of the candles went out.','It has come down to see who has been ringing. I would take my hat off, if I were you.']]]},
{id:'c22.church.post',vn:['church','post'],on:'mark',at:'v_church',do:[
  ['say','',['It rings, once. It is so low that it is mostly a feeling. It goes through the floor, and down, and it keeps on going.','Then, from somewhere that is not in the church at all, there is an answer. It is very faint. It is on the same note.']],
  ['ask','Sexton Barrow',['Thirty years. I have never heard that. Did you hear that?'],[
    ['"There was somebody there"',[['say','Sexton Barrow',['Yes. That is what I was afraid of.','No. That is not what I was afraid of. I was afraid that there was not.']]]],
    ['"What does it mean?"',[['say','Sexton Barrow',['It is a bell. It only ever means the one thing. "Here." And then the other one says, "Here."']]]]]],
  ['say','',['The bell has gone back up to wherever it lives. It has left its rope behind, in case.']]]},
{id:'c22.church.deep',vn:['church','deep'],on:'mark',at:'v_church',do:[
  ['say','Sexton Barrow',['That was rung as well as I ever heard it. He would have liked that. You had better have this. It was in the box for the poor. It is addressed to "whoever stays".']],
  ['film','cellar','rite',[
    {c:'low',d:9,at:[],pr:[['robe',0,-.4,{yaw:0,k:1.04,bare:1}],['candles',1,0,1,0,.7]],say:'"I told them that it would be a devil, and that I could manage a devil. I have the training. I brought it a face to wear, so that we should all know where we were."'},
    {c:'wide',d:9,at:[],pr:[['robe',.9,.4,{yaw:-2.5,k:1.04}],['guest',0,-3,2.9]],say:'"It put it on. It put it on the wrong way up. It was so anxious to get it right. And I opened my mouth to command it, and what came out was: You poor thing."'},
    {c:'high',d:9,at:[],pr:[['chairs',7,2,-1]],say:'"I cannot preach any more. I only ever had the one sermon, and it was about being afraid. If anybody asks for me, say that I have gone to say sorry, and that I am going on foot."'}]],
  ['say','Sexton Barrow',['I have not told the bishop. I told him that it was his knees.','Take the bit of rope. You never know when you might want to say that you are here.']]]},

/* ---------- the Quiet House ---------- */
{id:'c22.morgue',vn:['morgue','in'],on:'mark',at:'v_morgue',do:[
  ['say','',['There is a blue lamp over the door. Inside it is cool and clean, and there is a clock. There is a small man with a big book. He gets up when he sees you, and then he looks at your feet, to see which way they are pointing.']],
  ['say','Mister Tally',['Ah! You walked in. How very nice. Would you like a biscuit? Nobody ever does. I have a whole tin.']],
  ['ask','Mister Tally',['Are you looking for somebody?'],[
    ['"No"',[['say','Mister Tally',['Then you are the first good news that I have had this week.']]]],
    ['"What do you do here?"',[['say','Mister Tally',['I keep them company, until somebody comes. If nobody comes, I keep them company anyway. It is not difficult. You only have to be in the room.']]]]]],
  ['say','Mister Tally',['I could do with another pair of eyes. Something moves the furniture. It is not one of THEM. They are very well behaved.']]]},
{id:'c22.morgue.pre',vn:['morgue','pre'],on:'mark',at:'v_morgue',do:[
  ['say','',['The chair by the empty table has turned round. There is a grey lady sitting on it. She was not there. You were looking straight at it, and she was not there.']],
  ['say','The Sitter',['Do not get up. I am only here until the family comes.']],
  ['say','Mister Tally',['(Very quietly.) So that is who it is. I thought that it was draughts.','There was an old fellow, in the winter. He had nobody at all. He was frightened that he would go in the night, and that there would not be anybody there. He told the nurse. He told me. He went on about it.','And in the morning he had gone, and there was a chair by the bed that did not belong to the hospital. He was smiling. I wrote that down.']],
  ['say','The Sitter',['You have come to take somebody away. Everybody does. You will have to ask me nicely. I am afraid that I am not very good at letting go.']]]},
{id:'c22.morgue.post',vn:['morgue','post'],on:'mark',at:'v_morgue',do:[
  ['say','The Sitter',['Oh, that one stands in FRONT of you. I see. That is what they do when they have got somebody. I have only ever done the other sort.']],
  ['ask','The Sitter',['Does it know that you will have to go, one day?'],[
    ['"I am not going anywhere"',[['say','The Sitter',['No, dear. Of course not. (She pats your hand. Hers is like a cold cup.) They all say that. It is a lovely thing to say.']]]],
    ['"I do not know what it knows"',[['say','The Sitter',['It knows. Look at it. It is not listening to us so hard that its ears have gone flat.']]]]]],
  ['say','Mister Tally',['Madam. Would you care for a biscuit? I have a tin.','(She takes one. She does not eat it. She holds it in her lap, as if somebody had given her a kitten.)','You can have that chair, you know. If you are stopping. I should be glad of the company. They are not great talkers.']]]},
{id:'c22.morgue.deep',vn:['morgue','deep'],on:'mark',at:'v_morgue',do:[
  ['say','Mister Tally',['It is nearly light. You have been very good. I will show you the thing that I think about.','There was a man came in here, a doctor. Twenty years after. He asked to see a page. I got it down for him. He read it, and he sat on that bench, and he said, "I sent the bill."']],
  ['film','gloom','night',[
    {c:'low',d:9,at:[],pr:[['robe',0,-.4,{yaw:0,bare:1}]],say:'"I said, you did what you could, Doctor. He said, I did what was usual. There was something on that bed, as big as a horse, keeping her warm. I told four men to pull it off."'},
    {c:'wide',d:9,at:[],pr:[['robe',-.9,0,{yaw:.9,bare:1}],['guest',1.1,-2.2,2.5]],say:'"I said, what happened to it? He said, it stood in the garden, and it looked in, until they drew the curtain. It made a sound. I hear it every night. That is why I am going to a meeting."'}]],
  ['ask','Mister Tally',['I always write down one nice thing. I have never known what to put for that one. The one in the garden.'],[
    ['"It stayed"',[['say','Mister Tally',['(He writes it down. He blots it.) Yes. That will do. That will do very well.']]]],
    ['"It was cold too"',[['say','Mister Tally',['(He writes it down. He blots it.) So it must have been. And nobody thought to ask.']]]]]],
  ['say','',['He gives you a label with nothing on it, and he puts his coat on, and he turns off the lamp. The two of them say good night to you. One of them stays where she is.']]]}
]});
