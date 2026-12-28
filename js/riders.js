/* The people of the railway who are not like the others, the ticket game, and the line that was never on the map. */
const mtGhostNow=b=>b&&b.city==='c'&&b.d<0&&b.k==='plat'&&dread()>1&&!S.got.mtEnd&&!mtRuns();
const mtSay=(n,l,k,o)=>{mode='talk';return say(n,[].concat(l),k,o).then(r=>{mode='world';return r})};
function mtCameo(R,b,who){
  const c=b.city,d=b.d,h=mtHour(),K='mt:'+b.k+c+(d<0?'':d);
  if(K==='mt:platc'&&!S.got.mtEnd)who(7,2,'Odette Marsh',[''],{act:mtOdette,look:'mt_odette',dir:3});
  if(K==='mt:distc2'&&fkHourIs(7,21))who(12,8,'Pip',[''],{act:mtPip,look:'mt_pip',small:1});
  if(K==='mt:disti2'&&(h>=15||h<2)){who(17,8,'Doctor Obsidian',[''],{act:mtObsidian,look:'mt_obs'})}
}
/* ---------- the woman on the platform ---------- */
async function mtOdette(){
  const n=S.odette=(S.odette||0)+1,L=LOOKS.mt_odette,d=dread();
  if(mtGhostNow(room.b)){
    if(room.ts!==2){await mtSay('Odette Marsh',['Shh. Listen to the rail. There.','It comes at the time that is not on the board.'],L);room.tw=Math.min(room.tw,.3);return}
    const k=await mtSay('Odette Marsh',['There it is. Look. The same scratch on the third door. I made that scratch.','I have never once been brave enough to get on. I have only ever been brave enough to wait.'],L,['Go with her','Stay on the platform']);
    if(k===0){snd('door');enterRoom(mtB('car','c',-1,'gh',{from:'c',to:'c2',gh:1}))}return}
  const A=[['Is this the 1:40? No. No, it never is.','You go ahead, love. I am waiting for a particular one.'],['My Bramble and I were going to the seaside. I got off to buy her a bun. The doors shut.','She was very small. She had her nose on the glass.'],['They tell me there is no 1:40. They looked it up. I said, then look it down.','Forty-one years. She will be hungry.'],['I bring a bun every day. I eat it at the end of the day, so that it is not wasted.','Tomorrow, I bring another.']];
  const D=['It has started to stop here again. After one, when they put out the lamps. I hear the doors.','Come and stand with me. Any night, after one. I would like it if somebody else could see.'];
  await mtSay('Odette Marsh',d>1?D:A[(n-1)%A.length],L);
}
/* ---------- a boy with maps ---------- */
async function mtPip(){
  const d=dread(),L=LOOKS.mt_pip;if(S.got.pipMap)return mtSay('Pip',d>1?['You found the black line on it? I did not draw that one. I draw them at night and in the morning there is more.','Ask the old lady at Central. After one o\'clock. I am not allowed up.']:['No refunds! It will be right eventually. They always are.'],L);
  const k=await mtSay('Pip',['MAPS! Maps of places that are not there YET! Forty coins!',d>1?'This one is nearly there. Look, you can feel it with your thumb.':'That is a volcano, and that is a second volcano, and that is my school.'],L,['Buy a map, 40 coins','No, thank you']);if(k===0&&pay(40)){S.got.pipMap=1;snd('up');save();await mtSay('Pip',['It is a railway map. There is one line too many. Everybody says so. I counted, and it is not a mistake.'],L);toast(d>1?'There is a black line on your railway map now. It leaves from Central.':'It is a very good drawing of a railway. One of the lines is still wet.',5200)}
}
/* ---------- a villain, retired ---------- */
async function mtObsidian(){
  const L=LOOKS.mt_obs,n=S.obs=(S.obs||0)+1,won=S.got.obs;
  if(n===1)await mtSay('Doctor Obsidian',['So. You have found my lair. It is four stools and a pot.','I had a volcano once. Do you know what it costs to heat a volcano? Nothing. It costs nothing. That was the only good part.'],L);
  const k=await mtSay('Doctor Obsidian',[r1(['The secret ingredient is time. I had a machine for that, too.','I held this whole island to ransom. They paid in soup. I had one spoonful, and I thought: oh.','My henchmen are all dentists now. I am so proud that I could laugh, slowly, with my head back.','People do not scream when I come in any more. They say "the usual". It is better. Do not tell the Guild.']),dread()>2?'I know what a doomed island smells like. I have caused it. This is not one of mine.':'Eat, or duel me. I no longer mind which.'],L,['Noodles, 25 coins',won?'One more duel':'"I will stop you, Obsidian"','Just passing']);
  if(k===0&&pay(25)){healAll();snd('heal');hud();for(const c of S.party)addLove(c,3);P.cue=['cheer',900];return toast('It is the best thing you have ever eaten. He watches you with narrowed eyes until you finish.',4600)}
  if(k!==1||!S.party.some(c=>c.hp>0))return;await mtSay('Doctor Obsidian',['...You mean it? You would do that? For me?','AHEM. FOOL! You are JUST in time to be TOO LATE! Hold my ladle.'],L);
  const lv=Math.max(8,...S.party.map(c=>c.lv)),r=await startBattle(S.party,themeTeam('obsidian'+mtDay(),['Dark','Fire'],lv,2),{trainer:1,smart:1,foeName:'Doctor Obsidian',look:L,biome:'ember',noScar:1});
  if(r.over==='win'){mode='world';$('hud').hidden=false;const first=!S.got.obs;S.got.obs=1;const c=first?400:60+lv*4;S.coins+=c;if(first)S.bag.mutagen=(S.bag.mutagen||0)+2;healAll();hud();save(true);await mtSay('Doctor Obsidian',first?['Curses! FOILED! Oh, that felt wonderful. I have not been foiled in eleven years.','Take this. It was going to be for the giant laser. Buy your monsters something nice.']:['Foiled again. Same time tomorrow?'],L);toast(`${c} coins${first?' and two Mutagens':''}.`)}else await settle(r);
}
/* ---------- the conductor ---------- */
async function mtConductor(R){
  const L=LOOKS.mt_cond,n=S.loam=(S.loam||0)+1,d=dread();
  if(R.b.gh)return mtSay('Conductor Loam',['I have worked this one before. It is not on my roster. My hands know the way to the ticket punch.','They are the ones I told you about. Nobody ever said that I was wrong. They only asked me to stop.'],L);
  const A=['Tickets, please. No? I will remember you, then. That is how it worked before tickets.','A tall man in a green coat gets on at the harbour every day. I asked the driver about him. The driver said, "What man?"','I have a list of everybody who has ever left an umbrella. I ring them at night. They are always so surprised.','Seat nine is taken. I know that it looks empty. She only goes two stops.','I have been on this train for thirty-one years. I have been to nowhere at all, at great speed.'],B=['There used to be a stop between those two. A whole platform. Flowers in tubs. I waved to a man there for nine years.','I count them on and I count them off. Lately I get a smaller number, and nobody has got off.','The green coat was on his seat this morning. Only the coat.'];
  const k=await mtSay('Conductor Loam',[(d>1&&n%2?B:A)[n%(d>1&&n%2?B.length:A.length)]],L,S.mtChk===mtDay()?['Mind how you go']:['Help him check tickets','Not now']);if(k===0&&S.mtChk!==mtDay())return mtInspect();
}
/* the ticket game: read quickly, think about it, and decide who rides */
async function mtInspect(){
  const today=mtDay()+214,line=room.legs?room.legs[0].l.n:'Central Loop',ds=dread(),Q=[],lines=mtNet().lines.map(l=>l.n).filter(n=>n!==line),nm=()=>r1(FK_FIRST)+' '+r1(FK_LAST);
  for(let i=0;i<8;i++){const n=nm(),q={n,day:today,line,on:n,say:r1(['Lovely morning.','Is this the right one? Good.','I have it here somewhere. There.','I am only going two stops.','My sister is getting married. I am carrying the cake.','Do not look at the photograph.']),bad:null,look:i%9};if(Math.random()<.5){const f=r1(['day','line','name','day']);q.bad=f;if(f==='day')q.day=today-(1+Math.floor(Math.random()*6));if(f==='line')q.line=r1(lines);if(f==='name')q.on=nm()}Q.push(q)}
  if(ds>1){const q=Q[6];Object.assign(q,{bad:'odd',day:today+1,on:q.n,line,say:'I have already had this conversation. You let me on.'})}
  let i=0,ok=0,t0=performance.now(),done=false;const T=52000;S.mtChk=mtDay();
  await new Promise(res=>{
    const end=()=>{if(done)return;done=true;clearInterval(tm);res()},ans=pass=>{const q=Q[i],good=pass===!q.bad;if(good)ok++;snd(good?'up':'alert');note.textContent=good?r1(['Correct.','Good eye.','He nods.']):q.bad?({day:'Wrong: that ticket was for another day.',line:'Wrong: that ticket was for another line.',name:'Wrong: that was somebody else\'s ticket.',odd:'You let them on. The seat stays empty.'}[q.bad]):'That one was fine. They are very polite about it.';i++;i<Q.length?show_():setTimeout(end,900)};
    const bar=el('i'),note=el('p.tktn',''),card=el('div.tkt'),show_=()=>{const q=Q[i];card.replaceChildren(el('div.tkp',el('b',q.n),el('small',`"${q.say}"`),el('small',`Passenger ${i+1} of ${Q.length}`)),el('div.tkc',el('span','ISLAND RAILWAY'),el('b',q.on),el('span',q.line),el('strong','DAY '+q.day)),el('div.row',{style:'justify-content:center'},el('button.sun',{onclick:()=>ans(true)},'Let them ride'),el('button.coral',{onclick:()=>ans(false)},'Stop them')))};
    openPanel('Tickets, please','#22365c',()=>[el('p',`Today is day ${today}. This is the ${line}. The name, the day and the line all have to be right.`),el('div.tkb',bar),card,note],end);show_();
    const tm=setInterval(()=>{const u=(performance.now()-t0)/T;bar.style.width=Math.max(0,100-u*100)+'%';if(u>=1)end()},100);
  });
  closePanel();const c=ok*14+(ok===8?70:0);S.coins+=c;hud();save();await mtSay('Conductor Loam',[ok===8?'Eight out of eight. I am going to go and sit down for a moment.':ok>5?`${ok} of 8. You would make a decent conductor. It is mostly noticing.`:`${ok} of 8. It is harder than it looks. People have such honest hats.`,...(ds>1?['The seventh one. Day after today. I get him every evening. Do not think about him at night.']:[])],LOOKS.mt_cond);toast(`${c} coins for the help.`);
}

/* ---------- the last stop ---------- */
Object.assign(MT_ROOMS,{
  gstreet(R,b,put,who,pet,r){
    const w=38;mtSet(R,{w,h:9,ex:19,n:'',out:'street',key:'X',mood:'gloom',dark:1,cam:{y:5.2,z:8.6,ly:1.6,lz:-1.4,fov:36},exn:'platform'});let x=1;for(const[k,a]of[['row',5],['tower',11],['row',6],['block',10],['row',6]]){const dx=x+Math.floor(a/2);R.fronts.push([k,x,a,{x:dx,fb:3}]);x+=a}
    R.doors.push({x:11,n:'You',b:{k:'gdoor',id:'gd'}},{x:27,n:'You',b:{k:'gdoor',id:'gd2',real:1}});for(const q of[4,12,26,34]){put('mlamp',q,8);if(q!==12)R.lamps.push([q+.5,1.4,8.5,[.5,.12,.1],2.2])}
    who(17,6,'Odette Marsh',[''],{act:()=>mtSay('Odette Marsh',['She is here. I can smell wet fur, and the bun.','Every door says YOU. How does it know who is reading?'],LOOKS.mt_odette),look:'mt_odette',dir:3});mtReady(R);R.onExit=()=>{toast('The train has gone. There were never any rails.')};R.onBuild=()=>mtWindows(R);
  },
  gflat(R,b,put,who,pet,r){
    mtSet(R,{w:10,h:6,ex:5,n:'',wall:[.4,.36,.4],cell:'paper',floor:'plank',fc:[.5,.42,.42],key:'X',exn:'',mood:'gloom'});for(const[x,y]of[[2,1],[4,1],[6,1],[8,1]])put('mseat',x,y,2,1,{c:[.2,.22,.26]});put('window',5,1);who(5,3,'',[''],{act:()=>mtLastStop(),look:'mt_odette',dir:3});R.npcs[0].n='Odette Marsh';mtReady(R);R.onExit=()=>mtLastStop();
  }
});
async function mtGdoor(b){if(!b.real)return mtSay('',['You knock. From the inside, at the same moment, somebody else knocks.','You decide on a different door.'],null);enterRoom(mtB('gflat','c',-1));setTimeout(()=>{if(room&&room.k==='gflat')mtLastStop()},1500)}
async function mtLastStop(){
  if(mtLastStop.on)return;mtLastStop.on=1;const L=LOOKS.mt_odette,lead=S.party[0];mode='talk';P.path=[];keys.clear();hold=null;
  try{
    await say('Odette Marsh',['It is the carriage. They have put a door on it, but it is the carriage.','Bramble? Bramble, love. I got you the bun.'],L);snd('growl');shakeRoom(500);await wait(700);
    await say('',['Something at the far end of the seats lifts its head. It goes on lifting it.','It has eaten the seats, and the lamps, and the name of the station. It has been holding this place shut for forty-one years, so that she would have to come back for it.'],null);
    await say('Bramble',['Y o u   g o t   o f f .'],null);snd('stab');for(const n of room.npcs)n.cue=['surprise',900];P.cue=['gasp',900];await wait(500);
    const lv=clamp(Math.max(...S.party.map(c=>c.lv))+1,10,49),T=themeTeam('bramble',['Dark','Mental'],lv,2);T[2].nick='Bramble';const r=await startBattle(S.party,T,{trainer:1,smart:1,foeName:'Bramble',look:L,biome:'gloom',boss:1,noScar:1});
    if(r.over!=='win'){mtLastStop.on=0;S.clock+=20;await settle(r);return}
    mode='talk';$('hud').hidden=false;S.got.mtEnd=1;S.bag.gring=(S.bag.gring||0)+3;S.coins+=1200;healAll();save(true);
    await say('Odette Marsh',['There. There, now. Look how small you are.','I did not leave you. The doors shut. I have been standing right on the other side of them, the whole time.'],L);
    await say('Bramble',['...b u n ?'],null);await say('',['It is the size of a cat. It eats the bun in one bite, and the paper, and then it goes to sleep on her shoes.',lead?`${nameOf(lead)} has not taken its eyes off the two of them. It moves until it is touching your leg.`:'Nobody says anything for a while.'],null);
    await say('Odette Marsh',['They get so frightened, you know. Not of the dark. Of not being needed.','Keep an eye on yours, love.'],L);
    mode='world';const h=mtHour(),to=(5.2-h+24)%24;S.clock+=to*25;enterRoom(mtPlat('c',-1));setTimeout(()=>{toast('It is morning, at Central. There is a warm paper bag on the bench: 3 Gilded Rings and 1200 coins.',6500);hud();save(true)},500);
  }finally{mtLastStop.on=0;if(mode==='talk'&&$('talk').hidden)mode='world'}
}
const shakeRoom=ms=>{if(room&&!isStill.matches)room.shake=performance.now()+ms};
