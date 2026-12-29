/* Five women who sell things that go bang, one to a smithy. Each deals in four families of weapon, gives you your first,
   and will fight you for something off the top shelf. They are characters, not catches: nobody can ring them. */
const DEALERS=[
  {k:'vesper',n:'Vesper Vale',sp:'Vixplosion',fam:['pistol','auto','shotgun','sniper'],best:'goodreason',g:{hue:28,hue2:348,tone:'pale',wear:'vest',pat:'belly'},ty:['Fire','Dark'],
    hi:['Eyes up here. On the merchandise.','Vesper Vale. I sell distance. The further away you hit them, the less they can say about it.','First one is free. That is not kindness, that is marketing.'],
    talk:['I used to hold up trains. Then I bought the line. Same money, better seats.','People ask if the hair gets in the way. It has stopped two bullets. The hair is staff.','Aim for the middle. Everyone aims for the head. The middle does not duck.','I named every one of these. You do not have to use the names. I will know, though.'],
    dare:'You want One Good Reason? It is on the wall behind me. So am I, mostly.',won:'Clean. I felt that one in my tail. Take it down off the wall yourself, I am sitting here a minute.',lost:'Pick your teeth up. I will hold the door.'},
  {k:'marigold',n:'Marigold Brandt',sp:'Bearoness',fam:['hammer','saw','gauntlet','shield'],best:'meteormaul',g:{hue:42,hue2:32,tone:'snow',wear:'belt',pat:'plain'},ty:['Earth','Metal'],
    hi:['Mind the anvil. I sat on the last one.','Marigold. Hammers, saws, gloves, doors with handles on. If it is heavy, it is mine.','Here. Your arms look lonely. No charge.'],
    talk:['They told me I was too big for the forge. So I built a bigger forge around myself.','I bench a cow. She counts for me. We are both very proud.','A good hammer does not need you to be angry. It is already heavy.','My mother said, eat first, then hit. It is the best advice in this whole trade.'],
    dare:'The Meteor Maul? It is propping up the roof. Win, and we will find something else for the roof.',won:'Ha! Somebody finally put me on my back. Take the maul. Mind the ceiling.',lost:'You bounce well. Come back when you have had lunch.'},
  {k:'ondine',n:'Ondine Sharpe',sp:'Jawsmine',fam:['spear','whip','thrown','launcher'],best:'moonshot',g:{hue:188,hue2:12,tone:'deep',wear:'pauldron',pat:'belly'},ty:['Water','Wind'],
    hi:['You are dripping on my floor. No, wait. That is me.','Ondine Sharpe. I throw things. Some of them come back.','Catch. Good. Now it is yours, and so is whatever happens next.'],
    talk:['I can smell a drop of blood a mile off. It makes dinner parties difficult.','Captain of the harbor team nine years. We only lost once. We do not swim there now.','Everybody is scared of the teeth. It is the elbows you want to watch.','A whip is just a sentence with a very good full stop.'],
    dare:'Moonshot has been in the window for years. Nobody has made me want to open the case.',won:'Oh, that was lovely. Do it again some time. Here, before I change my mind.',lost:'Breathe. In. Out. There you go. Most people forget the second one.'},
  {k:'sable',n:'Sable Nightingale',sp:'Purrsephone',fam:['waver','dagger','scythe','bow'],best:'regret',g:{hue:232,hue2:356,tone:'ink',wear:'tie',pat:'plain',legs:'paws',fluff:'bouffant',tail:'brush'},ty:['Dark','Magic'],
    hi:['Close the door. You are letting the dark out.','Sable. Edges. If it cuts, hums, or whispers, it came through me.','Take this. I would rather you owed me.'],
    talk:['I do not sleep. I have a list.','The light wavers hum in B flat. If yours hums in anything else, put it down and walk away from it.','I was a dancer. Then a widow. Then a dancer again. Keep up.','I never lie to a customer. I let them finish the sentence themselves.'],
    dare:'You keep looking at the Regret. Everyone does. Go on, then. Earn one.',won:'Well. I will be thinking about that later. It is yours. Try to deserve the name slowly.',lost:'Shh. It is over. You did so well at the beginning.'},
  {k:'tilly',n:'Tilly Cobb',sp:'Hareesy',fam:['staff','yoyo','drone','odd'],best:'gooddog',g:{hue:32,hue2:150,tone:'earth',wear:'belt',pat:'belly',eye:'lash',fluff:'twintails'},ty:['Cyber','Normie'],
    hi:['Do not touch that. Or that. That one is a chair, you can touch that one.','Tilly Cobb! I make the ones nobody ordered. Twenty-six patents, four of them on purpose.','This one only exploded once. Have it!'],
    talk:['The kettle was an accident. The kettle knows it was an accident. That is why it is like that.','I left the army because they wanted the tuna to be a normal size.','Good Dog Mk I is retired. He has a garden. He digs it up.','If it looks silly, they do not dodge. That is the whole science.'],
    dare:'You want Mk II? He has to like you. He likes winners. So do I, but I pretend I do not.',won:'He is wagging! Look at him! He never wags! All right, he is yours, but you have to write.',lost:'Oh no. Oh, sorry. Is that your arm? Which way does it usually go?'}
];
const dlMon=(d,lv=20)=>{const s=SP.find(q=>q.nm.join('')===d.sp),c=spawn(s,lv,makeRng('dealer'+d.k),{special:1});for(const k in d.g)c.g[k]=[d.g[k],d.g[k]];c.nick=d.n;c.hp=maxHp(c);return c};
const dlAt=b=>DEALERS[Math.max(0,W.buildings.filter(q=>q.k==='smith').indexOf(b))%DEALERS.length];
const dlStock=d=>ARMS.filter(id=>d.fam.includes(SWORDS[id].fam));
/* six on the rack, different every day and after every cup */
const dlRack=(d,b)=>makeRng(W.seed+b.id+'arms'+S.cup.n+'d'+Math.floor((S.clock||0)/600)).shuffle(dlStock(d).filter(id=>id!==d.best)).slice(0,6);
function dlShop(d,b){
  const re=()=>dlShop(d,b),n=[...new Set([...S.swords,...everyone().map(c=>c.w)])].filter(id=>ARMS.includes(id)).length;
  openPanel(d.n,'#7a2440',()=>[el('p',{style:'font-size:24px'},`${S.coins} coins`),el('p.tiny',`${d.fam.map(f=>FAM[f].n).join(', ')}. New rack every morning. You have found ${n} of ${ARMS.length}.`),el('div.list',{style:'margin-top:12px'},dlRack(d,b).map(id=>el('div.item',swordPic(id,84),swordInfo(id),el('button.sun',{disabled:S.coins<SWORDS[id].p||hasSword(id),onclick:()=>{if(pay(SWORDS[id].p)){S.swords.push(id);snd('up');toast(`${SWORDS[id].n} is in your bag.`);save();re()}}},hasSword(id)?'Owned':String(SWORDS[id].p)))))]);
}
async function dlTalk(d,b,m){
  const c=m.c,k='dl_'+d.k;m.cue=['preen',1200];mode='talk';
  if(!S.got[k]){cry(c,'call');await say(d.n,d.hi,c);S.got[k]=1;const id=dlStock(d).filter(q=>!hasSword(q)).sort((a,z)=>SWORDS[a].p-SWORDS[z].p)[0];if(id){S.swords.push(id);snd('up');toast(`You got the ${SWORDS[id].n}. Equip it from the bag, under Weapons.`,4600)}save();mode='world';return}
  const won=S.got[k+'w'],q=await say(d.n,[won?r1(['Back again. Good. It was getting quiet.','There they are. My favorite bad influence.','I kept the good ones behind the counter for you. Do not tell the others.']):'What will it be?'],c,['Show me the rack',won?'Another round, for coins':'Fight me for the top shelf','Just talking','Later']);
  if(q===0){mode='world';return dlShop(d,b)}
  if(q===2){const i=S.got[k+'t']||0;S.got[k+'t']=i+1;m.cue=['joy',1000];await say(d.n,[d.talk[i%d.talk.length]],c);mode='world';return}
  if(q!==1){mode='world';return}
  if(!S.party.some(p=>p.hp>0)){mode='world';return toast('Nobody on your team can fight right now.')}
  if(!won)await say(d.n,[d.dare],c);const lv=clamp(Math.max(...S.party.map(p=>p.lv))+(S.bmode==='brawl'?-1:1),5,50),day=Math.floor((S.clock||0)/600),R=room;
  if(won&&S.got[k+'d']===day+1){await say(d.n,['Twice in one day? I have a shop to run. Tomorrow.'],c);mode='world';return}
  const team=themeTeam('dl'+d.k+(won?day:''),d.ty,lv,lv>24?2:1),ace=dlMon(d,Math.min(50,lv+1)),st=dlStock(d);team[0].w=st[hashStr(d.k+day)%st.length];team[1].w=st[hashStr(d.k+day+'b')%st.length];ace.w=d.best;ace.g.sz=[1.45,1.45];ace.mv=ace.mv.slice();for(const m of ace.learn)if(m[0]<=ace.lv&&ace.mv.length<4)ace.mv.push(baseMove(m[1]));ace.learn=[];ace.hp=maxHp(ace);
  const r=await startBattle(S.party,[team[0],team[1],ace],{trainer:1,smart:1,noScar:1,foeName:d.n,duel:1,biome:W.biome(S.x,S.y)});$('hud').hidden=false;hud();if(room!==R&&R&&!room)room=R;mode='talk';
  if(r.over==='win'){if(!won){S.got[k+'w']=1;await say(d.n,[d.won],c);if(!hasSword(d.best)){S.swords.push(d.best);toast(`You won the ${SWORDS[d.best].n}!`,4600)}else S.coins+=600;snd('up')}else{S.got[k+'d']=day+1;const n=200+lv*8;S.coins+=n;toast(`${d.n} pays you ${n} coins.`);await say(d.n,[r1(['Worth every coin.','You are getting expensive.','Same time tomorrow.'])],c)}}
  else{healAll();await say(d.n,[d.lost,'I patched your lot up. Go on, they are fine.'],c)}
  checkGoals();save(true);hud();mode='world';
}
/* weapons a fighter of this level could plausibly afford */
const armFor=(key,lv)=>{const L=ARMS.filter(id=>SWORDS[id].p<=360+lv*34);return L[hashStr(key)%L.length]};
/* something huge goes down, and sometimes it had something stuck in it */
function armDrop(c){const big=c.g&&c.g.sz&&Math.max(...c.g.sz)>=1.35;if(!live.chance(big?.3:.025))return;const L=ARMS.filter(id=>!hasSword(id)&&SWORDS[id].p<=700+c.lv*30&&!DEALERS.some(d=>d.best===id));if(!L.length)return;const id=live.pick(L);S.swords.push(id);snd('up');toast(`Something was stuck in its hide: the ${SWORDS[id].n}. It is yours now.`,5200)}
