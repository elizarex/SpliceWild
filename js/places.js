/* Buildings: rest house, shop, ranch, fusion lab, move factory, stadium */
const pay=n=>{if(S.coins<n){toast('Not enough coins.');return false}S.coins-=n;hud();return true};
const everyone=()=>[...S.party,...S.box];
const healAll=()=>everyone().forEach(c=>c.hp=maxHp(c));
const GOALS=[
  ['tame','Tame a wild monster','Walk into one in the tall grass, wear it down, then throw a soul ring and push.',{ring:3},()=>S.made.tamed>0],
  ['breed','Lay an egg at the Breeding Ranch','Two parents, one egg. Look for the barn with the egg sign.',{mutagen:1},()=>S.made.bred>0],
  ['nest','Sneak an egg out of a wild nest','Wild pairs court in the tall grass and guard their egg. Sneak in while they look away.',{gring:2},()=>S.made.stolen>0],
  ['townb',()=>`Reach ${W.towns[1].n}`,'Follow the road. Trainers along the way will want a battle.',{tonic:2},()=>S.visited.b],
  ['home','Step inside somebody\'s house','Doors are open here. Residents like visitors.',{tonic:1},()=>Object.keys(S.seenIn).some(k=>k.includes('house')&&k!==HOME_ID&&k!==LAB_ID)],
  ['sword','Arm a monster with a sword',()=>`The blacksmith in ${W.towns[1].n} gives newcomers their first.`,{ring:3},()=>everyone().some(c=>c.w)],
  ['fuse','Fuse a new monster','The Fusion Lab has the purple dome. Two to five donors, five body parts.',{catalyst:1},()=>S.made.fused>0],
  ['forge','Forge a new move','The Move Factory has the smokestacks.',{gring:2},()=>S.made.moves>0],
  ['city',()=>`Reach ${W.towns[2].n}`,'The road past the second town ends at the city.',{revive:2},()=>S.visited.c],
  ['cup','Win the Splice Cup','Three rounds in the Stadium. Bring three monsters around level 14 or higher.',{mutagen:2,catalyst:2},()=>S.cup.n>0],
  ['ribbon','Win a town ribbon','Every town has a stadium. Beat two challengers and the leader to earn its ribbon.',{gring:3},()=>ribN()>0],
  ['seven','Collect seven ribbons',()=>ribLine(),{revive:3,catalyst:2},()=>ribN()>=NEED],
  ['league','Win the Spliceleague','Climb the great stairs in the middle of the island and beat everyone inside the dome.',{mutagen:5},()=>rib().lg.n>0]
];
const tx=v=>typeof v==='function'?v():v;
function checkGoals(){
  for(const[k,n,,rw,ok]of GOALS)if(!S.goals[k]&&ok()){S.goals[k]=1;const got=Object.entries(rw).map(([i,c])=>{S.bag[i]=(S.bag[i]||0)+c;return`${c} × ${ITEMS[i].n}`}).join(' and ');toast(`Goal done: ${typeof n==='function'?n():n}. You get ${got}.`,5200);snd('up')}
  hud();
}
const nextGoal=()=>GOALS.find(g=>!S.goals[g[0]]);
function goalsPanel(){openPanel('Goals','var(--sun)',()=>[el('h3','Ribbons'),el('p',ribLine()),ribbonCase(),el('div.list',GOALS.map(([k,n,t,rw])=>el('div.item',{style:S.goals[k]?'opacity:.55':''},el('div',el('b',(S.goals[k]?'Done: ':'')+(typeof n==='function'?n():n)),el('small',tx(t))),el('span.tag',Object.entries(rw).map(([i,c])=>`${c} × ${ITEMS[i].n}`).join(', '))))),...questSection()])}

const enter=b=>enterRoom(b);
async function restHouse(){
  S.rest=room?room.b.town:'a';
  const k=await say('Innkeeper',[r1(['Beds are made and soup is on. Shall I look after your team?','You look tired. Your team looks worse. Shall I see to them?','One of yours is already in a bed. Shall I do the rest?','Clean sheets, warm soup, no questions about the mud. Shall I look after them?'])],LOOKS[1],['Yes, please','Not now']);if(k!==0)return;healAll();snd('heal');save();await say('Innkeeper',[r1(['There. Everyone is back to full health, the ones at the ranch too.','All mended, ranch included. One of them made its own bed. Badly, but still.','Full health, all of them, even at the ranch. They had seconds. I admire that.'])],LOOKS[1]);
}
/* ---------- shop ---------- */
function shopPanel(b){
  const r=makeRng(W.seed+b.town+S.cup.n+Math.floor(S.steps/400)),chips=r.shuffle(BASE_MOVES).slice(0,6);
  openPanel('Shop','#2f9ed0',()=>[el('p',{style:'font:400 19px var(--head)'},`You have ${S.coins} coins`),el('div.cols',{style:'margin-top:12px'},
    el('div',el('h3',{style:'margin-top:0'},'Supplies'),el('div.list',Object.entries(ITEMS).map(([k,i])=>el('div.item',el('div',el('b',i.n+(S.bag[k]?` (you have ${S.bag[k]})`:'')),el('small',i.t)),el('button.sun',{disabled:S.coins<i.p,onclick:()=>{if(pay(i.p)){S.bag[k]=(S.bag[k]||0)+1;shopPanel(b)}}},String(i.p)))))),
    el('div',el('h3',{style:'margin-top:0'},'Move chips'),el('p.tiny',{style:'margin-bottom:8px'},'Stock changes as you travel. Good raw material for the Move Factory.'),el('div.list',chips.map(m=>{const p=m.p>=90?170:m.p>=50||m.p===0?110:60;return el('div.row',{style:'flex-wrap:nowrap'},el('div',{style:'flex:1'},moveCard(m)),el('button.sun',{disabled:S.coins<p,onclick:()=>{if(pay(p)){S.chips.push(chipOf(m));toast(`${m.n} is in your bag.`);shopPanel(b)}}},String(p)))}))))]);
}
/* ---------- choosing monsters ---------- */
function slot(c,label,hint,on){return el('button.slot'+(c?'.full':''),{onclick:on},c?[pic(c),el('b',nameOf(c)),el('small',`Lv ${c.lv}`),el('div',typesOf(c).map(ty))]:[el('b',label),el('small',hint)])}
function choose(title,color,except,back,cb){openPanel(title,color,()=>[el('button',{onclick:back,style:'margin-bottom:12px'},'Back'),el('div.grid',everyone().filter(c=>!except.includes(c)).map(c=>monPick(c,{on:()=>cb(c)})))])}
function tick(label,item,on,cb){return el('button'+(on?'.sun':''),{disabled:!S.bag[item]&&!on,onclick:cb,ariaPressed:String(!!on)},on?`${label}: added`:`Add ${label} (${S.bag[item]||0})`)}

/* ---------- breeding ---------- */
const EGG_FEE=50;
function ranchPanel(st){
  if(!st||st.k)st={a:null,b:null,mut:false};const{a,b}=st,re=()=>ranchPanel(st),col='#a3402f';
  const set=k=>()=>choose('Pick a parent',col,[a,b].filter(Boolean),re,c=>{st[k]=c;re()});
  const kids=[];if(a&&b)for(let i=0;i<4;i++)kids.push(breed(a,b,makeRng(a.id+b.id+i),0).c);
  const odds=k=>{const o={};for(const x of a.g[k])for(const y of b.g[k])for(const p of[[x,y],[y,x]]){const v=show(k,p);o[v]=(o[v]||0)+12.5}return Object.entries(o).sort((p,q)=>q[1]-p[1]).map(([v,p])=>`${partLabel(k,v)} ${Math.round(p)}%`).join(', ')};
  openPanel('Breeding Ranch',col,()=>[
    el('p','Both parents stay with you. Each one passes on half of its genes, hidden ones included, so a trait can skip a generation and come back.'),
    el('div.pair',{style:'margin:14px 0'},slot(a,'First parent','Tap to choose',set('a')),el('span.plus','+'),slot(b,'Second parent','Tap to choose',set('b'))),
    a&&b?el('div.cols',
      el('div',el('h3',{style:'margin-top:0'},'Could turn out like'),el('div.kids',kids.map(c=>pic(c,200))),
        el('p.tiny',{style:'margin:10px 0'},`Mutation chance ${st.mut?55:10}%. Mutants carry looks and rare traits found nowhere in the wild.`),
        el('div.row',tick('Mutagen','mutagen',st.mut,()=>{st.mut=!st.mut;re()}),el('button.coral',{disabled:S.eggs.length>=4||S.coins<EGG_FEE,onclick:()=>{if(!pay(EGG_FEE))return;if(st.mut)S.bag.mutagen--;const r=breed(a,b,live,st.mut?.55:.1);S.eggs.push({c:r.c,notes:r.notes,myth:r.myth,steps:0,need:70,label:`Egg of ${nameOf(a)} and ${nameOf(b)}`});S.made.bred++;st.mut=false;snd('up');toast('An egg! Walk 70 steps and it hatches.');checkGoals();save();re()}},S.eggs.length>=4?'You carry four eggs already':`Lay an egg (${EGG_FEE} coins)`))),
      el('div',el('h3',{style:'margin-top:0'},'Odds by gene'),['torso','head','arms','legs','ear','tail','back','fluff','eye','pat','tone'].map(k=>el('div.gene',{style:'grid-template-columns:62px 1fr'},el('b',PART_LABEL[k]),el('span',{style:'color:var(--text)'},odds(k)))),carries(a).length+carries(b).length?el('p',{style:'margin-top:8px;color:var(--rare)'},`A mutation is hiding here: ${[...new Set([...carries(a),...carries(b)])].map(k=>PART_NAME[MUTANT[k]]).join(', ')}.`):null)):null,
    S.eggs.length?[el('h3','Your eggs'),el('div.row',S.eggs.map(e=>el('div',{style:'text-align:center;font-size:14px'},eggPic(e,64),`${Math.max(0,e.need-e.steps)} steps`)))]:null]);
}
async function hatch(e){
  trainerXp(12);
  const c=e.c;S.eggs.splice(S.eggs.indexOf(e),1);c.hp=maxHp(c);const inP=S.party.length<4;(inP?S.party:S.box).push(c);if(c.sp>=0){S.seen[c.sp]=1;S.own[c.sp]=1}if(e.myth)S.myth[e.myth]=1;snd('win');music('hatch');setTimeout(()=>cry(c,'baby'),650);
  revealPanel('The egg hatched','#a3402f',c,e.notes||[],inP?`${nameOf(c)} joined your team.`:`${nameOf(c)} is waiting at the ranch.`);
}
function revealPanel(title,color,c,notes,text,more){
  const p=pic(c,440);p.classList.add('pop');p.style.width='min(288px,70%)';
  openPanel(title,color,()=>[el('div.stage',p,el('h2',{style:'margin-top:4px'},nameOf(c)),el('div.row',{style:'justify-content:center;margin-top:8px'},typesOf(c).map(ty),c.tr.map(traitTag),el('span.tag','Lv '+c.lv))),
    notes.length?el('p',{style:'text-align:center;font-size:18px;margin-top:12px;color:var(--rare)'},`Something rare: ${notes.join(' and ')}!`):null,el('p',{style:'text-align:center;margin:10px 0 14px'},text),
    el('div.row',{style:'justify-content:center'},more,el('button.sun',{onclick:()=>monPanel(c)},'Look closer'),el('button',{onclick:closePanel},'Keep going'))]);
}
/* ---------- fusion: up to five donors, five body parts ---------- */
const fuseFee=n=>80+(n-2)*50;
function fusionPanel(st){
  if(!st||!st.D)st={D:[],pick:{},mut:false};const{D}=st,n=D.length,re=()=>fusionPanel(st),col='#6a4fc2';
  const setD=l=>{st.D=l;st.pick=l.length>1?autoPick(l):{};fusionPanel(st)};
  const add=()=>choose('Pick a donor',col,D,re,c=>setD([...D,c]));let pv=null,sure=false;if(n>1)pv=fuse(D,st.pick,makeRng(D.map(d=>d.id).join('')+JSON.stringify(st.pick)),0);const idle=n>1?D.filter((_,i)=>!SLOT_KEYS.some(k=>st.pick[k]===i)):[];
  openPanel('Fusion Lab',col,()=>[
    el('p','Pick two to five donors, then choose who gives each body part. Every donor is used up, for good. More donors means more traits to combine and slightly better stats.'),
    el('div.donors',{style:'margin:14px 0'},D.map((c,i)=>el('button.pick',{onclick:()=>setD(D.filter(x=>x!==c)),title:'Tap to remove'},pic(c),el('span.corner',String(i+1)),el('b',nameOf(c)),`Lv ${c.lv} `,typesOf(c).map(ty))),n<5?el('button.slot',{style:'min-height:150px',onclick:add},el('b',n?'Add donor':'First donor'),el('small',n<2?'You need at least two':'Optional')):null),
    pv?el('div.cols',
      el('div',SLOT_KEYS.map(k=>el('div.part',el('div',el('b',SLOTS[k].n),el('small',SLOTS[k].t)),el('div.row',{style:'gap:5px'},D.map((c,i)=>{const v=SLOTS[k].genes[0],x=show(v,c.g[v]);return el('button.mini2'+(st.pick[k]===i?'.on':''),{onclick:()=>{st.pick={...st.pick,[k]:i};re()},title:nameOf(c)},pic(c),el('small',k==='tail'?(x!=='none'?partLabel('tail',x):partLabel('back',show('back',c.g.back))):partLabel(v,x)))}))))),
      el('div',el('div.stage',pic(pv.c),el('h2',nameOf(pv.c)),el('div.row',{style:'justify-content:center;margin-top:6px;gap:6px'},typesOf(pv.c).map(ty),pv.c.tr.map(traitTag))),
        pv.myths.length?el('p',{style:'margin-top:10px;color:var(--rare)'},`These traits react. It would become ${pv.myths.map(t=>TRAITS[t].n).join(' and ')}.`):null,
        el('h3',`Level ${pv.c.lv}`),STATS.map(k=>{const v=stat(pv.c,k),o=Math.max(...D.map(d=>stat({...d,lv:pv.c.lv,w:null},k)));return el('div.stat',{style:'grid-template-columns:74px 1fr 126px'},STAT_NAME[k],el('div',el('i',{style:`width:${clamp(v/(k==='hp'?120:70)*100,5,100)}%`})),el('b',`${v} (${v>=o?'+':''}${v-o} on best)`))}),
        el('p',{style:'margin-top:10px'},'Moves: '+pv.c.mv.map(m=>m.n).join(', ')+'.'),pv.rest.length?el('p.tiny',`Left over as chips: ${pv.rest.map(m=>m.n).join(', ')}.`):null,
        idle.length?el('p',{style:'margin-top:8px;color:var(--rare)'},`${idle.map(nameOf).join(' and ')} would give no body part. Use every donor or remove it.`):null,
        el('p.tiny',{style:'margin:10px 0 8px'},`Mutation chance ${st.mut?60:12}%. Swords go back in your bag.`),
        el('div.row',tick('Mutagen','mutagen',st.mut,()=>{st.mut=!st.mut;re()}),el('button.coral',{disabled:S.coins<fuseFee(n)||idle.length>0,onclick:e=>{if(!sure){sure=true;e.target.textContent=`Say goodbye to all ${n}?`;return}doFuse(st)}},`Fuse (${fuseFee(n)} coins)`)))):null]);
}
async function doFuse(st){
  const D=st.D;if(!pay(fuseFee(D.length)))return;if(st.mut)S.bag.mutagen--;
  const r=fuse(D,st.pick,makeRng(D.map(d=>d.id).join('')+JSON.stringify(st.pick)),st.mut?.6:.12,live),c=r.c,inP=D.some(d=>S.party.includes(d));
  for(const d of D)if(d.w)S.swords.push(d.w);S.party=S.party.filter(x=>!D.includes(x));S.box=S.box.filter(x=>!D.includes(x));(inP?S.party:S.box).unshift(c);r.rest.forEach(m=>S.chips.push(chipOf(m)));S.made.fused++;for(const m of r.myths)S.myth[m]=1;if(!S.party.length)S.party.push(S.box.shift());
  save();snd('fuse');openPanel('Fusion Lab','#6a4fc2',()=>el('div.fuse.go',D.map((d,i)=>{const p=pic(d),a=i/D.length*6.283-PI/2;p.classList.add('in');p.style.setProperty('--x',Math.round(Math.cos(a+(D.length===2?PI/2:0))*190)+'px');p.style.setProperty('--y',Math.round(Math.sin(a+(D.length===2?PI/2:0))*80)+'px');return p}),el('div.ring')));$('pclose').hidden=true;await wait(isStill.matches?150:1650);snd('big');
  revealPanel('Fusion complete','#6a4fc2',c,r.notes,inP?`${nameOf(c)} takes its place on your team.`:`${nameOf(c)} is waiting at the ranch.`,el('button',{onclick:()=>fusionPanel()},'Fuse again'));checkGoals();
}
/* ---------- blacksmith ---------- */
const smithStock=b=>makeRng(W.seed+b.id+'smith'+S.cup.n).shuffle(Object.keys(SWORDS)).slice(0,6);
async function smithTalk(){
  if(!S.got.gladius){S.got.gladius=1;S.swords.push('gladius');snd('up');save();await say('Smith',['First time in my shop? Nobody leaves unarmed.','Here, a Gladius. Roman pattern, short, honest. Put it on whichever monster looks bravest.'],LOOKS[0]);toast('You got a Gladius. Equip it from the bag.',4200);return}
  smithPanel();
}
function smithPanel(){
  const b=room?room.b:W.buildings.find(b=>b.k==='smith');openPanel('Blacksmith','#5a6a88',()=>[el('p',{style:'font-size:24px'},`${S.coins} coins`),el('p.tiny','Each one is a different shape from a different place. The rack changes after every Splice Cup.'),el('div.list',{style:'margin-top:12px'},smithStock(b).map(id=>el('div.item',swordPic(id,84),swordInfo(id),el('button.sun',{disabled:S.coins<SWORDS[id].p||hasSword(id),onclick:()=>{if(pay(SWORDS[id].p)){S.swords.push(id);snd('up');toast(`${SWORDS[id].n} is in your bag.`);save();smithPanel()}}},hasSword(id)?'Owned':String(SWORDS[id].p))))),S.swords.length?el('button',{style:'margin-top:14px',onclick:()=>bagPanel('swords')},'Equip a sword'):null]);
}
/* ---------- move factory ---------- */
const FORGE_FEE=40;
function factoryPanel(st){
  if(!st||st.k)st={a:null,b:null,cat:false,tab:'fuse'};const re=()=>factoryPanel(st),col='#c96a14',{a,b}=st;
  const pickChip=k=>()=>openPanel('Pick a chip',col,()=>[el('button',{onclick:re,style:'margin-bottom:12px'},'Back'),el('div.list',{style:'grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))'},S.chips.filter(m=>m!==st.a&&m!==st.b).map(m=>moveCard(m,{on:()=>{st[k]=m;re()}}))),S.chips.filter(m=>m!==st.a&&m!==st.b).length?null:el('p','No chips left. Press some moves out of your monsters first.')]);
  const chipSlot=(m,k,l)=>m?el('div',{style:'width:100%'},moveCard(m,{on:pickChip(k)})):el('button.slot',{style:'min-height:92px',onclick:pickChip(k)},el('b',l),el('small','Tap to choose'));
  const pv=a&&b?fuseMoves(a,b,makeRng(a.id+b.id),0).move:null;
  const fuseTab=()=>[el('p','Feed in two chips and the press hammers them into one move. Different types react with each other. Fused moves can go back in, up to tier 5.'),
    el('div.pair',{style:'margin:14px 0'},chipSlot(a,'a','First chip'),el('span.plus','+'),chipSlot(b,'b','Second chip')),
    pv?[el('h3','Out comes'),moveCard(pv),pv.re&&!S.react[pv.re]?el('p',{style:'margin-top:8px;color:var(--rare)'},'A reaction you have not tried yet.'):null,el('p.tiny',{style:'margin:12px 0 8px'},pv.p?`${st.cat?65:18}% chance of a quirk on top: ${QUIRKS.map(q=>FX[q].q).join(', ')}.`:'Support moves do not pick up quirks.'),
      el('div.row',tick('Catalyst','catalyst',st.cat,()=>{st.cat=!st.cat;re()}),el('button.coral',{disabled:S.coins<FORGE_FEE,onclick:()=>doForge(st)},`Start the press (${FORGE_FEE} coins)`))]:null];
  const pressTab=()=>st.mon?[el('p',`Which move should come out of ${nameOf(st.mon)}? It will forget it.`),el('div.list',{style:'margin-top:12px'},st.mon.mv.map(m=>moveCard(m,{off:st.mon.mv.length<2,on:()=>{st.mon.mv=st.mon.mv.filter(x=>x!==m);S.chips.push(chipOf(m));toast(`${m.n} is a chip now.`);snd('hit');if(st.mon.mv.length<2)st.mon=null;save();re()}}))),el('button',{style:'margin-top:12px',onclick:()=>{st.mon=null;re()}},'Back')]
    :[el('p','Press a known move out of a monster and into a chip. It always keeps at least one move.'),el('div.grid',{style:'margin-top:12px'},everyone().map(c=>monPick(c,{off:c.mv.length<2,on:()=>{st.mon=c;re()}})))];
  openPanel('Move Factory',col,()=>[el('div.tabs',[['fuse','Fuse chips'],['press','Press chips from a monster']].map(([k,n])=>el('button'+(st.tab===k?'.on':''),{onclick:()=>{st.tab=k;re()}},n))),el('p.tiny',{style:'margin-bottom:8px'},`${S.chips.length} chips, ${S.coins} coins`),...(st.tab==='press'?pressTab():fuseTab())]);
}
async function doForge(st){
  if(!pay(FORGE_FEE))return;if(st.cat)S.bag.catalyst--;const{a,b}=st,r=fuseMoves(a,b,makeRng(a.id+b.id),st.cat?.65:.18,live),m=chipOf(r.move);const nw=r.move.re&&!S.react[r.move.re];
  S.chips=S.chips.filter(x=>x!==a&&x!==b);S.chips.unshift(m);if(r.move.re)S.react[r.move.re]=1;S.made.moves++;save();
  const box=el('div.fuse',{style:'display:grid;place-items:center'}),say_=el('p',{style:'color:#fff;font:400 26px var(--head)'},'Clang');box.append(say_);
  openPanel('Move Factory','#c96a14',()=>box);$('pclose').hidden=true;for(const w of isStill.matches?[]:['Clang','Clang','Hiss']){say_.textContent=w;say_.classList.remove('pop');void say_.offsetWidth;say_.classList.add('pop');snd('hit');await wait(430)}snd('up');
  const card=moveCard(m);card.classList.add('pop');const name=el('input.name',{id:'mvname',value:m.n,maxLength:22,ariaLabel:'Move name',oninput:e=>{const v=e.target.value.trim();if(v){m.n=v;card.querySelector('b').textContent=v}},onchange:()=>save()});
  openPanel('Fresh off the press','#c96a14',()=>[card,r.quirk?el('p',{style:'margin-top:12px;font-size:18px;color:var(--rare)'},`It picked up a quirk. ${FX[r.quirk].q}: ${FX[r.quirk].t()}.`):null,nw?el('p',{style:'margin-top:8px'},`New reaction for your field guide: ${REACT[r.move.re][0]}.`):null,el('h3','Name your move'),name,el('div.row',{style:'margin-top:16px'},el('button.sun',{onclick:()=>teachPanel(m)},'Teach it now'),el('button',{onclick:()=>factoryPanel()},'Forge another'),el('button',{onclick:closePanel},'Done'))]);
  checkGoals();
}
/* ---------- stadium ---------- */
const ROUND=['Quarterfinal','Semifinal','Final'];
function rivals(){const r=makeRng(W.seed+'cup'+S.cup.n),n=r.shuffle(TRAINER_FIRST),st=r.shuffle(CUP_STYLE.slice(1));return[0,1,2,3,4,5,6].map(i=>({n:(i===4?'Champion':st[i>4?i-1:i])+' '+n[i],look:r.int(0,LOOKS.length-1)}))}
const FOES=[0,1,4];
function bracket(done){
  const v=rivals(),you='You',c=(n,o)=>el('div.bk'+(n===you?'.you':'')+(o?'.out':''),n),tbd=()=>el('div.bk.tbd','To play');
  const col=(h,...k)=>el('div',{style:'justify-content:flex-start'},el('b.bh',h),el('div.lane',k));
  return el('div.bracket',{style:'margin:14px 0'},
    col('Quarterfinal',c(you),c(v[0].n,done>0),c(v[1].n),c(v[2].n,done>0),c(v[3].n,done>0),c(v[4].n),c(v[5].n),c(v[6].n,done>0)),
    col('Semifinal',done>0?[c(you),c(v[1].n,done>1),c(v[4].n),c(v[5].n,done>1)]:[tbd(),tbd(),tbd(),tbd()]),
    col('Final',done>1?[c(you),c(v[4].n,done>2)]:[tbd(),tbd()]),col('Champion',done>2?c(you):tbd()));
}
function stadiumPanel(){
  if(room&&room.b.town!=='c')return ringPanel(room.b.town);
  const run=S.cup.run,done=run?run.done:0,ready=S.party.length>=3,lv=[12,14,16].map(l=>l+S.cup.n*5);
  openPanel('Stadium','#d63447',()=>[
    el('p',run?`You are in the Splice Cup. Next up: the ${ROUND[done].toLowerCase()}.`:`The Splice Cup: eight trainers, three rounds, three monsters each. Rivals run from level ${lv[0]} to ${lv[2]+1}. Your team is healed before every round.${S.cup.n?` You have won ${S.cup.n} time${S.cup.n>1?'s':''}, so everyone has trained harder.`:''}`),
    bracket(done),
    el('h3','Your three'),ready?el('div.grid',{style:'grid-template-columns:repeat(3,minmax(0,150px))'},S.party.slice(0,3).map(c=>monPick(c,{on:()=>monPanel(c,stadiumPanel)}))):el('p','You need three monsters on your team to enter.'),
    el('p.tiny',{style:'margin:10px 0'},'The first three on your team compete. Change the order from the Team screen.'),
    el('div.row',el('button.big.coral',{disabled:!ready,onclick:cupRound},run?`Play the ${ROUND[done].toLowerCase()}`:'Enter the Splice Cup'),run?el('button',{onclick:()=>{S.cup.run=null;stadiumPanel()}},'Withdraw'):null)]);
}
async function cupRound(){
  if(!S.cup.run)S.cup.run={done:0};const q=S.cup.run.done,v=rivals()[FOES[q]],foe=cupRival(SP,W.seed,q,S.cup.n);healAll();save();$('sheet').hidden=true;panelClose=null;mode='talk';
  await say(v.n,r1([['First round nerves? Mine are all fused out of me.','I have a dinner booked at seven. I told them I might be early.','My monster has a warm-up routine. It was the nap you just saw.'],['You got this far on luck or on breeding. Let us find out which.','Everyone here has a favourite. I asked around. It is neither of us.','I watched your last round. I took notes. One of them says "uh oh".'],['Nobody has taken this cup from me. My monsters were built for this floor.','I polish that cup every morning. I have grown very attached to my own reflection.','They have already engraved my name. It would be such a bother to change it.']][q]),LOOKS[v.look]);
  const r=await startBattle(S.party.slice(0,3),foe.team,{trainer:1,smart:1,stadium:1,foeName:v.n,look:LOOKS[v.look],boss:q===2});healAll();mode='world';$('hud').hidden=false;
  if(r.over!=='win'){S.cup.run=null;save();hud();await say(v.n,[r1(['Good fight. Fuse something, forge something, come back.','You made me stand up. Nobody makes me stand up. Come back soon.','Close. I will describe it as closer when I tell it. Come back.'])],LOOKS[v.look]);return stadiumPanel()}
  const prize=[120,200,500][q];S.coins+=prize;S.cup.run.done++;
  if(q<2){toast(`You win the ${ROUND[q].toLowerCase()} and ${prize} coins.`);save();hud();return stadiumPanel()}
  S.cup.n++;S.cup.run=null;giveRibbon('c');
  const k=live.pick(Object.keys(MUTANT)),base=spawn(live.pick(SP.filter(s=>s.rar>=1&&s.rar<3&&!s.queen)),8,live,{special:1});base.g[k]=[MUTANT[k],MUTANT[k]];base.made=['egg'];base.gen=0;
  S.eggs.length<4?S.eggs.push({c:base,notes:[`a mutant ${PART_LABEL[k].toLowerCase()}: ${PART_NAME[MUTANT[k]]}`],steps:0,need:60,label:'Prize egg of the Splice Cup'}):S.box.push(base);
  const pz=S.cup.n===1&&!hasSword('claymore')?'claymore':Object.keys(SWORDS).find(id=>!hasSword(id));if(pz)S.swords.push(pz);
  snd('win');checkGoals();save();
  openPanel('Splice Cup champion','var(--sun)',()=>[el('div.stage',null,trophy(),el('h2',{style:'font-size:36px;margin-top:6px'},'You won the Splice Cup'),el('div.row',{style:'justify-content:center;margin-top:8px'},S.party.slice(0,3).map(c=>{const p=pic(c,260);p.style.width='31%';p.style.maxWidth='150px';return p}))),
    el('p',{style:'margin:14px 0'},`${v.n} hands over the cup, ${prize} coins${pz?`, a ${SWORDS[pz].n}`:''} and a prize egg with something strange moving inside. Next season everyone comes back five levels stronger.`),el('div.row',el('button.sun',{onclick:closePanel},'Back to the city'),el('button',{onclick:()=>{$('sheet').hidden=true;save(true);toTitle()}},'Grow a new island'))]);
}
function trophy(){return copyOf(propSnap('trophy',trophyGeo,{y:.62,d:4.4,ry:.35}),'width:192px;height:192px')}
