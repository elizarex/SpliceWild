/* Chapter eleven: a room that is still booked, a boy who could read, and a page that somebody cut out with a ruler. */
CHAPTER({id:'c11',events:[
{id:'c11.room',on:'mark',pri:99,at:'cz_f3',if:{rib:[3,99],has:['c02.cellar']},now:1,do:[
  ['say','',['It is three in the morning. Downstairs, on the board behind the desk, the little brass bell for room seven jumps on its spring.','"There it goes," says Nan Ferrow. She has already got the tray. "Hold the lamp up, will you? I always do this part with my eyes shut."']],
  ['film','cellar','lamp',[
    {c:'wide',d:8,at:[['me',-1.5,1.6,PI-.3],['lead',-.7,1.9,PI-.2]],pr:[['chairs',7,1.7,-1],['candles',1,.0,1,0,-.3]],snd:'shut',say:'One long table, seven chairs, and seven beds along the wall with the sheets turned down. There is no dust. She has been very good about the dust.'},
    {c:'high',d:8,at:[],pr:[['seven',2.2],['candles',1,0,1,0,-.4]],lt:[[.05,.04,.08],[.2,.16,.24],[.7,.5,.5],4,18],say:'For as long as it takes to breathe in, there is somebody in every chair. They are not wearing the masks. They have put them down on the table, face up, like plates.'},
    {p:[.3,1.2,1.3],p2:[.1,1.1,.6],q:[-.2,1,-1.8],f:34,d:9,at:[],pr:[['seven',2.2,{bare:1}]],snd:'whisper',say:'They look dreadful. They look the way that people look in a hospital corridor. Six of them are looking at the seventh, and the seventh is looking at her gloves.'},
    {black:1,d:4,say:'"More tea?" says Nan Ferrow, to an empty room.'}]],
  ['ask','Nan Ferrow',['(She has opened one eye.)','Well? Did they look as if they were comfortable?'],[
    ['"They looked sorry"',[['say','',['She puts the tray down. She pours all seven, and she puts two sugars in the last one. "For the shock," she says.']]]],
    ['"There was nobody there"',[['say','',['"No," she says. "There never is, by the time that I look." She pours all seven just the same.']]]]]],
  ['give',{coins:260,tonic:2}]]},

{id:'c11.finch',on:'mark',pri:99,at:'cz_h3',if:{rib:[2,99]},now:1,do:[
  ['say','',['It is on the bottom shelf, where a small person could reach it. It is a book of fairy tales. The ticket in the front has one name on it, eleven times.','"I. Finch. I. Finch. I. Finch."']],
  ['film','gloom','lamp',[
    {p:[1.2,.9,1.7],p2:[.7,.7,1.1],q:[0,.5,-.6],f:40,d:8,at:[],pr:[['wall'],['chair',0,-.6,.4]],say:'You can see him. You are not asleep, it is only that kind of book. A very small boy, on a very small chair, on a wet dinner time, with a cold.'},
    {p:[.5,1,1.5],p2:[.2,.8,.7],q:[0,.6,-1],f:36,d:8,at:[],pr:[['doorway'],['wax',.4,1]],snd:'chime',say:'It is the story about the door. You knock three times, and you say please, and you tell it who you would like back. In the picture, the door is open and there is a light on.'},
    {c:'lead',d:8,at:[['lead',0,0,.1]],wear:{lead:'sad'},say:'In the margin, in pencil, in a careful round hand: "Is this one true, miss?"'},
    {black:1,d:6,snd:'heart',say:'And under it, in the same hand, but much bigger, and thirty years older, and pressed so hard that it has gone through the page: "YES."'}]],
  ['say','',['There is a card tucked in at the back. It is a doctor\'s card. On it somebody has written the name of a house on a square that you know very well.','You put the card back. {lead} has its paw on the picture of the door. It is trying to push it shut.']],
  ['give',{mutagen:1}]]},

{id:'c11.page',on:'mark',pri:99,at:'cz_i3',if:{rib:[3,99]},now:1,do:[
  ['say','',['Lamplight Joe has been on the letter M since the summer. He turns to the end of it, and he takes out a sheet of newspaper, folded into eight.','"It was in with Mourning," he says. "I thought, that has been put there on purpose. So I left it where it was."']],
  ['film','gloom','lamp',[
    {p:[.5,1.3,1.4],p2:[.2,1,.8],q:[0,.5,-.3],f:36,d:8,at:[],pr:[['chair',0,-.4,0],['wax',.4,1]],say:'It is a very small story, about a lost dog. Underneath, in ink, somebody has written down six names, one after the other, like a shopping list.'},
    {c:'high',d:8,at:[],pr:[['seven',2.3,{skip:[3]}],['candles',7,1.6,6,0,-.4]],snd:'drone',say:'Finch. Crust. Roe. Vane. Calder. Holl.'},
    {p:[.2,1.2,.9],p2:[.1,1.1,.4],q:[-.3,.9,-2.5],f:30,d:9,at:[],pr:[['seven',2.3,{skip:[0,1,2,4,5,6]}]],snd:'heart',say:'There was a seventh. Somebody has rubbed at it with a thumb until the paper went through. They were not angry. They did it the way that you would rub at a mark on a child\'s face.'}]],
  ['ask','',['{lead} sniffs at the hole in the paper. It wags its tail. Then it stops, and it looks confused.'],[
    ['"Do you know that smell?"',[['say','',['It thinks so. It goes and stands by the door. It looks as if somebody might be about to give it a biscuit.']]]],
    ['Fold up the page',[['say','',['You fold it into eight again. The ink has come off on your fingers. It smells very faintly of tea.']]]]]],
  ['give',{coins:240}]]}
]});
