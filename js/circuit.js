/* The ribbon circuit: single elimination in every town stadium. The field starts at four and grows by two with each ribbon you hold, up to sixteen.
   Eight rivals travel the circuit and remember you; one local from each town makes up the numbers. Other matches really are decided, and you can watch them.
   S.rib.run: {v:2,t,k,rb,n,rd:[keys per round],res:{match:key}}. S.rib.cast: {id:{m,w,f}} battles met, battles you won, what happened between you */
const met=id=>{const R=rib();R.cast=R.cast||{};return R.cast[id]=R.cast[id]||{m:0,w:0,f:{}}};
/* s: scenes in order. hi before, w after you win, l after they win. The last one repeats. chat: what they say in the lobby. out: after somebody else beat them */
const RIVAL={
  pim:{n:'Pim Thistle',t:['Normie','Wind'],why:'Looking for a missing sister',look:lk('#ffd23f','#f6c79c','#b5482a','#4a78c8','#5b4636'),
    chat:['My sister climbed the league stairs in March to watch one battle. ONE. I am going up to get her.','I wrote back to Wren. I said her room is fine. I did not say what is living in it.','I am not scared of the stairs. I am scared she will say no.','Seven! I have seven! Well, six and a button. Humphrey does not see well.'],out:'I lost. I am eleven and three quarters, though, so I have time.',
    s:[{hi:['You are tall. Are you tall because you are good, or just tall?','My sister Wren went up the league stairs in March and never came down. You need seven ribbons to get in. So move.'],w:['That was my best one.','If you get up there before me, look for Wren. Red coat. Says "obviously" a lot. Tell her supper is cold.'],l:['I WON! Wait until I tell... oh. Well. I will write it down for her.']},
      {hi:['A postcard came! It says: "Battles very good. Do not touch my room." So she is ALIVE. And she KNOWS about her room.'],w:['I am not crying. There is hay in here. Somewhere.'],l:['I am putting this on the postcard. In capitals.']},
      {hi:['I worked it out on the walk here. Everyone up there was somebody on the way up. And then they stopped going up.','I do not think Wren is lost. I think she is embarrassed.'],w:['Good. You are better than me. That means it can be done.','Keep going. For both of us.'],l:['Do not look so sad. You still have to come with me. I am not allowed that high alone.']},
      {hi:['I know all your moves now. I drew them. You look very heroic in the drawings. Your legs are too long.'],w:['See you on the stairs. I am bringing her a sandwich, so she cannot argue.'],l:['Ha! I am going to be unbearable about this!']}]},
  crust:{n:'Bellamy Crust',t:['Fire','Earth'],why:'Fighting to save a bakery',look:lk('#fff3da','#a8714a','#3a2030','#ffffff','#8a5a3a',{beard:1,apron:'#ffffff'}),
    chat:['The bank gave me until spring. The oven gave me until Tuesday.','I bake at four, train at five, and cry at a quarter past six. It is a good routine.','The oven is lit again! Come by. You are never paying for a bun.','I named a loaf after you. It rises when challenged.'],out:'Knocked out. No prize money. I shall sell more buns. I shall sell ALL the buns.',
    s:[{hi:['I am not here for glory. I am here for four hundred coins and a new oven door.','Forty years that bakery has stood. I will not be the Crust who lost it.'],w:['Well fought. I mean it. I will just stand here a moment and do some sums.'],l:['Oh, thank goodness. I mean, sorry. I mean, thank goodness.']},
      {hi:['The bank has painted a sign. "Coming soon: another bank." They measured my window for it while I was IN the window.'],w:['That was the last one I could afford to enter. It has been an honour, being beaten by you.'],ask:['Give him 200 coins','Wish him luck'],l:['One more round. One more door hinge. Thank you for being gentle.']},
      {hi:['I am back! And today I am not counting anything. I just want to see what we can do.'],w:['Ha! You know, I fight better when nothing is on fire. Except the monsters.'],l:['Now THAT was baked all the way through.']},
      {hi:['Flour on my hands, fire at my back. Let us see if you have risen.'],w:['Golden brown. Lovely. Same time next town?'],l:['A little underdone, friend. Ten more minutes.']}]},
  otto:{n:'Duchess Ottoline',t:['Magic','Metal'],why:'Chasing the perfect fusion',ace:1,look:lk('#5a3a9a','#f8d9bf','#e8e4f0','#ffcf2e','#2a1f4a',{long:1}),
    chat:['Forty-one donors went into my champion. I did not learn their names. One does not name flour.','I kept the first one I ever caught. A worm. It sits by the door. It is not for sale and it is not for battle.','Button sleeps on the good cushion now. I am not discussing it.','I closed the laboratory. It is a very large room for a worm to have opinions in.'],out:'My calculations were correct. The opponent simply declined to follow them.',
    s:[{hi:['Forty-one donors. Nine fusions. I have removed every flaw from this creature.','Yours appears to be mostly flaw. This will be brief.'],w:['No. The numbers were... no. What does yours have that mine does not?','Do not say something sentimental.'],l:['As calculated. Do close your mouth, it lowers the tone.']},
      {hi:['I have fused again. Fifty-three donors. It is stronger in every respect.','It does not look at me. I only mention it as a curiosity. Yours looks at you constantly.'],w:['Fifty-three, and it did not so much as turn round when it fell.','I had a worm once that would have crossed a river for me. A small river. A puddle.'],l:['Stronger in every respect. Yes. Well. Hooray.']},
      {hi:['Say nothing. I am aware it is a worm. His name is Button. He was my first.','He insisted. That is, he sat on my foot and I found I could not leave.'],w:['He LOOKED at me! When he fell! He looked round to see if I was all right!','You have ruined me completely. Thank you.'],l:['BUTTON! Did you SEE him? Did everybody SEE him?']},
      {hi:['Button has been practising his stare. Brace yourself.'],w:['Magnificent, the pair of you. Button wishes to be carried now.'],l:['Oh, WELL done, Button. Oh, you absolute noodle.']}]},
  gus:{n:'Gus Second',t:['Melee','Grass'],why:'Second place, sixty-one times',look:lk('#a8acc8','#e8b083','#5a3320','#a8acc8','#37477d',{beard:1}),
    chat:['Sixty-one tournaments. Sixty-one silver ribbons. My mother made them into a quilt. It is a very disappointing quilt.','I looked it up. Nobody has ever come second as often as me. So I am FIRST at that. I think about it a lot.','Do you know what I do on the night before a final? I practise my gracious face.','Slept wonderfully. No gracious face at all.'],out:'Out early! Not even second! This is new. I quite like it.',
    s:[{hi:['Gus. Gus Second. It is a family name. It became a prophecy.','I only want one. One gold ribbon. Then I will go home and grow leeks.'],w:['Ah. There it is. That is all right. I had my face ready.'],l:['I won a round! Those are fine. Rounds I can do. It is the LAST one.']},
      {hi:['Sixty-two. I came second in a pie contest on the way here. I was not in it. I was standing nearby.'],w:['May I tell you something? In every final, right at the end, I think "do not mess it up". And then I do.','I wonder what you think. No, do not tell me. Actually, tell me.'],ask:['"I think about my monsters"','"I do not think at all"'],l:['Goodness. I forgot to worry for a second there.']},
      {hi:['I tried your way. No worrying. I nearly missed my own match. I was watching a duck.'],w:['Beaten, and I did not once think about it! This is the best I have ever lost!'],l:['Was that... did I just... I was thinking about the DUCK!']},
      {hi:['Hello, friend! Leeks are in. I just come for the company now. And to win, a bit.'],w:['Good. Lovely. Same again somewhere?'],l:['It keeps happening! Somebody write to my mother!']}]},
  ilse:{n:'Ilse Quill',t:['Mental','Cyber'],why:'Reporter with a story to chase',look:lk('#3a6a78','#8a5a3a','#1d1626','#c8a06a','#3a3560',{long:1}),
    chat:['Ribbon Gazette. I enter the tournaments because the press box has a draught.','Question. When did anybody last SEE the Grand Champion? Not heard of. Seen.','The rule is on page nine. The Champion may not leave the dome until somebody beats them. Eleven years, on page nine.','I have half the story. You are the other half. Do keep winning. I have a deadline.'],out:'Lost. It will be a small paragraph. On the back. Near the weather.',
    s:[{hi:['Ilse Quill, Ribbon Gazette. No comment? That IS a comment. I will put "smouldering".','I am looking into something at the league. Meanwhile, readers like a newcomer. Do something quotable.'],w:['"Unknown takes down beloved reporter." No. "Beloved reporter TRIPS." Better.'],l:['Front page! With a picture! Of me!']},
      {hi:['I asked the league for an interview with Marrow Vale. They sent a fruit basket. I asked again. Bigger basket.'],w:['Off the record: Humphrey counts the players going in. He also counts one coming OUT. At night. In a bag.','Not in a sack. A paper bag. On the head.'],l:['Do you mind if I say you "begged for mercy"? You can say no. I will still say it.']},
      {hi:['Page nine. "The Champion shall remain in the dome until defeated." It was meant to stop them running off with the cup.','Nobody has beaten her in eleven years. So nobody has let her out.'],w:['She is not guarding that dome. She is waiting in it.','I was going to print this. I think I will let you finish it instead.'],l:['Get better. Quickly. I say it as a journalist and as a person.']},
      {hi:['One for the readers. Then I am buying you soup and you are telling me everything.'],w:['"Unstoppable." One word. My editor will love it. He pays by the word.'],l:['I am giving myself a kind review.']}]},
  rook:{n:'Rook Halloway',t:['Dark','Melee'],why:'Works for somebody with a ledger',look:lk('#23203a','#f0c39a','#17102c','#5a1f3a','#17102c'),
    chat:['I represent a lady who likes to know how things will end. Before they do.','You are bad for business. I say that with respect. Mostly business, though.','I quit. Magda took it well. She laughed for a whole minute. I am sleeping with the lamp on.','Straight fights. No envelopes. My hands do not know what to do with themselves.'],out:'Lost. On PURPOSE, some would say. Not this time. I was just worse.',
    s:[{hi:['A word before we start. Odds Magda runs a book in the back room of the Game Corner. She has a lot of money on you losing.','She would like to make that easier for you. There is an envelope. It is a thick envelope.'],dive:1,w:['You said no. People do not say no. I had the sentence for "yes" ready and everything.'],l:['Could have been paid for that. Think it over.']},
      {hi:['No envelope today. Magda says to beat you the ordinary way. I had to ask her what that was.'],w:['I used to be good at this, you know. Before I was paid not to be.','When I throw a match, my monsters know. They do it. But they look at the floor for a week.'],l:['Ha. That was real. That one was REAL. Hold on. Let me have this.']},
      {hi:['I gave Magda the ledger back. She asked what I would do with myself. I said "find out".','So. No tricks. This is me finding out.'],w:['Lost clean. Look at them. They are looking at ME.'],l:['We won, and nobody told us to. Do you know how long it has been?']},
      {hi:['Fair warning: we have been practising. Out in the open. In DAYLIGHT.'],w:['Worth every coin I did not get.'],l:['No refunds. That is just a thing I say.']}]},
  hob:{n:'Old Hob',t:['Earth','Dark'],why:'Used to be champion, wants the view back',look:lk('#7a6a4a','#e8b083','#f4f4ff','#5a6b3a','#4a3a30',{beard:1}),
    chat:['This is Bramble. She is younger than my knees and works about as well.','I was champion once. Lovely up there. Terrible soup.','Bramble slept all day. I told her where we were going, and she got up and stood by the door.','You go on ahead. We take the stairs one at a time, and we have a sit on each.'],out:'Bramble got tired, so we stopped. You are allowed to stop, you know.',
    s:[{hi:['Eighty-four, before you ask. Bramble is fifty, and she never lets me forget it. We were champions, she and I. Eleven years ago.','She wants to see the view from the top again. She has not said so. You learn to tell.'],w:['Very good. Very good. Did you see that, Bramble? We used to do that one.'],l:['There is life in the old girl! Not much in me. We share.']},
      {hi:['Do you know who beat us? A girl with a scruffy team and seven ribbons and no sense at all. Marrow, she was called.','I was so glad. I had been up there nine years. I never told her that part. I should have.'],w:['She asked me, on the way out, "What do I do now?" And I said "Enjoy it!" and I ran for it. I RAN. At seventy-three.','That was not kind. I have been climbing back up to say so.'],l:['Bramble would like a biscuit. So would I. We will take two.']},
      {hi:['Bramble is a little slow today. So am I. Do not go easy. She can always tell.'],w:['There. That is how I would like it to be done, at the end of a long day.','If you get to Marrow first, tell her it is all right to come down.'],l:['She remembers! Look at her! She thinks she is TWO!']},
      {hi:['One more, for the exercise.'],w:['Lovely. Give me your arm down to the lobby, will you.'],l:['Old does not mean finished. It means marinated.']}]},
  bag:{n:'Nobody Special',t:null,why:'Will not say. Has a bag on',look:lk('#c8a878','#c9a06a','#c9a06a','#c9a06a','#5b4636'),chat:['I am an ordinary person from a town. You know the one. With the houses.','Is it always this warm in here, or is it the bag?','You have come a long way. So have I. Only one of us had to sneak out.'],out:'Oh, what a shame, I have to leave. Goodbye. I was never here.',
    note:[['The other corner is empty. There is a note on the floor.','"Dear opponent, I have to go. I have to wash my hair, and be somewhere before they count me. You have a very good way of standing next to your monsters. N. Special"'],['Nobody Special has left through a window. There is another note.','"Dear you, I watched your last three. I used to do that. I used to do it for no reason at all. I must be back by midnight. PS. Do not take the soup up there. N. S."']],
    s:[{hi:['No note today. I have got until midnight and I am tired of leaving early.','I am an ordinary person. This is my ordinary team. Please hit me as hard as you possibly can.'],w:['Ha. HA! Oh, that HURT! Do you know how long it has been since that hurt?','Seven ribbons, you will have. Then there is a lot of stairs, and somebody at the top who has been waiting a very long time. Do not be late.'],l:['No, no, no. You were supposed to win. PLEASE go and practise. I am asking as an ordinary person.']}]}
};
/* one for every town. t: type, c: colour of the shirt */
const LOCAL={
  a:{n:'Postman Dill',t:'Wind',c:'#4a78c8',why:'Wants the bench named after him',hi:['I have walked past that bench for thirty years. If I win, they put my name on it. If I lose, I just sit on it.'],w:['Back to sitting. There are worse things. It has a view of the other bench.'],l:['Dill\'s Bench! It has a RING to it!']},
  b:{n:'Rivet Jane',t:'Metal',c:'#d8702a',why:'Built her own opponent, then lost to it',hi:['I made a practice machine that beats me every time. I need to beat somebody else, or I will have to start calling it "sir".'],w:['Sir is going to be insufferable.'],l:['Wait until SIR hears about this!']},
  c:{n:'Pigeon Lord Ambrose',t:'Wind',c:'#8a8fb8',why:'Representing the pigeons',hi:['The pigeons held a vote. I am their candidate. I ran unopposed, but it was still very close.'],w:['They are already asking for a recount.'],l:['COO. I am sorry. I mean, thank you all for coming.']},
  d:{n:'Pumpkin Joe',t:'Grass',c:'#e0852f',why:'His prize pumpkin rolled away',hi:['Biggest pumpkin on the island. Rolled off down the hill on Sunday. The prize money is for a net.'],w:['If you see it, do not stand in front of it. We learned that.'],l:['Net money! Hold on, big fella! I am coming!']},
  e:{n:'Salty Marguerite',t:'Water',c:'#2f8fa8',why:'Bet a boat she would win one round',hi:['I bet my boat on this. It is not actually my boat. Let us not dwell on whose boat it is.'],w:['Right. Can you swim? I only ask because I have to be going, and quickly.'],l:['It IS my boat now! Finally!']},
  f:{n:'Deep Oleg',t:'Earth',c:'#6a6488',why:'Has not been above ground since spring',hi:['It is very bright up here. Is that normal? What is that big lamp? Who is holding it up?'],w:['I will go back down now. The dark has never once hit me in the face.'],l:['The lamp is WARM. I like it. I am staying until Friday.']},
  g:{n:'Fern the Younger',t:'Grass',c:'#5ab04a',why:'Trying to touch the ground for once',hi:['I grew up in a tree. I came down for this. The ground is so FLAT. It just keeps being there.'],w:['I am going home. Down here, when you lose, you have nowhere to fall. It is unsettling.'],l:['I like the ground! It is where I WON!']},
  h:{n:'Clear Winnie',t:'Magic',c:'#7ad8e8',why:'Made an invisible monster. Lost it',hi:['I had a better team. One of them is invisible. I put him down for a moment in March.'],w:['It would have gone differently with Gerald. He may be here. GERALD?'],l:['Gerald? Was that YOU helping? Good boy, wherever you are.']},
  i:{n:'Lamplighter Mo',t:'Fire',c:'#e8a83a',why:'Wants one evening off',hi:['Four hundred lanterns. Every night. And it is ALWAYS night. If I win, they get an apprentice.'],w:['Four hundred and one. They have added one since we started.'],l:['An APPRENTICE! I will name them Also Mo!']},
  j:{n:'Big Soup Inga',t:'Water',c:'#d86a4a',why:'Feeding a town that says it is not hungry',hi:['You are thin. Your monsters are thin. After this you will both sit down and nobody is leaving until I say.'],w:['You fight well on an empty stomach. Imagine if you LISTENED. Soup. Now.'],l:['I win, so you eat. Those were always the stakes. I just had not told you.']},
  k:{n:'Tumbleweed Tess',t:'Wind',c:'#c8783a',why:'Waiting for the other half of a duel',hi:['A man told me to meet him here at noon. He did not say which noon. You will do.'],w:['Good. That would have been embarrassing in front of him. If he comes.'],l:['Quick. That is what they will say. She was quick and she was PUNCTUAL.']},
  l:{n:'Tethered Tom',t:'Wind',c:'#58b8d8',why:'Afraid of heights, lives on a cliff',hi:['I am roped to that pillar. It is not a strategy. Please do not make me explain it to the crowd.'],w:['Can somebody undo the knot? Slowly. SLOWLY.'],l:['I let go of the pillar! For a whole second! Did you SEE?']},
  m:{n:'Professor Tibia',t:'Dark',c:'#d8ccb0',why:'Proving a theory about the big skeleton',hi:['My theory: it is not dead. It is resting. Nobody will fund this. So here I am, resting nothing.'],w:['The skull hummed when you won. Write that down. Somebody write that DOWN.'],l:['Funding! At last! I shall buy it a very large blanket.']},
  n:{n:'Mister Mirrors',t:'Mental',c:'#e84f9a',why:'Lost in his own funhouse for two years',hi:['Are you real? Say something only a real person would say. No? Then we fight. It is how I check.'],w:['Ow. You are real. That is wonderful news. Which way is out?'],l:['I beat a reflection! Or a child! Either way!']},
  o:{n:'Cold Clement',t:'Water',c:'#6a88b8',why:'Only cold person in a hot town',hi:['I live next to a volcano and I am chilly. Everyone laughs. The prize money is for socks.'],w:['It is all right. I was warm for a minute there. Thank you for that.'],l:['SOCKS! Wool ones! TWO pairs!']}
};
for(const k in RIVAL)LOOKS['rv_'+k]=RIVAL[k].look;
Object.keys(LOCAL).forEach((k,i)=>LOOKS['lc_'+k]=lk(LOCAL[k].c,['#f6c79c','#8a5a3a','#dba577','#70462c','#f3d1b0'][i%5],['#5a3320','#1d1626','#e9c14c','#c8502e','#d9d3ea','#3a2030'][i%6],i%3?null:shade(LOCAL[k].c,-.4),['#3a3560','#5b4636','#37477d'][i%3],i%2?{long:1}:i%4?{}:{beard:1}));
Object.assign(LEAD.c,{l:'Champion Goldie Sparrow',t:null,look:lk('#ffcf2e','#dba577','#c8502e','#d63447','#3a1a2a',{long:1}),hi:['Nobody has taken this cup from me. I polish it every morning. I have grown very attached to my own reflection.','They have already engraved my name. It would be such a bother to change it.'],bye:['Take it. Quickly, before I make a speech. No. I am making a speech. "Ow." Thank you all.'],no:['Close! I will describe it as closer when I tell it. Come back.']});
LOOKS.ld_c=LEAD.c.look;
/* who a key stands for */
const entrant=(k,t)=>{if(k==='P')return{n:'You'};if(k==='L'){const D=LEAD[t];return{n:D.l,t:D.t?[D.t]:null,look:'ld_'+t,why:'Holds the ribbon',lead:1}}const id=k.slice(2);return k[0]==='r'?{id,rival:1,...RIVAL[id],look:'rv_'+id}:{id,...LOCAL[id],t:[LOCAL[id].t],look:'lc_'+id}};
const FSIZE=[4,6,8,10,12,14,16],fieldOfRib=id=>FSIZE[Math.min(6,ribN()-(rib().won[id]?1:0))];
function drawField(id){
  const R=rib(),rb=Math.max(0,Math.min(6,ribN()-(R.won[id]?1:0))),n=FSIZE[rb],size=n<=4?4:n<=8?8:16;R.tries=(R.tries||0)+1;
  const r=makeRng(W.seed+'field'+id+R.tries),slot=Array(size).fill(null);slot[0]='P';slot[size-1]='L';
  const bye=(size===8?[6,3]:[14,3,5,11,9,13]).slice(0,size-n);for(const i of bye)slot[i]='-';
  const ro=r.shuffle(Object.keys(RIVAL).filter(k=>k!=='bag')).sort((a,b)=>met(a).m-met(b).m),pick=ro.slice(0,Math.min(7,rb?2+rb:2)).map(k=>'r:'+k),put=(i,k)=>{if(slot[i]===null){slot[i]=k;return true}return false};
  if(rb){put(1,'h:'+id);if(rb===2||rb===4)put(2,'r:bag');if(rb===6)put(4,'r:bag')}
  const order=[1,2,4,8,10,12,6,...slot.keys()].filter((i,q,a)=>i<size&&a.indexOf(i)===q),rest=r.shuffle(Object.keys(LOCAL).filter(k=>k!==id)).map(k=>'h:'+k);if(!rb&&slot[1]===null&&size>4)rest.unshift('h:'+id);
  for(const i of order)if(slot[i]===null)slot[i]=pick.length?pick.shift():rest.shift();
  R.run={v:2,t:id,k:R.tries,rb,n,rd:[slot],res:{}};return R.run;
}
const ringRun=id=>{const q=rib().run;return q&&q.v===2&&q.t===id?q:drawField(id)};
const ringBase=id=>{const t=W.towns.find(q=>q.id===id);return id==='c'?Math.min(44,12+S.cup.n*5):stadLv(t)};
const ringLvl=(run,k)=>Math.min(49,ringBase(run.t)+(k==='L'?(run.rb>1?3:run.rb+1):k==='r:bag'?3:(k[0]==='r'?1:0)+Math.min(2,run.rd.length-1)));
/* the same person always brings the same friend, and it grows up with them */
function entrantTeam(run,k){
  const e=entrant(k,run.t),lv=ringLvl(run,k),day=k==='L'&&run.t==='n'?run.k:'',T=themeTeam('ent'+k+(k==='L'?run.t+day:'')+Math.floor(lv/6),e.t,lv,k==='L'?(run.rb>1?2:1):e.id==='bag'?2:e.rival?Math.min(2,Math.floor(run.rb/2)):run.rb>3?1:0);
  if(e.rival&&e.id!=='bag'){const r=makeRng(W.seed+'friend'+e.id),worm=e.id==='otto'&&met('otto').m>1,L=SP.filter(s=>!s.queen&&!s.titan&&s.rar<=1&&(worm?s.ph.torso==='worm':s.types.some(t=>e.t.includes(t)))),c=spawn(r.pick(L.length?L:SP.filter(s=>s.rar<2)),Math.min(50,lv+(worm?2:1)),r);c.learn=[];if(run.rb)boostMoves(c,r,run.rb>3?2:1);const nk={pim:'Biscuit',crust:'Sourdough',otto:worm?'Button':'Specimen '+(met('otto').m?'53':'41'),gus:'Silver',ilse:'Deadline',rook:'Envelope',hob:'Bramble'}[e.id];c.nick=nk;if(run.rb>1&&e.id!=='hob')c.w=r.pick(['rapier','khopesh','shamshir','jian']);c.hp=maxHp(c);T[2]=c}
  return T;
}
/* everyone else's results. Leaders are hard to shift, but it happens */
const pull=k=>k==='r:bag'?60:k==='L'?9:k[0]==='r'?2.6:1;
function decide(run,m){
  const a=run.rd[run.rd.length-1],x=a[m*2],y=a[m*2+1];if(x==='-')return y;if(y==='-')return x;if(run.res[m])return run.res[m];
  const r=makeRng(W.seed+'res'+run.k+'r'+run.rd.length+'m'+m);return run.res[m]=r()<pull(x)/(pull(x)+pull(y))?x:y;
}
function nextRound(run,mine){const a=run.rd[run.rd.length-1],b=[];for(let m=0;m<a.length/2;m++)b.push(m===0?mine:decide(run,m));run.rd.push(b);run.res={}}
const roundName=l=>l===2?'Final':l===4?'Semifinal':l===8?'Quarterfinal':'First round';
const news=s=>rib().news=s,plain=s=>s.replace(/^the /,'');
function ringOpp(run){return run.rd[run.rd.length-1][1]}

/* ---------- the bracket on the wall ---------- */
function bracketView(run){
  const size=run.rd[0].length,cols=[];for(let l=size,i=0;l>=1;l/=2,i++){const a=run.rd[i],nx=run.rd[i+1];cols.push(el('div',{style:'justify-content:flex-start;gap:6px;min-width:0'},el('b.bh',{style:'font-size:15px'},l===1?'Ribbon':roundName(l)),el('div.lane',{style:'gap:3px'},Array.from({length:l},(_,j)=>{const k=a&&a[j];if(!k)return el('div.bk.tbd',{style:'font-size:12px;padding:2px 6px'},'?');if(k==='-')return el('div.bk.tbd',{style:'font-size:12px;padding:2px 6px'},'Bye');const e=entrant(k,run.t),out=nx&&nx[j>>1]!==k||run.res[j>>1]&&!nx&&run.res[j>>1]!==k;return el('div.bk'+(k==='P'?'.you':'')+(out?'.out':''),{style:'font-size:12px;padding:2px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis',title:e.why?`${e.n}: ${e.why}`:e.n},e.n)}))))}
  return el('div.bracket',{style:`margin:12px 0;gap:8px;grid-template-columns:repeat(${cols.length},minmax(0,1fr))`},cols);
}
function ringPanel(id){
  const t=W.towns.find(q=>q.id===id),D=LEAD[id],R=rib(),run=ringRun(id),a=run.rd[run.rd.length-1],k=ringOpp(run),e=entrant(k,id),fresh=run.rd.length===1&&!run.on,re=()=>ringPanel(id),won=!!R.won[id],lv=ringBase(id);
  const others=[];for(let m=1;m<a.length/2;m++)if(a[m*2]!=='-'&&a[m*2+1]!=='-')others.push(m);
  openPanel(id==='c'?'The Splice Cup':t.n+' Tournament',shade(D.c,-.25),()=>[
    el('div',{style:'display:flex;gap:14px;align-items:center'},ribbonPic(id,won,72),el('div',el('b',`${D.r}: ${run.n} trainers, one ribbon`),el('p',{style:'margin:4px 0'},`Lose once and you are out. ${D.t?`${D.t} moves hit 15% harder on this floor, for both sides.`:'Nobody knows what the leader will bring.'}${won&&id!=='c'?' You have this ribbon already, so everyone is five levels up.':''}`),el('small',`Levels ${lv} to ${Math.min(50,lv+4)}. Everyone is healed between rounds. The field grows with every ribbon you hold.`))),
    el('div.row',{style:'margin-top:10px'},el('button.big.coral',{disabled:S.party.length<3,onclick:()=>ringRound(id)},fresh?'Enter the tournament':`Fight ${e.n}`),run.on?el('button',{onclick:()=>{R.run=null;save();re()}},'Withdraw'):null),
    bracketView(run),R.news?el('p.tiny',{style:'font-style:italic'},`The Ribbon Gazette: ${R.news}`):null,
    el('h3',`Your ${roundName(a.length).toLowerCase()}: ${e.n}`),el('p',`${e.why}. ${e.t?`Favours ${e.t.join(' and ')}.`:'Favours no type in particular.'}${e.rival&&met(e.id).m?` You have met ${met(e.id).m===1?'once':met(e.id).m+' times'}.`:''}`),trioPick(re),
    others.length?el('h3','Also this round'):null,others.length?el('div.list',others.map(m=>{const x=entrant(a[m*2],id),y=entrant(a[m*2+1],id),w=run.res[m];return el('div.item',el('div',el('b',`${x.n} against ${y.n}`),el('small',w?`${entrant(w,id).n} went through.`:'You could face the winner later. Watch and take notes.')),w?null:el('button',{onclick:()=>ringWatch(id,m)},'Watch'))})):null].filter(Boolean));
}
/* a seat in the front row */
async function ringWatch(id,m){
  const run=ringRun(id),a=run.rd[run.rd.length-1],kx=a[m*2],ky=a[m*2+1],x=entrant(kx,id),y=entrant(ky,id);run.on=1;closePanel();mode='talk';
  const r=await startBattle(entrantTeam(run,kx),entrantTeam(run,ky),{trainer:1,smart:1,stadium:1,spectate:1,hall:id,floor:LEAD[id].t,skill:.8,myName:x.n,myLook:LOOKS[x.look],foeName:y.n,look:LOOKS[y.look],stake:roundName(a.length)});
  run.res[m]=r.over==='win'?kx:ky;mode='world';$('hud').hidden=false;hud();save();toast(`${entrant(run.res[m],id).n} goes through.`);ringPanel(id);
}

/* ---------- your matches ---------- */
async function ringRound(id){
  const run=ringRun(id),D=LEAD[id],R=rib();run.on=1;let k=ringOpp(run);const size=run.rd[run.rd.length-1].length,lines=(e,l)=>say(e.n,l,LOOKS[e.look]);
  $('sheet').hidden=true;panelClose=null;mode='talk';
  /* Nobody Special does not stay for the interesting part, until the last time */
  if(k==='r:bag'&&run.rb<6){
    const p=run.rd[run.rd.length-2],b=met('bag'),beat=p&&[p[2],p[3]].find(q=>q&&q!=='-'&&q!=='r:bag');await say('An empty corner',RIVAL.bag.note[Math.min(1,b.f.note||0)],LOOKS.rv_bag);b.f.note=(b.f.note||0)+1;
    k=beat||'h:'+makeRng(W.seed+'sub'+run.k).pick(Object.keys(LOCAL).filter(q=>!run.rd[0].includes('h:'+q)));run.rd[run.rd.length-1][1]=k;news('A trainer with a paper bag on their head left by the window. Officials are "looking into it".');await say('Cup Official',[`Then the place goes to ${entrant(k,id).n}. Take your corners, please!`],LOOKS[5]);save();
  }
  const e=entrant(k,id),lv=ringLvl(run,k),M=e.rival?met(e.id):null,sc=e.rival?e.s[Math.min(M.m,e.s.length-1)]:{hi:e.lead?D.hi:e.hi,w:e.lead?null:e.w,l:e.lead?D.no:e.l};
  let gone=false;
  if(sc.dive){const c=lv*30+150,q=await say(e.n,[...sc.hi,`${c} coins, and all you have to do is trip. What do I tell her?`],LOOKS[e.look],['No. We fight.',`Take the ${c} coins and lose`]);mode='talk';
    if(q===1){M.f.dive=1;M.m++;S.coins+=c;gone=true;snd('up');await lines(e,['Smart. Magda never forgets a friend. She never forgets anything, actually.','Your monsters are looking at the floor. They do that. It wears off in about a week.']);news('A promising newcomer tripped over nothing today. The crowd was very quiet about it.')}
    else M.f.no=1}
  const won=!gone&&await bout({n:e.n,look:e.look,hi:sc.dive?['Your funeral. Hers, really. She has a LOT of money on this.']:sc.hi},entrantTeam(run,k),{hall:id,floor:D.t,boss:k==='L'||size===2});
  if(!gone&&M){M.m++;if(won)M.w++}
  if(!won){
    if(!gone)await lines(e,sc.l);nextRound(run,k);while(run.rd[run.rd.length-1].length>1)nextRound(run,decide(run,0));const c=run.rd[run.rd.length-1][0],ch=entrant(c,id);
    if(!gone)news(c==='r:gus'?'GUS WINS. We repeat: GUS WINS. His mother has been told to sit down.':`${plain(ch.n)} took the day in ${W.towns.find(q=>q.id===id).n}. You were beaten by ${e.n}, who "had a nice time".`);
    if(c==='r:gus')met('gus').f.gold=1;mode='world';R.run=null;save();hud();
    if(c==='r:gus')await say('Gus Second',['I... that was the LAST one. That was the last round and I was still standing up.','GOLD. Look at it. Look how much it is not silver. I have to go. I have to tell a quilt.'],LOOKS.rv_gus);else toast(`${ch.n} went on to win the tournament.`,4500);
    return ringPanel(id)}
  const last=size===2,prize=Math.round((last?22:5+2*run.rd.length)*lv*(R.won[id]?.6:1));S.coins+=prize;
  if(sc.w){let q=null;if(sc.ask){q=await say(e.n,sc.w,LOOKS[e.look],sc.ask);mode='talk'}else await lines(e,sc.w);
    if(e.id==='crust'&&sc.ask){if(q===0&&S.coins>=200){S.coins-=200;M.f.paid=1;await lines(e,['I cannot take... this is... you will never pay for bread again. Do you understand me? NEVER.'])}else await lines(e,[q===0?'You have not got it either! Ha! Oh, we are a pair. It was a kind thought.':'Luck. Yes. I will put it with the flour.'])}
    if(e.id==='gus'&&sc.ask){M.f.tip=q;await lines(e,[q===0?'Your MONSTERS. Not the ribbon. Huh. I have never asked mine how they feel about silver.':'Not at ALL? In there? It must be so quiet. I would like to try that.'])}}
  hud();
  if(!last){nextRound(run,'P');mode='world';toast(`Through to the ${roundName(size/2).toLowerCase()}. ${prize} coins.`);if(run.rd[run.rd.length-1].length===2&&ringOpp(run)!=='L')news(`UPSET! ${LEAD[id].l} is out! ${entrant(ringOpp(run),id).n} reaches the final and seems as surprised as anyone.`);save();return ringPanel(id)}
  /* the ribbon */
  R.run=null;const up=k!=='L';mode='talk';await say(D.l,up?[`I lost to somebody, who lost to somebody, who lost to you. I have done the sum twice and I would like to sit down.`,`Take the ${D.r}. I had it ironed for somebody else, but it suits you.`]:D.bye,LOOKS['ld_'+id]);if(!R.won[id]&&LEAD_TAIL[Math.min(7,ribN()+1)]){mode='talk';await say(D.l,[LEAD_TAIL[Math.min(7,ribN()+1)]],LOOKS['ld_'+id])}mode='world';
  const first=giveRibbon(id);if(first){const g=lv<18?'gring':lv<32?'mutagen':'catalyst';S.bag[g]=(S.bag[g]||0)+2;S.bag.revive=(S.bag.revive||0)+1}
  news(r1([`${S.party[0]?nameOf(S.party[0]):'A monster'} and friends take the ${D.r}. ${run.n-1} trainers go home and blame the floor.`,`Another ribbon falls. ${plain(D.l)}: "Ow."`,`${D.r} won. Witnesses describe the winner as "smouldering".`]));
  P.cue=['cheer',1200];if(id==='c')return cupPrize(D.l,prize);
  snd('win');checkGoals();save();ribbonShow(id,`${D.l} pins it on you${first?`, along with ${prize} coins and a bag of supplies`:` again, and hands over ${prize} coins`}. You came through a field of ${run.n}.`);
}

/* ---------- the lobby: the people on the wall are standing right there ---------- */
const alive=(run,k)=>run.rd[run.rd.length-1].includes(k);
async function lobbyChat(n,id,k){
  const run=ringRun(id),e=entrant(k,id),M=e.rival?met(e.id):null,here=run.rd[0].includes(k),out=here&&!alive(run,k);
  if(e.id==='crust'&&M.f.paid&&M.f.fed!==run.k){M.f.fed=run.k;S.bag.bun=(S.bag.bun||0)+3;snd('up');save();hud();return say(e.n,['There you are! Two honey buns, and one for each of the team. They work like tonics. I do not know why. I stopped asking the oven questions.','Eat. Fight. Sit down in between.'],LOOKS[e.look])}
  if(e.id==='gus'&&M.f.gold&&!M.f.told){M.f.told=1;save();return say(e.n,['I WON one! A whole one! My mother has unpicked the quilt. She says she needs to rethink the middle.'],LOOKS[e.look])}
  if(e.id==='rook'&&M.f.dive&&M.m===1)return say(e.n,['Easy money, was it? Funny how it does not feel like it was easy OR money.'],LOOKS[e.look]);
  if(e.rival)return say(e.n,[out?e.out:e.chat[Math.min(M.m,e.chat.length-1)]],LOOKS[e.look]);
  return say(e.n,out?[r1(['I am out. I am staying for the snacks.','Beaten fair and square. Mostly square.'])]:[`${e.why}. That is what they put on the board about me. It is not wrong.`,r1(['See you on the floor, maybe.','Good luck. Not too much.'])],LOOKS[e.look]);
}
function ringLobby(R,who,id){
  const run=ringRun(id),ks=run.rd[0].filter(k=>k!=='P'&&k!=='L'&&k!=='-').sort((a,b)=>(b[0]==='r')-(a[0]==='r'));
  [[3,3],[13,3],[5,7],[11,7],[2,6]].forEach(([x,y],i)=>{const k=ks[i];if(!k||R.npcs.some(n=>n.x===x&&n.y===y))return;const e=entrant(k,id),n=who(x,y,e.n,[''],{look:e.look});n.dir=x<8?2:1;n.act=()=>lobbyChat(n,id,k)});
}

/* ---------- where it all goes: the top of the stairs ---------- */
const champHi=m=>met('bag').m?['There you are. You recognise the voice, do you? Yes. It was me. The bag was very hot.','Eleven years I have been up here, because nobody could beat me and the rule says I stay until somebody does. I started sneaking out at night to look for them.','I found you. So do not you DARE be gentle. Make it LOUD.']:met('bag').f.note?['You got my notes. I had to run every time. They count us at midnight.','Eleven years, and nobody could send me home. Make it LOUD.']:m.hi;
async function epilogue(){
  const c=k=>met(k),go=(k,l,look)=>say(k,l,LOOKS[look]);mode='talk';
  /* visitors, the morning after everything comes back */
  await go('Marrow Vale',['I walked home. I had to stop and ask somebody where it was.','They gave me soup. In the DAYTIME.'],'lm_4');
  if(c('hob').m){mode='talk';await go('Old Hob',['I said sorry to Marrow for running. Eleven years late. She said that she would have run as well.','Then we went back up, Bramble and I, one step at a time. You can see the duck pond from there. She was right.'],'rv_hob')}
  if(c('pim').m){mode='talk';await go('Pim Thistle',['I found her. I got as far as "Wren".'],'rv_pim');mode='talk';await go('Wren Thistle',['Obviously I was coming home. I was only... He had put my supper out. The carrots were not touching.'],'wren')}
  if(c('otto').m>1){mode='talk';await go('Duchess Ottoline',['I had left the door open. He was on the cushion.','He was not alone. There were fifty-three of them on the step, all looking at me. I have had to buy a great many cushions.'],'rv_otto')}
  if(c('crust').m){mode='talk';await go('Bellamy Crust',['Forty buns, and it was not enough. I am out of flour! I have never been so happy to be out of flour!'],'rv_crust')}
  if(c('gus').m){mode='talk';await go('Gus Second',['There was a queue. All the way round the corner. I was second in it.','It was lovely.'],'rv_gus')}
  if(c('rook').m){mode='talk';await go('Rook Halloway',[c('rook').f.dive?'I gave Magda her money back. Yours and mine. She counted it twice.':'Magda had everything on you losing. She is selling the chairs.','They have stopped looking at the floor. They look at me now. All day. It is quite a lot.'],'rv_rook')}
  if(c('ilse').m){mode='talk';await go('Ilse Quill',['I read page nine out to Humphrey. He thought about it for a while, and then he ate it. Nobody has to stay up there again.','I wrote it all down. Then I left one name out. She had told everybody herself, by then. Door to door.'],'rv_ilse')}
  else{mode='talk';await go('Gatekeeper Humphrey',['There was a page that said the Champion must stay in the dome. I have eaten it. Nobody has to stay up there again.'],6)}
  mode='world';
}
LOOKS.wren=lk('#d63447','#f6c79c','#b5482a',null,'#5b4636',{long:1});
