/* Each hiding place has its own rolls. Reopening it never draws on the world seed stream. */
function csFindPool(address,purpose){
  const {city,id,d,place,kind}=address;
  const rng=makeRng(JSON.stringify([W.seed,city,id,purpose]));
  const room=[kind,place,d?.kind||d].join(' ').toLowerCase();
  if(/boiler|works|mill|garage|factory|workshop/.test(room))
    return {rng,types:['Metal','Fire'],arms:['nailgun','exassault'],items:['tonic','revive','catalyst']};
  if(/dock|wharf|canal|river|fish|bath|laundry/.test(room))
    return {rng,types:['Water'],arms:['flaregun','bubbler','exrifle'],items:['ring','gring','tonic']};
  if(/park|garden|farm|greenhouse|kitchen/.test(room))
    return {rng,types:['Grass','Earth'],arms:['bubbler','exrifle'],items:['tonic','ring','mutagen']};
  if(/archive|shrine|oldtown|library/.test(room))
    return {rng,types:['Magic'],arms:['rapier','jian'],items:['gring','revive','catalyst']};
  if(/neon|arcade|club|server|studio|office/.test(room))
    return {rng,types:['Cyber','Metal'],arms:['chatterbox','exdeagle'],items:['tonic','gring','mutagen']};
  return {rng,types:['Earth','Wind'],arms:['sixpence','larks','exdeagle','exrifle','exassault'],items:['ring','tonic','revive','gring']};
}

function csLoot(address){
  const {rng,arms,items}=csFindPool(address,'loot');
  // One weapon in twelve. Respect the limits enforced when loading a save.
  if(rng.chance(1/12)){
    const key=rng.pick(arms);
    return {label:SWORDS[key].n,grant(){
      if(S.swords.length>=500)return false;
      S.swords.push(key);
      return true;
    }};
  }
  const key=rng.pick(items);
  return {label:ITEMS[key].n,grant(){
    const count=S.bag[key]||0;
    if(count>=99999)return false;
    S.bag[key]=count+1;
    return true;
  }};
}

function csCreature(address){
  const {rng,types}=csFindPool(address,'encounter');
  const top=Math.max(1,...S.party.map(c=>c.lv));
  const lv=clamp(top+rng.int(-2,0),1,60);
  const ordinary=SP.filter(s=>s.home!=='under'&&!s.queen&&!s.titan&&s.rar<=1&&s.learn.some(([at])=>at<=lv));
  const local=ordinary.filter(s=>s.types.some(t=>types.includes(t)));
  return spawn(rng.pick(local.length?local:ordinary),lv,rng);
}
