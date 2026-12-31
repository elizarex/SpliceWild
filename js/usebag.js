/* Things in the bag can be used from the bag. Prefix ub. Each kind says who it is for; what only works somewhere else says where. */
const UB={
  tonic:{who:()=>S.party,ok:c=>c.hp>0&&c.hp<maxHp(c),no:c=>c.hp<=0?'Needs Smelling Salts':'Not hurt',none:'Nobody on the team is hurt.',f:c=>{S.bag.tonic--;c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*.6));snd('heal');return`${nameOf(c)} feels better.`}},
  revive:{who:()=>S.party,ok:c=>c.hp<=0,no:()=>'Awake',none:'Everybody on the team is awake.',f:c=>{S.bag.revive--;c.hp=Math.round(maxHp(c)/2);snd('heal');return`${nameOf(c)} is up again, and has opinions about the smell.`}},
  mutagen:{who:()=>everyone().filter(c=>c.scars),ok:()=>true,no:()=>'',none:'Nobody has a scar to cut out. For more mutations, use it when you breed or fuse.',f:c=>{S.bag.mutagen--;c.scars--;c.hp=Math.min(c.hp,maxHp(c));snd('fuse');return`One scar less for ${nameOf(c)}.`}}};
for(const k of['berry','bun','cake'])UB[k]={who:()=>S.party,ok:c=>belly(c)<3,no:()=>'Full',none:'Everybody is full. Walk a little first.',f:c=>{const r=giveFood(c,k);return!r||r===-1?`${nameOf(c)} is full.`:r.fav?`${nameOf(c)} loves it. That is its favourite.`:`${nameOf(c)} eats it in one go.`}};
const UB_AT={ring:'In a fight with a wild monster',gring:'In a fight with a wild monster',catalyst:'At the Move Factory'};
/* the end of a row: a button, or a word about where */
function ubEnd(k){const n=S.bag[k]||0;if(UB[k])return el('button.sun.ub-use',{type:'button',disabled:!n,'data-use':k,onclick:()=>ubWho(k)},'Use');return UB_AT[k]?el('small.ub-at',UB_AT[k]):null}
function ubWho(k){const U=UB[k],L=U.who(),n=S.bag[k]||0;if(!n)return bagPanel();if(!L.some(U.ok))return toast(U.none);
  openPanel(`${ITEMS[k].n}: who gets it?`,'var(--teal)',()=>[el('button',{style:'margin-bottom:12px',onclick:()=>bagPanel()},'Back'),el('p.tiny',`${ITEMS[k].t} You have ${n}.`),
    el('div.grid',L.map(c=>{const ok=U.ok(c),b=monPick(c,{off:!ok,on:()=>{toast(U.f(c));save();hud();(S.bag[k]||0)>0&&U.who().some(U.ok)?ubWho(k):bagPanel()}});if(ok)b.classList.remove('dim');b.append(el('small',{style:'display:block'},ok?`${c.hp}/${maxHp(c)} health`+(c.scars?`, ${c.scars} ${c.scars>1?'scars':'scar'}`:''):U.no(c)));return b}))])}
