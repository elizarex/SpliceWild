/* Shared state and interface helpers */
let S=null,W=null,SP=null;           /* save, world, species */
const $=id=>document.getElementById(id);
function el(tag,props,...kids){
  const[t,...cls]=tag.split('.'),e=document.createElement(t||'div');if(cls.length)e.className=cls.join(' ');
  if(props&&(typeof props!=='object'||props instanceof Node||Array.isArray(props))){kids.unshift(props);props=null}
  for(const k in props||{}){const v=props[k];if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v)}
  for(const k of kids.flat(3))if(k!=null&&k!==false)e.append(k);return e;
}
const wait=ms=>new Promise(r=>bpTimer(r,ms));
/* bitmaps are cached, so the page always gets its own copy */
function pic(c,size,sil){const s=monSnap(c,sil),v=document.createElement('canvas');v.width=v.height=SNAP;v.getContext('2d').drawImage(s,0,0);v.setAttribute('role','img');v.setAttribute('aria-label',sil?'Unknown monster':c.nm?c.nm.join(''):'Monster');return v}
function copyOf(cv,css){const v=document.createElement('canvas');v.width=cv.width;v.height=cv.height;v.getContext('2d').drawImage(cv,0,0);if(css)v.style.cssText=css;return v}
const ty=t=>el('span.ty.'+t,{style:`background:${TYPES[t].c}`},t);
const traitTag=t=>el('span.tag.r'+TRAITS[t].r,{title:TRAITS[t].t},TRAITS[t].n);
function toast(s,ms=3200){const d=el('div',s);$('toasts').append(d);while($('toasts').children.length>2)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),ms)}

/* ---------- sound: short synthesized blips ---------- */
let AC=null;
function snd(k,x=0){
  musicCue(k,x);
  if(S&&S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime;
  if(!(!themeDark&&(k==='blip'||k==='tap'||k==='alert'))&&SFX(k,x))return;
  const tone=(f,d,at=0,type='square',v=.05,to)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g).connect(aOut());o.start(t+at);o.stop(t+at+d)};
  const rush=(d,v,f0,f1)=>{const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),q=b.getChannelData(0);let h=0;for(let i=0;i<n;i++){if(i%5===0)h=Math.random()*2-1;q[i]=Math.round(h*6)/6}const s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;l.type='lowpass';l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l).connect(g).connect(aOut());s.start(t)};
  ({win2:()=>[523,659,784,1047,1319].forEach((f,i)=>{tone(f,i===4?.5:.13,i*.09,'square',.05);tone(f/2,i===4?.5:.13,i*.09,'triangle',.08)}),flash:()=>{rush(.7,.2,6000,300);tone(1800,.5,0,'sine',.06,200)},boom:()=>{rush(.55,.22,2600,90);tone(150,.4,0,'sine',.22,34);tone(320,.12,0,'sawtooth',.06,60)},thud:()=>{rush(.2,.12,700,80);tone(110,.18,0,'sine',.2,38)},dash:()=>rush(.22,.08,500,3200),beam:()=>{rush(.8,.13,4200,500);tone(90,.8,0,'sawtooth',.07,240);tone(660,.7,0,'square',.02,180)},charge:()=>{tone(200+x*380,.2,0,'triangle',.08,330+x*640);tone(400+x*760,.12,.03,'square',.03)},beat:()=>tone(523*Math.pow(1.1225,Math.min(9,x)*1.0),.09,0,'square',.05),push:()=>{tone(180+x*430,.06,0,'square',.04,260+x*560);tone(90,.04,0,'triangle',.06)},lock:()=>{tone(1500+x*260,.05,0,'square',.05);tone(740*Math.pow(1.19,x),.22,.05,'triangle',.09);tone(1480*Math.pow(1.19,x),.3,.07,'square',.03)},snap:()=>{tone(1300,.09,0,'sawtooth',.09,120);tone(220,.3,.04,'square',.07,50);tone(1700,.05,.02,'square',.05,500)},tap:()=>tone(520,.05),hit:()=>{tone(190,.14,0,'sawtooth',.08,60);tone(90,.1,0,'square',.05)},big:()=>{tone(240,.22,0,'sawtooth',.1,45);tone(120,.2,.03,'square',.07,40)},cast:()=>tone(300,.18,0,'triangle',.08,720),heal:()=>[523,659,784].forEach((f,i)=>tone(f,.12,i*.07,'triangle',.07)),up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.13,i*.08,'square',.045)),win:()=>[523,523,659,784,659,1047].forEach((f,i)=>tone(f,.17,i*.11,'square',.05)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.22,i*.16,'triangle',.08)),fuse:()=>{tone(110,1.4,0,'sawtooth',.05,1200);[784,988,1318].forEach((f,i)=>tone(f,.3,1.45+i*.07,'triangle',.08))},alert:()=>{tone(880,.08);tone(1175,.14,.09)},step:()=>tone(130,.03,0,'triangle',.02),hit2:()=>{tone(260,.1,0,'sawtooth',.07,90);tone(120,.08,0,'square',.05)},miss:()=>tone(150,.22,0,'square',.05,70),block:()=>{tone(900,.06,0,'square',.05);tone(1400,.12,.03,'triangle',.06)},door:()=>{tone(160,.09,0,'square',.05,110);tone(110,.12,.1,'square',.05,80)},blip:()=>tone(360+Math.random()*90,.025,0,'square',.012),coo:()=>{tone(420,.09,0,'triangle',.02,360);tone(400,.12,.12,'triangle',.02,330)}}[k]||(()=>{}))()}catch(e){}
}

/* ---------- panels ---------- */
let panelClose=null,lastFocus=null;
function openPanel(title,color,build,onClose){
  if($('sheet').hidden)lastFocus=document.activeElement;
  $('ptitle').textContent=title;$('panel').style.setProperty('--c',color||'var(--sun)');$('panel').style.setProperty('--ct',['var(--sun)','#fff'].includes(color||'var(--sun)')?'var(--ink)':'#fff');
  const b=$('pbody');b.replaceChildren(...[build()].flat(4).filter(k=>k!=null&&k!==false));$('sheet').hidden=false;b.scrollTop=0;$('pclose').hidden=false;panelClose=onClose||null;
  const n=pnBackBtn()?'Back':'Close';$('pclose').textContent=n;$('pclose').setAttribute('aria-label',n);
}
/* a page that was opened from another page has its own way back: the corner button, Escape and the controller take that one first */
const pnBackBtn=()=>[...$('pbody').querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.back||b.textContent.trim()==='Back');
function pnBack(){if($('sheet').hidden||$('pclose').hidden)return;const b=pnBackBtn();b?b.click():closePanel()}
function closePanel(){if($('sheet').hidden||$('pclose').hidden)return;$('sheet').hidden=true;$('pbody').replaceChildren();const f=panelClose;panelClose=null;if(f)f();if(lastFocus&&lastFocus.focus&&document.contains(lastFocus)&&lastFocus!==document.body)lastFocus.blur();save()}
$('pclose').onclick=()=>{snd('tap');pnBack()};
$('sheet').addEventListener('pointerdown',e=>{if(e.target===$('sheet'))closePanel()});
document.addEventListener('click',e=>{if(e.target.closest('button'))snd('tap')},true);

/* ---------- dialogue ---------- */
let talkNext=null;
function say(who,lines,look,opts){
  lines=[].concat(lines);
  return new Promise(res=>{
    let i=0,n=0,tm=null;const box=$('talk'),x=$('face').getContext('2d');$('face').hidden=!look;
    const pic_=open=>{
      if(!look)return;
      const text=lines[i]||'';
      const mood=/\b(sorry|awful|afraid|terrible|hurt|angry|lost)\b/i.test(text)?'upset':
        /\b(thank you|thanks|brilliant|hooray|delighted|wonderful)\b/i.test(text)?'happy':'';
      x.clearRect(0,0,SNAP,SNAP);
      x.drawImage(look.g?monFace(look,open?'talk':mood==='upset'?'hurt':mood):personSnap(look,open?'talk':mood),0,0);
    };
    const stop=()=>{clearInterval(tm);tm=null;typing=false;n=1e9;$('said').textContent=lines[i];pic_(false)};
    const draw=()=>{clearInterval(tm);if(window.nbLine)nbLine(who,lines[i],!!opts&&i===lines.length-1);$('who').textContent=who;$('choices').replaceChildren(...(opts&&i===lines.length-1?opts.map((o,k)=>el('button'+(o.t?o.glow?'.sun.known':'':k?'':'.sun'),{onclick:e=>{e.stopPropagation();done(k)}},o.t||o)):[]));pic_(false);
      if(isStill.matches||S&&S.text==='instant'){stop();return}n=0;typing=true;$('said').textContent='';tm=setInterval(()=>{if(bpPaused())return;n+=2;const l=lines[i];$('said').textContent=l.slice(0,n);if(n%6===0){pic_(n%12===0);snd('blip')}if(n>=l.length)stop()},24)};
    const done=v=>{clearInterval(tm);typing=false;if(window.nbDone)nbDone();talkNpc=null;box.hidden=true;talkNext=null;res(v)};
    talkNext=()=>{if(tm){stop();return}if(i<lines.length-1){i++;draw();snd('tap')}else if(!opts){snd('tap');done(0)}};
    box.hidden=false;draw();
  });
}
$('talk').addEventListener('click',()=>talkNext&&talkNext());

/* ---------- monster cards ---------- */
function monPick(c,o={}){
  const hp=c.hp/maxHp(c);
  return el('button.pick'+(o.sel?'.sel':'')+(o.dim||c.hp<=0?'.dim':''),{onclick:o.on,disabled:!!o.off},pic(c),c.gen?el('span.corner','Gen '+c.gen):null,el('b',nameOf(c)),`Lv ${c.lv} `,heartsOf(c)&&everyone().includes(c)?el('span',{style:'color:#ff7a9e;letter-spacing:-1px'},'\u2665'.repeat(heartsOf(c))+' '):'',typesOf(c).map(ty),el('div.mini',el('i',{style:`width:${hp*100}%;background:${hp<.25?'#ff4f5e':hp<.5?'#ffb52e':'#4cc26a'}`})));
}
const pipCost=(m,c)=>el('span.cost',{title:'Energy cost'},String(c??m.c));
function moveCard(m,o={}){
  const t=m.t.map(x=>TYPES[x].c);
  const c=el((o.on?'button':'div')+'.mv'+(o.sel?'.sel':''),{onclick:o.on,disabled:!!o.off,style:`--a:${t[0]};--b:${t[1]||t[0]}`},pipCost(m,o.cost),el('b',m.n),el('small',m.t.join(' + ')+(m.p?` · power ${m.p}`:' · support')+(m.acc<100?` · ${m.acc}% aim`:'')+(m.tier>1?` · tier ${m.tier}`:'')+` · ${beatsOf(m).length} beats`+(mastery(m)>1?` · mastery ${mastery(m)}`:'')));
  if(o.fx!==false&&m.fx.length)c.append(el('small',fxText(m).join(', ')));if(o.note)c.append(o.note);return c;
}
const partLabel=(k,v)=>PART_NAME[v]||v;
function statRows(c,cmp){const mx={hp:260,atk:160,def:160,spd:160};return STATS.map(k=>{const v=stat(c,k),d=cmp?v-stat(cmp,k):0;return el('div.stat',STAT_NAME[k],el('div',el('i',{style:`width:${clamp(v/(mx[k]*(c.lv+12)/50)*100,4,100)}%`})),el('b',String(v)))})}
function geneTable(c){
  return[...['head','torso','arms','legs','ear','tail','back','fluff','wear','eye','pat','tone'].map(k=>{const a=show(k,c.g[k]),h=hidden(k,c.g[k]),mu=v=>v===MUTANT[k];return el('div.gene',el('b',PART_LABEL[k]),el('span'+(mu(a)?'.mut':''),partLabel(k,a)),el('span'+(mu(h)&&h!==a?'.mut':''),h===a?'pure':'hides '+partLabel(k,h)))}),
    el('div.gene',el('b','Element'),el('span',c.g.type[0]),el('span',c.g.type[0]===c.g.type[1]?'pure':'and '+c.g.type[1]))];
}
function monSheet(c,back){
  const inP=S.party.includes(c),name=el('input.name',{id:'nick',value:nameOf(c),maxLength:14,ariaLabel:'Name',onchange:e=>{const v=e.target.value.trim();c.nick=v&&v!==c.nm.join('')?v:undefined;e.target.value=nameOf(c);save()}});
  const act=el('div.row',{style:'margin-top:12px'});
  if(back)act.append(el('button',{onclick:back},'Back'));
  act.append(el('button',{onclick:()=>cry(c)},'Hear its cry'));
  if(inP||S.box.includes(c))act.append(el('button.teal',{onclick:()=>mfPanel(c,()=>monPanel(c,back))},'Parts workshop'));
  if(inP&&S.party[0]!==c)act.append(el('button.sun',{onclick:()=>{S.party.splice(S.party.indexOf(c),1);S.party.unshift(c);toast(`${nameOf(c)} leads the team.`);teamPanel()}},'Make leader'));
  if(inP&&S.party.length>1)act.append(el('button',{onclick:()=>{S.party.splice(S.party.indexOf(c),1);S.box.unshift(c);teamPanel()}},'Send to ranch'));
  if(!inP)act.append(el('button.teal',{disabled:S.party.length>=4,onclick:()=>{S.box.splice(S.box.indexOf(c),1);S.party.push(c);teamPanel()}},S.party.length>=4?'Team is full':'Add to team'));
  if(!inP){let sure=false;act.append(el('button',{onclick:e=>{if(!sure){sure=true;e.target.textContent=`Release ${nameOf(c)} for good?`;return}if(c.w)S.swords.push(c.w);S.box.splice(S.box.indexOf(c),1);toast(`${nameOf(c)} wandered off, happy.`);teamPanel()}},'Release'))}
  if(S.bag.tonic&&c.hp<maxHp(c)&&c.hp>0)act.append(el('button',{onclick:()=>{S.bag.tonic--;c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*.6));snd('heal');monPanel(c,back)}},`Give Tonic (${S.bag.tonic})`));
  if(S.bag.revive&&c.hp<=0)act.append(el('button',{onclick:()=>{S.bag.revive--;c.hp=Math.round(maxHp(c)/2);snd('heal');monPanel(c,back)}},`Smelling Salts (${S.bag.revive})`));
  return el('div.cols',
    el('div',el('div.stage',pic(c,420)),el('div',{style:'margin-top:12px'},name),
      el('div.row',{style:'margin-top:8px;gap:6px'},`Level ${c.lv}`,typesOf(c).map(ty),c.gen?el('span.tag',`Gen ${c.gen}`):el('span.tag',c.sp>=0?RARITY[SP[c.sp].rar]:'Hybrid')),
      c.made?el('p.tiny',{style:'margin-top:6px'},`${c.made[0]==='egg'?'Hatched from a prize egg':c.made[0]==='bred'?`Child of ${c.made[1]} and ${c.made[2]}`:`Fused from ${c.made.slice(1).join(', ')}`}.`):null,
      lovePanel(c,()=>monPanel(c,back)),scarRow(c,()=>monPanel(c,back)),
      el('h3','Traits'),el('div.list',c.tr.map(t=>el('div',traitTag(t),' ',TRAITS[t].t))),act),
    el('div',el('p.tiny',`Health ${c.hp} of ${maxHp(c)}. ${xpNeed(c.lv)-c.xp} experience to level ${c.lv+1}.`),statRows(c),
      el('h3','Weapon'),swordRow(c,()=>monPanel(c,back)),el('h3','Moves'),el('div.list',c.mv.map(m=>moveCard(m))),c.learn.length?el('p.tiny',{style:'margin-top:7px'},`Learns ${c.learn[0][1]} at level ${c.learn[0][0]}.`):null,
      el('h3','Genes'),geneTable(c)));
}
const monPanel=(c,back)=>openPanel(nameOf(c),TYPES[typesOf(c)[0]].d,()=>monSheet(c,back));

function teamPanel(){
  openPanel('Team','var(--coral)',()=>[
    el('p.tiny','Up to four monsters travel with you. The first one goes into battle and follows you around.'),
    el('div.grid',{style:'margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(130px,1fr))'},S.party.map(c=>monPick(c,{on:()=>monPanel(c,teamPanel)}))),
    S.eggs.length?[el('h3','Eggs'),el('div.list',S.eggs.map(e=>el('div.item',eggPic(e,56),el('div',el('b',e.label),el('small',`${Math.max(0,e.need-e.steps)} steps until it hatches. Keep walking.`),el('div.mini',{style:'margin:6px 0 0'},el('i',{style:`width:${e.steps/e.need*100}%;background:#ffb700`}))))))]:null,
    el('h3',`Ranch (${S.box.length})`),S.box.length?el('div.grid',S.box.map(c=>monPick(c,{on:()=>monPanel(c,teamPanel)}))):el('p.tiny','Monsters you have no room for wait here. You can swap them in from anywhere.')]);
}
function eggPic(e,s=90){return copyOf(propSnap('egg'+e.c.id,()=>eggGeo(e.c),{y:.55,d:3.6,ry:.3}),`width:${s}px;height:${s}px;flex:none`)}

function bagPanel(tab='items'){
  openPanel('Bag','var(--teal)',()=>[
    el('div.tabs',[['items','Items'],['chips',`Move chips (${S.chips.length})`],['swords',`Weapons (${S.swords.length})`],...(Object.keys(S.verses||{}).length?[['song',"Linnet's lullaby"]]:[]),['story','Journal']].map(([k,n])=>el('button'+(tab===k?'.on':''),{onclick:()=>bagPanel(k)},n))),
    tab==='story'?storyTab():tab==='song'?songTab():tab==='swords'?swordTab():tab==='items'?el('div.list',Object.keys(ITEMS).map(k=>el('div.item',{style:S.bag[k]?'':'opacity:.5'},el('div',el('b',`${ITEMS[k].n} × ${S.bag[k]||0}`),el('small',ITEMS[k].t)),(k==='tonic'&&S.bag.tonic)?el('button',{onclick:()=>{const c=S.party.filter(c=>c.hp>0&&c.hp<maxHp(c)).sort((a,b)=>a.hp/maxHp(a)-b.hp/maxHp(b))[0];if(!c)return toast('Nobody on the team needs one.');S.bag.tonic--;c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*.6));snd('heal');toast(`${nameOf(c)} feels better.`);bagPanel()}},'Use on the weakest'):null)))
    :[el('p.tiny','A chip teaches its move to one monster. If the monster already knows four, the move it forgets comes back as a chip. Fuse two chips at the Move Factory to invent a new move.'),
      el('div.list',{style:'margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))'},S.chips.length?S.chips.map(m=>moveCard(m,{on:()=>teachPanel(m)})):el('p','No chips yet. Buy some, find some, or press them out of a monster at the Move Factory.'))]]);
}
/* ---------- swords ---------- */
const swordStats=id=>Object.entries(SWORDS[id].st).map(([k,v])=>`${STAT_NAME[k]} ${v>0?'+':''}${Math.round(v*100)}%`).join(', ');
function wield(c,id){const o=c.w,h=c.hp/maxHp(c);if(o)S.swords.push(o);c.w=id||undefined;if(id)S.swords.splice(S.swords.indexOf(id),1);c.hp=c.hp>0?Math.max(1,Math.round(h*maxHp(c))):0;snd('up');save();checkGoals()}
const swordInfo=id=>el('div',el('b',SWORDS[id].n),el('small',`${SWORDS[id].o}. ${swordStats(id)}.`),el('small',SWORDS[id].t));
function swordRow(c,re){return el('div.item',c.w?swordPic(c.w,80):null,c.w?swordInfo(c.w):el('div',el('b','Unarmed'),el('small',S.swords.length?'Hands, mouth or mind, it will find a way to hold one.':'Blacksmiths sell swords, and some trainers give theirs up.')),el('div.row',{style:'flex:none;flex-direction:column;align-items:stretch'},S.swords.length?el('button.sun',{onclick:()=>swordPick(c,re)},c.w?'Change':'Equip'):null,c.w?el('button',{onclick:()=>{wield(c,null);re()}},'Take off'):null))}
function swordPick(c,re){openPanel(`A weapon for ${nameOf(c)}`,'#5a6a88',()=>[el('button',{onclick:re,style:'margin-bottom:12px'},'Back'),el('div.list',[...new Set(S.swords)].sort((a,b)=>(SWORDS[a].fam||'').localeCompare(SWORDS[b].fam||'')).map(id=>el('div.item',swordPic(id,84),swordInfo(id),el('button.sun',{onclick:()=>{wield(c,id);re()}},'Equip'))))])}
function swordTab(){return[el('p.tiny','A weapon raises stats and does something of its own. Any monster can carry one, arms or no arms.'),el('div.list',{style:'margin-top:12px'},S.swords.slice().sort((a,b)=>(SWORDS[a].fam||'').localeCompare(SWORDS[b].fam||'')).map(id=>el('div.item',swordPic(id,84),swordInfo(id),el('button.sun',{onclick:()=>openPanel(`Who takes the ${SWORDS[id].n}?`,'#5a6a88',()=>[el('div.grid',everyone().map(c=>monPick(c,{on:()=>{wield(c,id);bagPanel('swords')}}))),el('button',{style:'margin-top:14px',onclick:()=>bagPanel('swords')},'Back')])},'Give'))),everyone().filter(c=>c.w).map(c=>el('div.item',swordPic(c.w,84),swordInfo(c.w),el('span.tag',`held by ${nameOf(c)}`)))),S.swords.length||everyone().some(c=>c.w)?null:el('p','No weapons yet. The blacksmith in the second town gives newcomers their first.')]}
function teachPanel(m,c){
  openPanel('Teach '+m.n,'var(--teal)',()=>!c?[moveCard(m),el('h3','Who learns it?'),el('div.grid',[...S.party,...S.box].map(x=>monPick(x,{on:()=>{if(x.mv.some(k=>k.n===m.n))return toast(`${nameOf(x)} already knows ${m.n}.`);if(x.mv.length<4){learn(x,m);bagPanel('chips')}else teachPanel(m,x)}}))),el('button',{style:'margin-top:14px',onclick:()=>bagPanel('chips')},'Back')]
    :[el('p',`${nameOf(c)} knows four moves. Which one comes out as a chip?`),el('div.list',{style:'margin-top:12px'},c.mv.map(o=>moveCard(o,{on:()=>{c.mv.splice(c.mv.indexOf(o),1);S.chips.push(chipOf(o));learn(c,m);bagPanel('chips')}}))),el('button',{style:'margin-top:14px',onclick:()=>teachPanel(m)},'Back')]);
}
function learn(c,m){S.chips=S.chips.filter(x=>x!==m);const k=cloneMove(m);c.mv.push(k);toast(`${nameOf(c)} learned ${m.n}.`);snd('up');save()}
const chipOf=m=>({...cloneMove(m),id:uid()});

/* ---------- field guide ---------- */
/* a wall of portraits: each is drawn when it scrolls into sight, a couple per frame, so the page opens at once */
const LZ={q:[],on:0,seen:new Map(),io:typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){LZ.io.unobserve(e.target);const f=LZ.seen.get(e.target);LZ.seen.delete(e.target);if(f)LZ.q.push([e.target,f])}if(!LZ.on&&LZ.q.length){LZ.on=1;requestAnimationFrame(LZ.step)}},{rootMargin:'160px'}),step(){const t=performance.now();while(LZ.q.length&&performance.now()-t<9){const[v,f]=LZ.q.shift();if(v.isConnected)f(v)}LZ.on=LZ.q.length?1:0;if(LZ.on)requestAnimationFrame(LZ.step)}};
function lazyPic(c,size,sil){if(!LZ.io)return pic(c,size,sil);const v=document.createElement('canvas');v.width=v.height=SNAP;v.setAttribute('role','img');v.setAttribute('aria-label',sil?'Unknown monster':c.nm?c.nm.join(''):'Monster');LZ.seen.set(v,v=>v.getContext('2d').drawImage(monSnap(c,sil),0,0));LZ.io.observe(v);return v}
function guidePanel(tab='mon',pick){LZ.seen.clear();LZ.q.length=0;
  const own=Object.keys(S.own).length;
  const tabs=el('div.tabs',[['mon','Monsters'],['type','Types'],['react','Move reactions'],['myth','Mythic traits'],['fight','Fighting']].map(([k,n])=>el('button'+(tab===k?'.on':''),{onclick:()=>guidePanel(k)},n)));
  const body={
    mon:()=>[pick!=null?speciesCard(SP[pick]):el('p.tiny',`${own} of ${SP.length} tamed on ${W.name} island. ${S.made.bred} bred, ${S.made.fused} fused.`),
      el('div.grid',{style:'margin-top:12px'},SP.map(s=>{const seen=S.seen[s.id],o=S.own[s.id];return el('button.pick'+(o?'':'.dim'),{onclick:()=>seen?guidePanel('mon',s.id):toast('You have not met this one yet.')},lazyPic(s,220,seen?null:'#4a5296'),el('span.corner',String(s.id+1)),el('b',seen?s.nm.join(''):'Unknown'),seen?s.types.map(ty):RARITY[s.rar])}))],
    type:()=>[el('p','Strong hits do 1.6 times the damage. The same pairing the other way round does about 0.6, and so does a type against itself (Dark is the exception: it hurts Dark).'),el('p',{style:'margin:8px 0 12px'},'A fused move with two types uses whichever one works better.'),el('div.list',(typeof TYPE_ALL==='undefined'?TYPE_NAMES:TYPE_ALL).map(t=>el('div.item',ty(t),el('div','is strong against ',TYPES[t].beats.flatMap((b,i)=>[i?' ':'',ty(b)])))))],
    react:()=>[el('p.tiny','Every pair of types reacts in its own way at the Move Factory.'),el('div.list',{style:'margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))'},Object.entries(REACT).map(([k,[n,f,v]])=>{const[a,b]=k.split('+'),ok=S.react[k];return el('div.item',{style:ok?'':'opacity:.6'},el('div',el('b',ok?n:'Untested'),ty(a),' ',ty(b),ok?el('small',FX[f].t(v)):null))}))],
    myth:()=>[el('p.tiny','A mythic trait appears when two particular traits meet in one body. Fusion always completes a recipe. Breeding does it half the time, if the child inherits both.'),el('div.list',{style:'margin-top:12px'},MYTHIC_TRAITS.map(t=>{const ok=S.myth[t],T=TRAITS[t];return el('div.item',{style:ok?'':'opacity:.75'},el('div',el('b',ok?T.n:'Undiscovered'),el('small',ok?T.t:'Half of the recipe: '+TRAITS[T.from[0]].n),ok?[traitTag(T.from[0]),' + ',traitTag(T.from[1])]:null))}))]
  }[tab]();
  openPanel('Field guide','#6a4fc2',()=>[tabs,...body.flat()]);
}
function speciesCard(s){return el('div.item',{style:'align-items:center;flex-wrap:wrap'},(()=>{const p=pic(s,300);p.style.width='168px';p.style.height='168px';return p})(),el('div',{style:'min-width:200px'},el('b',{style:'font-size:22px'},s.nm.join('')),el('div.row',{style:'gap:6px;margin:4px 0'},s.types.map(ty),el('span.tag',RARITY[s.rar])),el('small',s.rar===3?'Lives in a nest, and there is only one.':s.queen?`A queen of the ${BIOMES[s.home].n}. Wild monsters gather around her and do as she says.`:`Lives in the ${BIOMES[s.home].n}${s.rar===0?' and strays elsewhere':''}.`),el('small','Common traits: '+s.traits.map(t=>TRAITS[t].n).join(', ')+'.'),el('button',{style:'margin-top:8px',onclick:()=>cry(spawn(s,5,makeRng('cry'+s.id)))},'Hear its cry')))}

const BM_SAY={classic:'Turns, and squares to hit on the beat. When it is their turn: Z jumps, X dodges, C counters.',death:'Turns, and strings of Z (light, 1 AP), X (medium, 2 AP) and C (heavy, 3 AP), up to nine. The right string sets off a deathblow. Press the next key as a blow lands to link them for more damage. AP you do not spend is saved, and buys several in a row.',brawl:'Real time, in a round arena. Arrows or WASD run, Space jumps, Z is light, X is heavy, V guards. Tap V just as a blow lands to catch it. Hold V and tap away to roll, or toward them to throw. C with a direction spends the super bar on a special. Break rocks and crates for weapons and food.'};
/* ---------- settings (the map is in journey.js) ---------- */
function settingsPanel(){
  let sure=false;const code=el('input.name',{id:'savecode',style:'font-size:16px',placeholder:'Paste a save code',ariaLabel:'Save code'});
  openPanel('Options','#4a4a68',()=>[
    el('div.row',el('button',{onclick:()=>{S.mute=!S.mute;settingsPanel()}},S.mute?'Sound is off':'Sound is on'),el('button',{onclick:()=>{S.fast=!S.fast;settingsPanel()}},S.fast?'Battles: fast':'Battles: normal speed'),el('button',{onclick:()=>ctBBPanel()},'Your billboards'),el('button',{onclick:()=>{S.text=S.text==='instant'?'':'instant';settingsPanel()}},S.text==='instant'?'Text: instant':'Text: typed out')),
    el('h3','Music volume'),el('div.row',[['off','Off'],['low','Low'],['normal','Normal']].map(([k,n])=>el('button'+((S.music||'normal')===k?'.sun':''),{onclick:()=>{S.music=k;settingsPanel()}},n))),
    el('h3','Battle system'),el('div.row',[['classic','Classic'],['death','Deathblow'],['brawl','Brawl']].map(([k,n])=>el('button'+((S.bmode||'classic')===k?'.sun':''),{onclick:()=>{S.bmode=k;save();settingsPanel()}},n))),el('p.tiny',{style:'margin-top:6px'},BM_SAY[S.bmode||'classic']||BM_SAY.classic),
    el('h3','Combo timing'),el('div.row',[['normal','Normal'],['relaxed','Relaxed'],['auto','Automatic']].map(([k,n])=>el('button'+((S.timing||'normal')===k?'.sun':''),{onclick:()=>{S.timing=k;settingsPanel()}},n))),el('p.tiny',{style:'margin-top:6px'},'Relaxed widens the window, slows the squares, and calms the red bar, and lets you hold the button to push a ring. Automatic plays both for you.'),
    el('h3','Team fights'),tfOptions(),
    ...captureOptions(settingsPanel),
    el('h3','Picture'),el('div.row',el('button'+(S.zbuf?'':'.sun'),{onclick:()=>{S.zbuf=false;U.uSort.value=1;save();settingsPanel()}},'Z-buffer off'),el('button'+(S.zbuf?'.sun':''),{onclick:()=>{S.zbuf=true;U.uSort.value=0;save();settingsPanel()}},'Z-buffer on'),el('button'+(S.camFollow?'.sun':''),{onclick:()=>{S.camFollow=!S.camFollow;save();settingsPanel()}},S.camFollow?'Camera turns by itself':'Camera turns when you say'),el('button'+(U.uToon.value?'.sun':''),{onclick:()=>{toonSet(!U.uToon.value);settingsPanel()}},U.uToon.value?'Anime light on':'Anime light off'),el('button'+(picSet.on?'.sun':''),{onclick:()=>{picSet(!picSet.on);settingsPanel()}},picSet.on?'Sharp picture':'Chunky picture')),
    el('h3','Controls'),el('p','WASD or the arrow keys walk, or click the ground. Hold Shift to run. Drag with the right mouse button, or press Q and E for a quarter turn, to swing the camera. The wheel zooms, V puts the camera behind you. Space or F talks. P opens snapshot mode, M the map, T the team, B the bag, G the guide, N hides the little map. Escape pauses, and Q and E turn the pages of a menu. C sneaks, and C again stands up. R rides your lead monster once you own a saddle. H hugs the monster beside you. In battle, Space hits on the beat. When they attack, read the wind-up: Z jumps, X dodges, C counters, on the white flash. Hold Space to hurry a big move along. To seal a monster, press Space in bursts and let the red bar cool. In a chase, Space jumps the hurdles.'),
    el('h3','Saving'),el('p',{id:'saveinfo'},saveInfo()),
    el('div.row',{style:'margin-top:10px'},el('button',{onclick:async()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(snapshot()))));try{await navigator.clipboard.writeText(c);toast('Save code copied.')}catch(e){code.value=c;code.select();toast('Copy the code from the box.')}}},'Copy save code'),code,el('button',{onclick:()=>{try{if(code.value.length>GD_MAX)throw 0;const d=cleanSave(upgrade(gdCopy(JSON.parse(decodeURIComponent(escape(atob(code.value.trim())))))));$('sheet').hidden=true;loadGame(d)}catch(e){toast('That code does not work.')}}},'Load code')),
    el('h3','Start over'),el('button',{onclick:e=>{if(!sure){sure=true;e.target.textContent='Leave this island? Your current save stays until you start a new one.';return}save(true);$('sheet').hidden=true;toTitle()}},'Back to the title screen')]);
}
