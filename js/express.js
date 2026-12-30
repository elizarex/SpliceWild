// One roll per ordinary journey. Freeze arrival while either activity owns the carriage.
function exTrainTick(R){
  if(R.exBusy)return true;
  if(R!==room||R.b.gh||R.gone||R.T<=0)return false;
  if(mode!=='world'||film)return true;
  if(R.exChecked||R.T0-R.T<1.5||R.T<4)return false;
  R.exChecked=true;
  if(S.got.exRescue||typeof exIntro!=='function'||typeof exFPS!=='function'||!S.party.some(c=>c.hp>0)||Math.random()>=.18)return false;
  exJourney(R,true);
  return true;
}

async function exJourney(R,raid){
  if(room!==R||R.exBusy||R.gone||R.b.gh||(raid&&S.got.exRescue))return;
  const leader=S.party.find(c=>c.hp>0);
  if(!leader)return toast('Rest your team first.');
  R.exBusy=R.exChecked=true;
  const visible=!$('hud').hidden;
  const loam=(words,picks)=>mtSay('Conductor Loam',words,LOOKS.mt_cond,picks);
  try{
    keys.clear();P.path=[];hold=after=null;
    if(raid){
      mode='express';$('hud').hidden=true;
      await exTicket(leader,false);
      if(room!==R)return;
      const choice=await loam(['That ticket was punched yesterday. I punched it myself.','Six men just locked the next carriage. One has a gun. I can stop the train, but there are passengers in there.'],['Go with '+nameOf(leader)+' (first person)','Pull the emergency brake']);
      if(choice!==0)return await loam('The signal box saw us stop. The gang jumped off before the patrol arrived. Everyone accounted for.');
      mode='express';$('hud').hidden=true;
      await exIntro(leader);
      if(room!==R)return;
      const won=await exFPS(leader);
      if(room!==R)return;
      if(!won)return await loam('I cut the lights and got the passengers out. The gang took off down the line. We will be ready next time.');
      if(!S.got.exRescue){
        S.got.exRescue=1;
        addLove(leader,8);
        S.coins+=350;
        hud();save(true);
      }
      await exTicket(leader,true);
      await loam(['Six in cuffs. Every cage empty. You know what I found behind the last seat?','Six empty collars, each with a child’s name on it. Vane knew who was travelling.','The passengers put together 350 coins. '+nameOf(leader)+' gets the window seat.']);
    }else{
      const lv=clamp(Math.max(...S.party.map(c=>c.lv)),5,65);
      const r=await startBattle(S.party,themeTeam('express'+mtDay(),['Earth','Fire'],lv,2),
        {express:true,trainer:1,foeName:'Conductor Loam',look:LOOKS.mt_cond,biome:'meadow',noScar:1});
      if(r.over!=='win')return await settle(r);
      mode='world';hud();
      await loam('Still on your feet and not a drop spilled. I owe you a cup of tea.');
    }
  }catch(err){
    console.error('Carriage activity',err);
    toast('Carriage closed. Your journey continues.');
  }finally{
    R.exBusy=false;
    if(room===R){
      keys.clear();hold=after=null;mode='world';$('hud').hidden=!visible;hud();
    }
  }
}

{
  const conductor=mtConductor;
  mtConductor=async function(R){
    if(R.b.gh||R.exBusy)return R.exBusy?undefined:conductor(R);
    R.exBusy=true;
    let k;
    try{
      k=await mtSay('Conductor Loam','Plenty of room in the luggage car. Fancy a friendly match?',LOOKS.mt_cond,['Talk and tickets','Battle on the train','Leave']);
      if(k===0)return await conductor(R);
    }finally{R.exBusy=false}
    if(k===1)return exJourney(R,false);
  };
}
