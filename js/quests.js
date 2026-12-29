/* Side quests and secrets. Everything here is optional, and all of its state lives in S.quests.
   Eight small favors, each paid for with a scrap of an old map; one visitor who collects them after dark; five secrets nobody lists. */
const questState=()=>{const q=S.quests=S.quests||{};for(const k of['on','sec'])q[k]=q[k]||{};return q};   /* on: 1 taken, 2 finished */
const questIs=(id,v)=>questState().on[id]===v,questNight=()=>dayName()==='night';
const questTown=i=>W.towns[i].n,questScraps=()=>QUESTS.filter(q=>q.scrap&&questIs(q.id,2)).length;
const SCRAPS_NEEDED=5;

/* ---------- what each island asks for: its own random stream, so the map never changes ---------- */
const QUEST_PART={back:{mushroom:'mushrooms on its back',crystal:'crystals on its back',shell:'a shell on its back',sail:'a sail on its back',quills:'quills down its back',jets:'jet engines on its back',feather:'feather wings on its back',bat:'bat wings on its back',spikes:'spikes down its back'},
  tail:{flame:'a tail that is on fire',bolt:'a tail like a lightning bolt',club:'a tail like a club',puff:'a pom-pom for a tail'},ear:{unihorn:'one single horn',antler:'antlers',ram:'curly ram horns',antenna:'antennae'}};
const QUEST_BREW=[['Fire+Water','steam','My kettle has gone on strike.'],['Fire+Normie','barbecue','My grill has gone cold and so have the customers.'],['Normie+Water','a decent hot bath','My feet have been in this kitchen since spring.']];
function questWants(){
  if(W.questWant)return W.questWant;const r=makeRng(W.seed+'|questwant');
  /* a body part that some common species always wears, and no starter does */
  const st=['Grass','Fire','Water'].map(t=>SP.find(s=>s.rar===1&&s.types[0]===t)).filter(Boolean),L=[];
  for(const s of SP.slice(0,205))if(s.rar===0)for(const k in QUEST_PART)if(QUEST_PART[k][s.ph[k]]&&!st.some(q=>q.ph[k]===s.ph[k]))L.push({k,v:s.ph[k],home:s.home,sp:s.id});
  const part=L.length?r.pick(L):{k:'tail',v:SP[0].ph.tail,home:SP[0].home,sp:SP[0].id};part.t=(QUEST_PART[part.k]||{})[part.v]||'a good tail';
  /* two types that no wild monster carries together */
  const pairs=[];for(const a of TYPE_NAMES)for(const b of TYPE_NAMES)if(a!==b&&!SP.slice(0,205).some(s=>s.types.includes(a)&&s.types.includes(b)))pairs.push([a,b]);
  return W.questWant={part,pair:pairs.length?r.pick(pairs):['Fire','Water'],brew:r.pick(QUEST_BREW)};
}

/* ---------- rewards ---------- */
const questSword=(...pref)=>[...pref,...Object.keys(SWORDS).filter(k=>k!=='claymore')].find(id=>!hasSword(id));
/* an egg if there is room to carry one, otherwise the hatchling waits at the ranch */
function questEgg(gene,label){
  const c=spawn(live.pick(SP.filter(s=>s.rar>=1&&s.rar<3)),8,live,{special:1});c.g[gene]=[MUTANT[gene],MUTANT[gene]];c.made=['egg'];c.hp=maxHp(c);
  if(S.eggs.length<4){S.eggs.push({c,notes:[`a mutant ${PART_LABEL[gene].toLowerCase()}: ${PART_NAME[MUTANT[gene]]}`],steps:0,need:80,label});return'an egg with something odd inside'}
  S.box.push(c);return`${nameOf(c)}, already hatched and waiting at the ranch`;
}
function questPay({coins=0,bag={},chip,sword,egg}){
  const got=[];if(coins){S.coins+=coins;got.push(coins+' coins')}for(const k in bag){S.bag[k]=(S.bag[k]||0)+bag[k];got.push(`${bag[k]} × ${ITEMS[k].n}`)}
  if(chip){S.chips.push(chipOf(baseMove(chip)));got.push(`a ${chip} chip`)}
  if(sword){const id=questSword(...sword);if(id){S.swords.push(id);got.push(`a sword, the ${SWORDS[id].n}`)}else{S.coins+=400;got.push('400 coins')}}
  if(egg)got.push(questEgg(...egg));snd('win');toast(`You get ${got.join(' and ')}.`,5200);hud();save(true);
}

/* ---------- the quests ---------- */
/* c: town, at: where they like to stand, counted from the middle of town */
const QUESTS=[
  {id:'pebble',n:'A Fair Trade',who:'Nell',c:0,at:[8,4],look:4,small:1,scrap:'It shows a pond. Beside it, in tiny letters: "Not here yesterday."',
    hint:()=>({pebble:`You carry a very good pebble. Mr. Crumb in ${questTown(0)} has a table that wobbles.`,pickles:`You carry a jar of pickles. Dunstan in ${questTown(1)} talks about little else.`,knob:`You carry a brass doorknob. Madame Vole in ${questTown(2)} collects doors.`})[questState().item]||'Somebody will want it.'},
  {id:'painter',n:'Hold Still',who:'Linus Swatch',c:0,at:[7,-3],look:2,scrap:'It shows the coast, drawn twice. The second time, it had moved.',
    offer:()=>['I paint monsters from life. Life keeps walking off.',`I need a model with ${questWants().part.t}. Just stand it in front of me for a minute.`],yes:'I will find one',
    hint:()=>`Bring Linus in ${questTown(0)} a monster with ${questWants().part.t}. The ${BIOMES[questWants().part.home].n} has some.`,
    ready:()=>{const p=questWants().part;return S.party.find(c=>show(p.k,c.g[p.k])===p.v)},
    wait:()=>[`Still looking for ${questWants().part.t}. On your team, please. I cannot paint a rumor.`],
    done:c=>[`Oh, ${nameOf(c)} is perfect. Chin up. Whichever one is the chin.`,'There. I got the pose, the light, and one of the eyes. Take this for the patience.'],
    pay:{coins:120,bag:{gring:2}},after:()=>['The painting sold. The buyer thinks it is a landscape. I said nothing.']},
  {id:'court',n:'Field Notes',who:'Beryl Finch',c:0,at:[-8,4],look:3,scrap:'It shows a patch of tall grass, and two small hearts in the margin.',
    offer:()=>['Shh. I study wild courtships. My knees no longer let me crouch.','Find a pair in the tall grass, keep low, and watch until there is an egg. If they startle, it does not count.'],yes:'I can be quiet',
    hint:()=>questState().court?`You saw it all. Tell Beryl in ${questTown(0)}.`:'Sneak in the tall grass near a pair with hearts, and stay until they lay an egg. Do not scare them.',
    ready:()=>questState().court,wait:()=>['Hearts first, then dancing, then an egg. Sneak, or stay well back. They hate footsteps.'],
    done:()=>['They danced? Did one of them bow? Slower. I am writing.','Forty years of notes and that is the best page. Leave the egg or take it, I only do the romance.'],
    pay:{bag:{ring:4,mutagen:1}},after:()=>['I am writing a chapter on nests. Working title: "Do Not Touch That."']},
  {id:'brew',n:'Kitchen Emergency',who:'Perpetua Crust',c:1,at:[7,2],look:1,scrap:'A recipe is on one side. On the other, a road that stops at the sea.',
    offer:()=>{const[k,w,why]=questWants().brew,[a,b]=k.split('+');return[why,`They say the Move Factory can press ${a} and ${b} into ${w}. Make me a move like that and show me.`]},yes:'Consider it cooked',
    hint:()=>{const[a,b]=questWants().brew[0].split('+');return`Fuse a ${a} chip with a ${b} chip at the Move Factory, then show Perpetua in ${questTown(1)}. You keep the move.`},
    ready:()=>{const[a,b]=questWants().brew[0].split('+');return[...S.chips,...S.party.flatMap(c=>c.mv)].find(m=>m.t.includes(a)&&m.t.includes(b))},
    wait:()=>{const[a,b]=questWants().brew[0].split('+');return[`One ${a} chip, one ${b} chip, one big press. Shops sell chips, and the Factory squeezes them out of monsters.`]},
    done:m=>[`${m.n}? Do it once. Away from the curtains.`,'Beautiful. The soup is hot, and so is the ceiling. Take these, I only used them as paperweights.'],
    pay:{coins:100,bag:{catalyst:2}},after:()=>['Special today is soup. Special tomorrow is what is left of the soup.']},
  {id:'knight',n:'No Arms, No Problem',who:'Barnaby Oake',c:1,at:[-8,-3],look:5,scrap:'It shows a hill with a sword stuck in it. The hill is crossed out.',
    offer:()=>['My worm wants to be a knight. The other knights laughed. Something about arms.','Show me a monster with no arms and a sword. I want to tell him it can be done.'],yes:'It can be done',
    hint:()=>`Give a sword to a monster with no arms, like a snake, a worm or a four-legged one. Show Barnaby in ${questTown(1)}.`,
    ready:()=>S.party.find(c=>c.w&&show('arms',c.g.arms)==='none'),wait:()=>['No arms, one sword. The blacksmith gives newcomers their first one, if that helps.'],
    done:c=>[`Look at ${nameOf(c)} go! What is holding it? No, do not tell me.`,'I am off to tell him. He will cry. He has no arms to hide it with.'],
    pay:{bag:{revive:1},chip:'Hundred Palms'},after:()=>['Sir Worm took his oath this morning. He knelt, or stood. We clapped either way.']},
  {id:'luck',n:'The System',who:'Ambrose Tull',c:1,at:[9,3],look:7,scrap:'It shows a house of cards, marked "town hall".',
    offer:()=>['I have a system for the Game Corner. Win a little, then leave. I have only ever done the first half.','Go in, come out at least one coin ahead of right now, and show me what leaving looks like.'],yes:'I will show you',
    start:()=>{questState().net=(S.arc||{}).net||0},
    hint:()=>{const d=((S.arc||{}).net||0)-(questState().net||0);return d>0?`You are ${d} coins ahead. Leave now and tell Ambrose in ${questTown(1)}.`:`Finish ahead at the Game Corner, then stop. ${d<0?`You are ${-d} coins behind since you met Ambrose.`:'Any table, any bet.'}`},
    ready:()=>((S.arc||{}).net||0)>(questState().net||0),wait:()=>['Not ahead yet? Small bets. Safe calls. The dealer lets you take the pot after any right answer.'],
    done:()=>['You won, and you are out here. In the air. With the money.','So that is the second half. It looks peaceful. Here, I was going to lose this anyway.'],
    pay:{coins:150,bag:{gring:1}},after:()=>['Nine days without a spin. I have taken up pigeons. They also keep everything.']},
  {id:'fuse',n:'A Family Argument',who:'Aunt Weld',c:2,at:[13,-1],look:6,scrap:'It shows two islands, or one island that changed its mind.',
    offer:()=>{const[a,b]=questWants().pair;return['My nephew runs a Fusion Lab. He says some things never belong in one body.',`I say ${a} and ${b} would get along fine. Fuse me one with both types and let us settle dinner.`]},yes:'Science it is',
    hint:()=>{const[a,b]=questWants().pair;return`Fuse a ${a} and ${b} monster: ${a} for the head, ${b} for the tail. Show Aunt Weld in ${questTown(2)}.`},
    ready:()=>{const t=questWants().pair;return S.party.find(c=>c.made&&c.made[0]==='fused'&&t.every(x=>c.g.type.includes(x)))},
    wait:()=>{const[a,b]=questWants().pair;return[`${a} at the front, ${b} at the back. The head brings the first type and the tail brings the second.`]},
    done:c=>[`${nameOf(c)}! You handsome impossible thing. Stand up straight, we are going to dinner.`,'He owes me a dessert and an apology. You get what was in his desk.'],
    pay:{coins:100,bag:{mutagen:2}},after:()=>['He apologized. He also asked for your notes. I said there were none. Always say that.']},
  {id:'shop',n:'Quality Control',who:'Inspector Mull',c:2,at:[-10,-10],look:0,scrap:'It shows every shop on the island. One is labelled "suspiciously tidy".',
    offer:()=>['Shopkeepers\' Guild. We test how well our people watch the shelves. Quietly.','Take one thing past the counter unseen. The Guild pays the shop, and I write a stern letter. Agreed?'],yes:'For quality',
    hint:()=>questState().lift?`Clean work. Report to Inspector Mull in ${questTown(2)}.`:'In any shop, put something in your basket and sneak out while the cashier reads or restocks. Do not get seen.',
    ready:()=>questState().lift,wait:()=>['Wait until the cashier reads or restocks. Then sneak to the door and hold still. If the bell rings, we never met.'],
    done:()=>['Not a sound. I was in the barrel the whole time and even I missed it.','The Guild has paid for the goods and wiped any bill you had. Officially, this is a voucher.'],
    pay:{coins:200,bag:{gring:1}},end:()=>{for(const k in S.shops)S.shops[k].fine=0},after:()=>['The stern letter went out. The reply was a coupon. We are investigating the coupon.']},
  {id:'map',n:'The Mapmaker',who:'Ottoline Fen',c:0,at:[2,-2],look:5,night:1,
    offer:()=>[`I mapped this island once, all of it. I went to bed proud. By morning ${questTown(0)} was somewhere else.`,'My map blew to pieces on the way. People keep the scraps in drawers, and pay them out for favors.',`Bring me ${SCRAPS_NEEDED}. I am here after dark. The fountain is the only thing that stays put.`],yes:'I will look',
    hint:()=>questScraps()>=SCRAPS_NEEDED?`You have enough scraps. Ottoline waits by the fountain in ${questTown(0)}, only at night.`:`Help people marked with a ! and collect map scraps: ${questScraps()} of ${SCRAPS_NEEDED}. Ottoline is by the fountain in ${questTown(0)} at night.`,
    ready:()=>questScraps()>=SCRAPS_NEEDED,wait:()=>[`${questScraps()} of ${SCRAPS_NEEDED} so far. No hurry. The island is not going anywhere. That was a joke.`,'If you walk the meadow at night, look for a small light in the grass. It is shy. Crouch.'],
    done:()=>['Give me a moment. This edge goes here. That pond goes, well, there was a pond.','It fits. And it is wrong, every bit of it. Look how lovely it was, though.','I thought I had failed at mapping it. I was only early. Somebody has to draw each one while it lasts.','So, your turn. This egg came with me from the old island. It should see the new one.'],
    pay:{bag:{gring:3},egg:['pat','Egg from the old island']},after:()=>['I have started a new map. In pencil, this time.',questState().sec.glint?'You met the little light, I hear. It speaks well of you.':'Have you met the little light in the meadow? Night only. Crouch, or it goes out.']}
];
const questBy=id=>QUESTS.find(q=>q.id===id);
function questFinish(Q){questState().on[Q.id]=2;if(Q.end)Q.end();questPay(Q.pay)}
async function questScrap(Q){
  if(!Q.scrap)return;const n=questScraps();await say('Scrap of an old map',[Q.scrap,n===1&&!questIs('map',1)&&!questIs('map',2)?`Somebody drew this with care. In ${questTown(0)} they mention a woman who waits by the fountain after dark.`:`That makes ${n}.${n===SCRAPS_NEEDED?' Enough to see an island in it.':''}`]);
}
async function questTalk(Q,n){
  const st=questState().on,sp=l=>say(n.n,l,LOOKS[n.look]);n.dir=[3,2,1,0][S.dir];
  if(st[Q.id]===2)return sp(Q.after());
  if(!st[Q.id]){const k=await say(n.n,Q.offer(),LOOKS[n.look],[Q.yes,'Not now']);if(k!==0)return;st[Q.id]=1;if(Q.start)Q.start();questMarks();save();if(!Q.ready()){toast(`New quest: ${Q.n}. It is on your goals list.`,4200);return}talkNpc=n}
  const g=Q.ready();if(!g)return sp(Q.wait());
  await sp(Q.done(g));questFinish(Q);questMarks();await questScrap(Q);
}
/* one pebble, traded upward: who holds out a hand for what, and what they give back */
const QUEST_TRADES=[
  {id:'crumb',who:'Mr. Crumb',c:0,at:[-3,5],look:6,want:'pebble',give:'pickles',idle:['This table has wobbled since spring. I need one good flat stone. The bad ones just make it wobble with confidence.'],
    lines:['Is that a pebble? Flat on both sides? Give it here.','Steady as a rock. It is a rock. Take my pickles, I was saving them for an occasion.'],after:['Look at that. Soup, and all of it still in the bowl.']},
  {id:'dunstan',who:'Dunstan',c:1,at:[-9,3],look:3,want:'pickles',give:'knob',idle:['I would give anything for a pickle. I have a doorknob. That is the anything.'],
    lines:['I can smell those through the lid. I will trade you a doorknob. It came with the house. The house left.','Do not thank me. It never opened anything I wanted.'],after:['Two pickles left. I am rationing. One pickle left.']},
  {id:'vole',who:'Madame Vole',c:2,at:[10,3],look:1,want:'knob',idle:['I collect doors, darling. My best one has no knob. I have not seen the inside of my pantry since Tuesday.'],
    lines:['Brass! And from a house that moved. Do you know what that is worth? Do not answer.','Every door needs a guard, and I have too many. Take a sword. Wipe your feet on the way out of my life.'],after:['The pantry is open. It was empty. Still, what a door.']}
];
async function questTrade(T,n){
  const q=questState(),sp=l=>say(n.n,l,LOOKS[n.look]);n.dir=[3,2,1,0][S.dir];
  if(q.on.pebble===2||q.on.pebble===1&&QUEST_TRADES.findIndex(t=>t.want===q.item)>QUEST_TRADES.indexOf(T))return sp(T.after);
  if(q.on.pebble!==1||q.item!==T.want)return sp(T.idle);
  await sp(T.lines);if(T.give){q.item=T.give;snd('up');toast(T.give==='pickles'?'You traded the pebble for a jar of pickles.':'You traded the pickles for a brass doorknob.',4200);questMarks();save();return}
  const Q=questBy('pebble');delete q.item;questState().on.pebble=2;questPay({sword:['rapier','khopesh']});questMarks();await questScrap(Q);
}
async function questNell(n){
  const q=questState(),sp=(l,o)=>say(n.n,l,LOOKS[n.look],o);n.dir=[3,2,1,0][S.dir];
  if(q.on.pebble===2)return sp(['You got a sword? For my pebble? I have eleven more pebbles.']);
  if(q.on.pebble===1)return sp(['Never trade down. That is the whole trick.','Mr. Crumb needs a flat stone. He is the one near the wobbly table.']);
  if(await sp(['I found the best pebble on the island. I checked the others.','You can have it if you trade it for something better, and then again, and then tell me.'],['Take the pebble','Not now'])!==0)return;
  q.on.pebble=1;q.item='pebble';snd('up');toast('You have a very good pebble. New quest: A Fair Trade.',4200);questMarks();save();
}
/* somebody who only opens shop at night, and only for people who have left a shop without paying */
async function questNobody(n){
  const q=questState();n.dir=[3,2,1,0][S.dir];const sp=(l,o)=>say('Nobody',l,LOOKS[n.look],o);
  if(q.sec.nobody)return sp(['You were never here. Neither was the table.']);
  if(await sp(['I hear you left a shop without ringing the bell. Professional. I sell what shops cannot account for.','One hundred coins for whatever is under this cloth. It is long and it is not a baguette.'],['Pay 100','Walk away'])!==0)return;
  if(!pay(100))return;q.sec.nobody=1;questPay({sword:['jian','shamshir','katana']});questFound();await sp(['Pleasure doing nothing with you.']);
}

/* ---------- people on the map ---------- */
const questFolk=()=>[...QUESTS.map(Q=>({id:Q.id,who:Q.who,c:Q.c,at:Q.at,look:Q.look,small:Q.small,night:Q.night,act:Q.id==='pebble'?questNell:n=>questTalk(Q,n)})),...QUEST_TRADES.map(T=>({...T,act:n=>questTrade(T,n)})),{id:'nobody',who:'Nobody',c:2,at:[6,-7],look:6,night:1,secret:1,act:questNobody}];
/* would somebody standing here split the free tiles around them? */
function questOpen(x,y,taken){
  const free=(a,b)=>W.inb(a,b)&&!W.solid[W.I(a,b)]&&!taken.has(W.I(a,b)),ring=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]].map(([a,b])=>free(x+a,y+b));
  let runs=0;for(let i=0;i<8;i++)if(!ring[i]&&ring[(i+1)%8])runs++;const side=ring[0]+ring[2]+ring[4]+ring[6];
  return side>=2&&(runs===1||ring.every(Boolean));
}
function questSpot(f,r,taken,others){
  const t=W.towns[f.c],doors=W.buildings.filter(b=>b.town===t.id);let best=null,bs=1e9;
  for(let y=t.y-t.hh+1;y<t.y+t.hh;y++)for(let x=t.x-t.hw+2;x<t.x+t.hw-1;x++){
    const i=W.I(x,y),Y=y-t.y,j=r()*1.5;if(W.solid[i]||taken.has(i)||W.dist[i]<0||W.obj[i]||W.ground[i]===G.PATH||W.ground[i]===G.BRIDGE||Y>=0&&Y<=(t.city?2:1))continue;
    if(x===W.start.x&&y===W.start.y||x===S.x&&y===S.y||doors.some(b=>y>b.dy&&y<=b.dy+3&&x>=b.dx-1&&x<=b.dx+2))continue;
    if(others.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<3)||!questOpen(x,y,taken))continue;
    const s=Math.hypot(x-t.x-f.at[0],Y-f.at[1])+j;if(s<bs){bs=s;best={x,y}}}
  return best;
}
/* after the island is made: find everybody a place to stand. Runs on every load, so older saves get them too */
function placeQuests(){
  questState();const r=makeRng(W.seed+'|quest'),taken=new Set(),others=W.npcs.map(n=>({x:n.x,y:n.y}));W.questNight=[];
  for(const f of questFolk()){const p=questSpot(f,r,taken,others);if(!p)continue;taken.add(W.I(p.x,p.y));others.push(p);
    const n={id:'q_'+f.id,q:f.id,x:p.x,y:p.y,dir:0,n:f.who,lines:[''],look:f.look,small:f.small,act:()=>f.act(n),secret:f.secret};
    if(f.night)W.questNight.push(n);else{W.npcs.push(n);W.solid[W.I(n.x,n.y)]=1}}
  /* where the shy light sits: deep in the grass of the first meadow */
  const g=W.glades.find(g=>g.k==='meadow')||W.glades[0]||W.start;let bd=1e9;W.questGlint=null;
  for(let y=g.y-8;y<=g.y+8;y++)for(let x=g.x-8;x<=g.x+8;x++){if(!W.inb(x,y))continue;const i=W.I(x,y);if(W.solid[i]||W.dist[i]<0||W.obj[i]||W.townAt(x,y)||W.items.some(o=>o.x===x&&o.y===y))continue;const d=Math.hypot(x-g.x,y-g.y)+(W.tall[i]?0:9)+r();if(d<bd){bd=d;W.questGlint={x,y}}}
  questT=0;questHide=0;questMarks();
}

/* ---------- each frame outside ---------- */
let questT=0,questHide=0;
function questMark(n){
  const q=questState(),s=q.on[n.q];if(n.secret)return'';const T=QUEST_TRADES.find(t=>t.id===n.q);
  if(T)return q.on.pebble===1&&q.item===T.want?'?':'';if(!s)return'!';return s===1&&n.q!=='pebble'&&questBy(n.q).ready()?'?':'';
}
function questMarks(){if(W&&W.questNight)for(const n of[...W.npcs,...W.questNight])if(n.q)n.mark=questMark(n)}
function questTick(dt){
  if(!W.questNight)return;questHide=Math.max(0,questHide-dt);
  if((questT-=dt)<0){questT=.5;questMarks();
    for(const n of W.questNight){const here=W.npcs.includes(n),want=questNight()&&(n.q!=='nobody'||S.made.lifted>0),i=W.I(n.x,n.y);
      if(want&&!here&&!W.solid[i]&&!(S.x===n.x&&S.y===n.y)&&!(P.trail&&P.trail.x===n.x&&P.trail.y===n.y)){W.npcs.push(n);W.solid[i]=1}
      else if(!want&&here){W.npcs.splice(W.npcs.indexOf(n),1);W.solid[i]=0}}}
  const g=W.questGlint;if(!g||questState().sec.glint||!questNight())return;const d=Math.hypot(g.x-P.fx,g.y-P.fy);if(d>14)return;
  if(!sneaking&&d<3.6&&!questHide){questHide=6;toast('A small light in the grass goes out. Footsteps, probably.')}
  if(questHide)return;const h=heightAt(g.x+.5,g.y+.5);
  if(Math.random()<dt*7)glow.add({x:g.x+.3+Math.random()*.4,y:h+.5+Math.random()*.4,z:g.y+.6,vy:.25,life:.9,size:.42,cell:'star',col:[.7,1,.75]});
  if(sneaking&&P.t>=1&&S.x===g.x&&S.y===g.y)questLight();
}
function questLabels(){for(const n of nearBy().npcs)if(n.mark&&Math.abs(n.x-S.x)<13&&Math.abs(n.y-S.y)<13){const q=project(cam3,n.x+.5,heightAt(n.x+.5,n.y+.6)+(n.small?1.05:1.3),n.y+.6);label(n.mark,q.x,q.y-14,n.mark==='!'?'#ffcf2e':'#1c6b3a',n.mark==='!'?'#200':'#fff')}}
/* told by the grass and by the shop door */
function questEvent(k,o){
  if(!S)return;const q=questState();
  if(k==='egg'&&q.on.court===1&&!q.court&&nearYou(o,12)){q.court=1;setTimeout(()=>toast('You saw the whole courtship. Beryl will want every detail.',4600),1200)}
  if(k==='lift'&&q.on.shop===1)q.lift=1;
}

/* ---------- secrets ---------- */
const SECRETS=['fountain','statue','glint','champion','nobody'];
function questFound(){const n=SECRETS.filter(k=>questState().sec[k]).length;setTimeout(()=>toast(`Secret found: ${n} of ${SECRETS.length}.`),900);save(true)}
async function questLight(){
  questState().sec.glint=1;P.path=[];after=null;keys.clear();hold=null;P.cue=['gasp',900];
  await say('A small light',['You crouch in the grass. The light looks you over and decides you will do.','It settles in your hands. It is warm. It is, on closer inspection, an egg.']);questPay({egg:['eye','Egg that glows a little']});questFound();
}
/* fountains and statues, close enough to touch */
const questNear=()=>{if(room||!W)return null;const at=(x,y)=>nearBy().decor.find(d=>['fountain','bigfountain','statue'].includes(d.k)&&x>=d.x&&x<d.x+d.w&&y>=d.y&&y<d.y+d.h);const[a,b]=DIRS[S.dir];return at(S.x+a,S.y+b)||DIRS.map(([a,b])=>at(S.x+a,S.y+b)).find(Boolean)||null};
async function questLook(){
  const d=questNear();if(!d)return;const q=questState(),city=W.townAt(d.x,d.y);
  if(d.k==='bigfountain')return say('The big fountain',['It really is a big fountain. Three people are waiting for somebody on the other side of it.']);
  if(d.k==='fountain'){
    if(q.sec.fountain)return say('The fountain',['You wave at the water. Something in there waves back, or it is a fish.']);
    const k=await say('The fountain',['Coins at the bottom. The water looks like it is thinking about something bigger, something round.'],null,['Toss 10 coins','Toss a soul ring','Leave it']);
    if(k===0){if(pay(10)){snd('tap');save();await say('The fountain',['Plop. You feel ten coins lighter, which is a kind of luck.'])}return}
    if(k!==1)return;if(!S.bag.ring)return say('The fountain',['You have no soul rings to toss.']);
    if(!questNight())return say('The fountain',['The ring floats straight back to you. It seems the fountain does not do business by daylight.']);
    S.bag.ring--;q.sec.fountain=1;await say('The fountain',['The ring sinks. The moon wobbles. Then the water spits three back at you, and they have gone gold.']);questPay({bag:{gring:3}});return questFound();
  }
  if(city.id==='b'){
    if(q.sec.statue)return say('The statue',['The plaque now reads: "Thank you. That one was very strange."']);
    const c=S.party.find(isMutant);if(!c)return say('The statue',['The plaque reads: "Bring me one born different. A crown, a comet, a halo, a star, a galaxy, a neon glow."']);
    q.sec.statue=1;await say('The statue',[`Stone eyes slide toward ${nameOf(c)}. Stone, as a rule, does not smile.`,'A drawer opens in the base. It has been waiting a long time to do that.']);questPay({bag:{mutagen:2,catalyst:1}});return questFound();
  }
  if(!S.cup.n)return say('A statue',['A past champion of the Splice Cup. The plinth next to it is empty, and somebody keeps it very clean.']);
  if(q.sec.champion)return say('Your statue',['Still you. Still the wrong nose. A pigeon has moved in.']);
  q.sec.champion=1;await say('Your statue',['This one is new. It is you. The nose is wrong, but the monsters are perfect.','People have been leaving coins at your feet. It would be rude not to.']);questPay({coins:300,chip:'Falling Star'});return questFound();
}

/* ---------- the list on the goals panel ---------- */
function questSection(){
  const q=questState(),on=QUESTS.filter(Q=>q.on[Q.id]===1),done=QUESTS.filter(Q=>q.on[Q.id]===2).length,sec=SECRETS.filter(k=>q.sec[k]).length,sc=QUESTS.filter(Q=>Q.scrap&&q.on[Q.id]===2);
  return[el('h3','Quests'),on.length?el('div.list',on.map(Q=>el('div.item',el('div',el('b',Q.n),el('small',Q.hint())),Q.ready&&Q.ready()?el('span.tag','Ready'):null))):el('p.tiny',done===QUESTS.length?'Every quest done. The island owes you one.':'Nothing on your list. People with a ! over their heads could use a hand.'),
    done||sec?el('p.tiny',{style:'margin-top:8px'},`${done} of ${QUESTS.length} quests done.${sec?` Secrets found: ${sec} of ${SECRETS.length}.`:''}${sc.length?` Map scraps: ${sc.length}.`:''}`):null,
    sc.length?el('div.list',{style:'margin-top:8px'},sc.map(Q=>el('div.item',el('div',el('small',Q.scrap))))):null];
}
