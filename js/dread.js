/* What is wrong with this place. Every ribbon is a stitch, and the player is pulling them out.
   dread(): 0 on the first morning, 1 to 4 as the ribbons come loose, 5 once the thing underneath has been let go. */
const dread=()=>{if(typeof S==='undefined'||!S||mode==='title')return 0;if(S.end==='loose')return 5;if(S.end==='hold')return 1;const n=S.rib?ribN():0;return n>=7?4:n>=5?3:n>=3?2:n>=1?1:0};
U.uDread={value:0};POST.uDread=U.uDread;
let dreadK=0;const dreadTick=dt=>{dreadK+=(dread()-dreadK)*Math.min(1,dt*.6);U.uDread.value=mode==='title'?.5:dreadK/5+(dreadK>2.5?Math.pow(Math.max(0,Math.sin(performance.now()/620)),8)*.05*(dreadK-2):0)};

/* ---------- people go missing ---------- */
const LOST_=[0,0,.2,.38,.55,.66],goneOf=t=>(W.gone||[]).filter(n=>n.town===t);
function thinOut(){if(!W)return;W.gone=W.gone||[];const k=LOST_[dread()];if(!k)return;W.npcs=W.npcs.filter(n=>{if(!n.town||n.act||n.q||n.trainer||hashStr(S.seed+n.id)%100>=k*100||Math.abs(n.x-S.x)+Math.abs(n.y-S.y)<9)return true;W.gone.push(n);W.solid[W.I(n.x,n.y)]=0;return false});W.nb=null}
const DARK_TALK=[[],
  [['Did you hear it last night? No. Good. Neither did I.'],['The dogs will not go near the stadium. We do not have dogs. Somebody\'s dogs.'],['You won the ribbon. Congratulations. It was very quiet afterwards. Did you notice how quiet?'],['The well tastes of coins. Drink the rain.'],['My monster has started sleeping with its eyes open. It faces the floor.'],['There is a hum. You stop hearing it after a day. That is the part I do not like.']],
  [['{m} went out for wood on Tuesday. The wood came back.'],['We used to have more houses. I have counted. Nobody else remembers the other houses.'],['Do not fuse anything after dark. The machine runs for longer than it should. It is making room.'],['I found a tooth in the garden. Then a row of them. Then I stopped digging.'],['The leader cried after you left. Not because of losing.'],['My wild one came back to me. I released it in spring. It has more legs now.'],['Ask yourself where the donors go. I did. I do not sleep.']],
  [['{m} is at the window most nights. We do not open the window. {m} was very tall, at the end.'],['It is under the road. You can feel it through your shoes. It turns when you win.'],['I put my ear to a soul ring. Somebody inside was asking for their mother.'],['We drew lots. I am not allowed to say for what.'],['They are not animals. They were never animals. Look at the hands on that one.'],['You could stop. Has anybody told you that you could stop?'],['The children play a game where one of them is the floor.']],
  [['There were nine of us on this street.'],['It said my name through the drain. It said it with {m}\'s voice.'],['You have all seven. Then it is already done, and I would like to sit down.'],['I sewed my door shut. From the inside. I can hear it undoing the stitches.'],['Take my monster. Please. It has started to look like me.'],['You are the only one it is not hungry for. Have you wondered why?'],['Do not say sorry. It listens for sorry.']],
  [['Good morning. It is morning. It says that it is morning.'],['I am {m}. I am also the others. We are very comfortable.'],['Everybody is together now. You did that. Thank you. Thank you. Thank you.'],['Would you like to lie down on the grass? It is warm. It is breathing.'],['There is still some of me left. Please go before I turn round.']]];
const TOWN_DARK={a:'The bench is gone. Dill sat down on it one evening, and in the morning they were both gone.',b:'The Fusion Lab was running all night. Nobody was inside. Something was inside.',c:'They sold every ticket. When the lights came on, all the seats were empty, and warm.',d:'The maple is bleeding. We put a bucket under it. The bucket is empty every morning.',e:'The tide went out and did not come back. You can see what it was covering.',f:'It stopped knocking. It is in the walls of the shaft now. It is in the walls.',g:'Three people climbed the tall tree. We can still hear them. They sound happy. They have been up there a month.',h:'The glass has faces in it now. I did not put them there. I know one of them.',i:'The clock struck midnight. After nine years. Nobody knows what to do.',j:'We let the fire go out. Only for a minute. There were eleven of us.',k:'The windmill has been pumping for three days. It is not air.',l:'Somebody came back down on a kite string. It was only the string, really, and what was tied to it.',m:'The rib cage moved. It breathed in. It has not breathed out.',n:'The wheel stopped. We went up to let them out. They had been up there since opening day.',o:'The street is not warm because of the volcano.'};
function darkLines(n){const d=dread();if(!d||!n.town||hashStr(n.id+d)%100>=[0,45,72,92,100,100][d])return null;const C=S.chat=S.chat||{},k=C[n.id]=(C[n.id]||0)+1,g=goneOf(n.town),m=g.length?g[k%g.length].n:'My brother';if(d>1&&d<5&&k%3===1&&TOWN_DARK[n.town])return[TOWN_DARK[n.town]];return DARK_TALK[d][(hashStr(n.id)+k)%DARK_TALK[d].length].map(l=>l.replaceAll('{m}',m))}

/* ---------- home ---------- */
const HOME_DARK={mom:[null,
  ['You won a ribbon. Let me see it.','Is that... no. It is only that I had one like it. When I was your age. I gave it back.','Eat something. Stay in tonight.'],
  ['You are talking in your sleep. Your father wrote it down. It is not words. It is directions.','Three ribbons. You could put them back. People have put them back.'],
  ['There is something in the garden that has my voice. If I call you from outside, I am not outside. Do you understand me?','I am always in here. I am in here now. Look at me. Say it.'],
  ['I knew what they were. All of us knew. You were so happy, and it was only the first one, and I thought: let them have the first one.','I should have burned that letter. I should have burned that whole purple hat.','Come here. You are so cold. Come here.'],
  ['You are home. You are home. Sit. Your father is asleep. He is asleep. He is asleep under the floor.','Supper is ready. It has been ready. Open your mouth.']],
 dad:[null,
  ['A ribbon! That is... good. That is good. Is it heavy? They told me it would be heavy.'],
  ['I went in for one, you know. Before you. I got two, and then my monster would not look at me any more.','I took it out to the long grass and I opened the ring. I never told your mother what was in it by then.'],
  ['The hat turned up. The one that got eaten. It was on the doorstep, folded.','There was hair in it. It was my hair.'],
  ['I have boarded up the cellar. We do not have a cellar.','If you go up those stairs, do not lose. And do not win, either. God. I do not know what I am telling you.'],
  ['Come and stand where I am standing. It does not hurt. It only hurts until you stop being the one it hurts.']],
 lab:[null,
  ['One ribbon already. How did it feel, coming off the wall? Did it pull? Like a thread?','No reason. Science. Do keep going.'],
  ['You want to know where they come from. The kinds. Two hundred kinds, on an island you can walk across.','I will show you a drawing. It is one animal. It was always one animal. Somebody cut it up, and buried the big part, and the small parts got up and walked away.'],
  ['The soul rings are my design. I am very proud of them. I told everybody that they were for catching.','They are for collecting. It cannot come back together if we only let it have the bodies.'],
  ['My sister was the last one to try to close it. I have her in a jar. She is that one. She likes you.','Seven stitches. Seven ribbons. I could not pull them out myself, dear, they know my hands. I needed somebody nobody would think to stop.','Go up the stairs. Finish it. I want to SEE it.'],
  ['Isn\'t it wonderful? Isn\'t it whole?','It used my hands to write you a letter. The letter says come here. Come here. Come here.']]};
const darkHome=(k,who,look)=>{const d=dread(),key=k+'_d'+d;if(!d||!HOME_DARK[k][d]||S.got[key])return null;S.got[key]=1;save();return say(who,HOME_DARK[k][d],look)};
{const m=momTalk,d=dadTalk,l=labTalk;momTalk=async()=>{if(!early()&&S.got.momHug){const q=darkHome('mom',MOM,LOOKS.mom);if(q){await q;healAll();S.rest='a';save();return}}return m()};dadTalk=async()=>(!early()&&S.got.dadCoins&&darkHome('dad',DAD,LOOKS.dad))||d();labTalk=async()=>(S.got.labThanks&&darkHome('lab','Professor Tansy',TANSY))||l()}
/* the hosts know. The more ribbons you hold, the less they pretend */
const LEAD_TAIL=[null,'You felt that. Under the floor. You will tell yourself that it was the crowd.','I was told to hold on to it until somebody took it from me fairly. I am sorry that you were fair.','Do you know what I dreamed, the night before you came? I dreamed that my hands were empty and the ground was laughing.','I tried to lose it, once. I threw it in the sea. It was on my pillow in the morning. It was wet.','Please leave quickly. I would like to say goodbye to my team while they are still my team.','Six. That is six. You could turn round. I would not tell anybody. I would kiss your shoes.','That was the last one that was holding.'];

/* ---------- after each ribbon, once you are outside ---------- */
const OMEN=[null,
  ['The ribbon is damp. It was dry when they pinned it on you.','Something a long way under the road turns over, the way you turn over when a light goes on.','Then it is a nice day again.'],
  ['Every bird on the island goes up at once. They do not come down.','You wait for them to come down.'],
  ['The ribbons have stuck together in your pocket. When you pull them apart there is a sound like thread, and somebody, somewhere, screams.','Look at the edges. They were never pinned to anything. They were sewn to it.'],
  ['The grass is lying flat in a line that goes from the stadium to your feet.','Your lead monster is standing between you and the ground. It is shaking. It will not say why.'],
  ['One of your soul rings is warm. You hold it to your ear.','"...is it over? Is it over? Is it over? Is it..."','You put it at the bottom of the bag, under the others. The others start.'],
  ['You count the houses on the way out of town. You count them again.','There is a door standing in the field with no house round it. It is open a little. It was not open when you started counting.'],
  ['The last stitch comes out by itself.','Far off, in the middle of everything, the great bell in the dome rings once. It has never had a bell.','All your monsters turn to face it. All of them. The ones in the rings, too. You can feel them turning.']];
async function omen(){
  const n=S.omen;S.omen=0;if(!n||!OMEN[n]||!isFree())return;P.path=[];after=null;keys.clear();hold=null;mode='talk';snd('boom');if(!isStill.matches)camKick=.5;P.cue=['startle',800];if(P.trail)P.trail.cue=['startle',800];await wait(900);const f=$('flash');
  await say('',OMEN[n],null);snd('thud');if(!isStill.matches)camKick=.25;mode='world';thinOut();save(true);hud();if(n===3)toast('Monsters that fall in battle may now be scarred.',5200);
}
/* ---------- stakes: from the third ribbon on, falling in battle leaves a mark ---------- */
const SCARS=['a jaw that no longer closes','an eye that stays open','a seam that keeps coming undone','a hand that belongs to something else','a second heartbeat, out of time','a voice that is not its own'];
function scarTeam(team){if(dread()<2||S.end==='hold')return;for(const b of team){const c=b.c;if(c.hp>0||(c.scars||0)>=5||live()>[0,0,.35,.55,.7,.8][dread()])continue;c.scars=(c.scars||0)+1;toast(`${nameOf(c)} gets up with ${SCARS[(hashStr(c.id)+c.scars)%6]}. Scar ${c.scars} of 5: all stats down ${c.scars*3}%.`,5600)}}
const scarRow=(c,re)=>c.scars?el('div.item',{style:'margin-top:8px'},el('div',el('b',`${c.scars} scar${c.scars>1?'s':''}`),el('small',`All stats down ${c.scars*3}%. It is trying not to let you see.`)),el('button.coral',{disabled:!S.bag.mutagen,onclick:()=>{S.bag.mutagen--;c.scars--;c.hp=Math.min(c.hp,maxHp(c));snd('fuse');save();re()}},`Cut it out (Mutagen, ${S.bag.mutagen||0})`)):null;

/* ---------- the bottom of the stairs is not the bottom ---------- */
function firstOne(lv){
  const r=makeRng(S.seed+'first'),mk=(n,o,k)=>{const c=spawn(SP.find(s=>s.nm.join('')===n),Math.min(50,lv+k),r,{special:1});Object.assign(c.g,Object.fromEntries(Object.entries(o).map(([a,b])=>[a,[b,b]])));c.nick=['What It Took','What It Kept','The First One'][k];boostMoves(c,r,2);c.hp=maxHp(c);return c};
  return[mk('Venomarch',{sz:1.5,hue:352,hue2:20,pat:'veins',tone:'blood',eye:'many'},0),mk('Tatterking',{sz:1.7,hue:350,hue2:30,torso:'cage',pat:'veins',tone:'void',head:'hollow',back:'spikes'},1),mk('Blacklarder',{sz:2.3,hue:356,hue2:44,pat:'veins',tone:'blood',eye:'many',ear:'antler',back:'spikes'},2)];
}
async function theUnder(){
  const dead=(S.made.lost||[]).slice(-6),V=LOOKS.lm_4,vale=l=>{mode='talk';return say('Marrow Vale',l,V)};
  await vale(['No. No, no. You should not have been able to... I was TRYING.','It is not a title. Did nobody tell you? Champion. It is not a title, it is a CORK.','Eleven years I have been standing on it.']);
  snd('boom');if(!isStill.matches)camKick=1;mode='talk';await say('',['The floor of the arena opens along a seam. It has always been a seam.','Two hundred kinds of monster were cut from something. It has been awake the whole time, and it would like them back.',dead.length?`It speaks in the voices it has. You know some of them. ${dead.join('. ')}. You put them in the machine yourself.`:'It speaks in the voices it has. It is still learning yours.'],null);
  for(;;){healAll();mode='talk';const r=await startBattle(S.party,firstOne(Math.min(48,leagueLv()+3)),{biome:'ember',story:1,boss:1,smart:1,noScar:1});mode='talk';if(r.over==='win')break;
    const k=await(mode='talk',say('Marrow Vale',['GET UP. Get up. Get up. It has got hold of my foot.'],V,['Get up','Not yet']));if(k===1){healAll();mode='world';rib().lg.run={done:4};save(true);toast('It waits. It is very good at waiting. Face Marrow Vale again when you are ready.',5200);return false}}
  healAll();mode='talk';await say('',['It folds back into the hole. It is not dead. It is not a thing that does that. It is only surprised.','The hole is about the size of a person. It has always been about the size of a person.'],null);
  mode='talk';const k=await vale2(V);S.end=k===0?'hold':'loose';S.omen=0;save(true);
  if(k===0){await say('',['You step onto the seam, and it closes under you, and it knows your weight.','Everything stops humming. You had forgotten that it was humming.','You may walk about by day. You will know when to come back. You will always know.'],null);mode='talk';await vale(['You did not have to... thank you. Thank you. I am going to go and look at a cow.'])}
  else{await say('',['Nobody stands on the seam. It takes a moment to believe it.','Then it comes up, and it is so much bigger than the hole, and it is so gentle. It touches the top of your head on the way past.','It goes down the stairs, one at a time, towards the lights.'],null);mode='talk';await vale(['Oh.','Well. It is out of my hands, isn\'t it. It is out of everybody\'s.'])}
  mode='world';thinOut();return k===0;
}
const vale2=V=>say('Marrow Vale',['Somebody has to stand here. That is all that it ever was. Somebody has to stand here.','I can do it again. I can. Do not look at my hands. Or it could be you. Or it could be nobody, and we find out.'],V,['Stand on the seam','Let it go']);

/* ---------- what your own monsters are like, later on ---------- */
const MON_DARK=['It is looking at the ground between your feet.','It has been counting something. It gets to seven and starts again.','It puts itself between you and the door. There is no door.','It smells your hands for a long time.','When it sleeps, its lips move. It is saying the names of the ones you did not bring back.','It holds its own arm as if it belonged to somebody it used to know.','It is glad that you are here. You can tell. It is the only thing you can tell, any more.'];
/* rougher words for harder hits */
Object.assign(POW,{hit:['CRACK','THUD','CRUNCH','SPLIT'],blade:['SLASH','OPEN','CARVE'],big:['RUPTURE','SHATTER','BREAK'],block:['DENIED','CLANG'],magic:['SEAR','SCOUR'],lock:['CLICK'],seal:['TAKEN'],snap:['TORN LOOSE']});
Object.assign(ITEMS.ring,{t:'Throw it over something that is still breathing, then hold on until it stops fighting.'});Object.assign(ITEMS.gring,{t:'The same, with better teeth.'});Object.assign(ITEMS.tonic,{t:'Closes most of the wounds. Restores 60% of one monster\'s health.'});Object.assign(ITEMS.revive,{t:'Wakes a fallen monster at half health, whether it wants to or not.'});Object.assign(ITEMS.mutagen,{t:'Use when breeding or fusing to make something go wrong on purpose. Also cuts out one scar.'});
