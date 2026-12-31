/* A quest can end in a fight with an animal instead of a person (Gertrude, c60.hen). The ring wanted somebody to stand at its edge and tried
   to build a person out of a hen, which stopped the game for good. Now the animal is the one that fights. Prefix bf.
   And whatever goes wrong while a quest's fight is being set up, the quest goes on. */
{const o=sgFight;sgFight=async f=>{
  const w=f.who?bdWho(f.who):null,l=w&&w[1];
  try{
    if(!l||!l.g)return await o(f);
    const lv=clamp(Math.max(4,...S.party.map(c=>c.lv))+(f.d??-1),3,50),sp=l.sp>=0&&SP[l.sp]?l.sp:SP.findIndex(s=>(f.types||[]).includes((s.t||s.types||[])[0]));
    for(;;){healAll();mode='talk';const c=spawn(SP[Math.max(0,sp)],lv,makeRng('beast'+f.who));c.g=JSON.parse(JSON.stringify(l.g));c.nick=w[0];c.hp=maxHp(c);
      const r=await startBattle(S.party,[c],{trainer:1,beast:1,smart:1,boss:f.must?1:0,noScar:1,foeName:w[0],biome:f.bio||(room?'gloom':W.biome(S.x,S.y))});healAll();mode='talk';$('hud').hidden=!!RS;music('auto');
      if(r.over==='win')return true;if(!f.must)return false;
      const k=await say('',[sgTx(f.lost||'You are sitting down. You do not remember deciding to sit down.')[0]],null,['Get up and try again','Come back later']);if(k!==0)return null}
  }catch(e){console.warn('quest fight',e);B=null;arena.on=false;$('battle').hidden=true;$('hud').hidden=!!RS;mode='talk';healAll();music('auto');return false}}}
