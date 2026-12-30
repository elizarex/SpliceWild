/* Whose hand it was. If you have met Cassius Vane, he comes to the last room as well, and this time the threads can be followed all the way back. */
const SG_SEEN={q:['"You were so BRAVE in Hush," he says. "I held your hand the whole way. You did not notice. That is all right."'],r:['"And you were so clever, with the lamps. I put the clues where you would like them."'],s:['"You kept the fires in. I was so proud. I was frightened that you would be cold."'],t:['"At the gate, I did not sleep all night. I was making sure that you nearly lost."'],u:['"And they all stood up for you. I made them. But I would have stood up anyway."']};
async function theStrings(vale){
  if(!S.vane||S.got.strings)return;
  if(S.party.length<2){await vale(['Bring another monster with you. Someone has to stand beside you when your first one crosses the floor.']);return false}
  const lead=S.party[0],nm=nameOf(lead),V=LOOKS.vane,seen=Object.keys(SG_SEEN).filter(k=>(S.vseen||{})[k]);musicStop();mode='talk';snd('joint');
  await vale(['Who is THAT? Who let him in? There are nine hundred and eighty-four stairs, how did he...','He is not walking. Look at his feet. They are not touching.']);
  const threads=(x,z)=>(A,F)=>{const g=new Geo();g.at(0,0,0);for(const[a,y]of[[-.3,.75],[.3,.75],[0,1.3],[-.14,.4],[.14,.4]])for(let i=0;i<6;i++){const u=i/6,v=(i+1)/6,p=u=>[-1.3+a+(x+1.3-a)*u,y+(.5-y)*u+Math.sin(u*PI)*.5,z*u];g.limb(p(u),p(v),.012,.012,'white',[1,.18,.22],{n:3,s:-1})}const m=new THREE.Mesh(g.build(),plainMat);F.scene.add(m);F.junk.push(m)};
  await stFilm('ember',[[.12,.04,.05],[.26,.18,.24],[.95,.42,.34],5,22],[
    {c:'low',at:[['van',0,0,0]],snd:'drone',say:'"Do not finish it," says Cassius Vane.'},
    {c:'face',at:[['van',0,0,.08]],say:'"If you finish it, it will all be all right. And then nobody will need anybody to stand at the foot of the bed."'},
    {c:'facer',at:[['van',0,0,-.08]],do:A=>A.van.m.userData.rig.wear('shut'),mute:1,say:'His mouth is shut. It has been shut the whole time.'},
    {c:'lead',d:7,at:[['lead',0,0,.1]],do:A=>{A.lead.m.userData.rig.talk=1;A.lead.m.userData.rig.wear('hurt')},snd:'heart',say:`It is ${nm} that is talking.`},
    {c:'wide',at:[['van',-1.3,0,.7],['lead',1.2,.2,-.9]],do:threads(1.2,.2),snd:'stab',lt:[[.03,.01,.02],[.16,.1,.16],[1.2,.36,.34],5,20],say:'And there they are. Red threads, out of his wrists and his knees, straight across the floor, and into a pair of small paws.'},
    ...seen.map((k,i)=>({c:i%2?'facer':'face',at:[['van',0,0,i%2?-.1:.1]],say:SG_SEEN[k][0].replaceAll('he says','says the voice that is not his')})),
    {c:'lead',at:[['lead',0,0,-.2]],do:A=>{A.lead.m.userData.rig.wear('hurt')},say:'"I wanted there to be somebody bad. So that you would look round, and I would be there."'},
    {c:'high',at:[['me',-1,0,PI/2],['lead',1,0,-PI/2]],say:'"You were getting so good at it. You did not look round so often."'}]);
  await vale(['It has caught it. Do you see? The one down there wanted something, and did not stop, and yours was lying next to it, every night, all the way up.','It is not lying to you. It believes every word. That is how you know that it has got the cold.']);
  await say(nm,['If there is nothing to save you from,','what am I FOR?'],null);await say('',[`${nm} walks across to the other side of the floor. It turns round. It is shaking so hard that you can hear its teeth.`,'It has decided that it had better be the bad thing itself.'],null);
  for(;;){
    healAll();mode='talk';const c=JSON.parse(JSON.stringify(lead));c.id='sg'+Date.now();c.nick=nm;c.lv=Math.min(50,lead.lv+3);delete c.scars;c.hp=maxHp(c);const r=await startBattle(S.party.slice(1),[c],{trainer:1,boss:1,story:1,smart:1,noScar:1,foeName:nm,look:V,biome:'ember'});healAll();mode='talk';if(r.over==='win')break;
    await say('',[`It stops at once. It comes running over to see if you are hurt. Then it remembers, and it backs away, and it waits for you to get up.`],null);
    if(await say('', ['Get up again?'],null,['Get up','Come back later'])===1)return false;
  }
  await say('',[`${nm} sits down. It pushes the ends of the threads across the floor to you. It does not look at you. It is waiting to be put outside.`],null);
  const O=['"I can look after myself now."','"You did a terrible thing."','"You were never for anything. You were only ever here."'],off=new Set();music('lullaby');
  for(;;){const ix=[0,1,2].filter(i=>!off.has(i)),k=ix[await say('',['What do you say to it?'],null,ix.map(i=>O[i]))];if(k===2)break;off.add(k);snd('fade');await say('',[k===0?`It nods. It had thought so. It gets up to go, and it does not seem to know which way out is. You try again.`:`It nods. It knows. It has known since the first one. It pulls the threads a little closer, because there is nothing else to hold. You try again.`],null)}
  await say('',[`${nm} thinks about that for a long time.`,'Then it opens its paws.'],null);snd('snap');shakeRoom(500);addLove(lead,120);
  await stFilm('ember',[[.3,.16,.12],[.4,.32,.34],[1,.66,.5],6,26],[
    {c:'low',at:[['van',0,0,.1]],snd:'snap',say:'They go one at a time. Wrist. Wrist. Knee. Knee. The last one was round his heart.'},
    {c:'face',at:[['van',0,0,.05]],do:A=>A.van.m.userData.rig.wear('normal'),say:'"Oh," says Cassius Vane, in a perfectly ordinary voice. "Hello. I was walking to the shop."'},
    {c:'wide',at:[['van',-1,0,.6],['me',1,.2,-1],['lead',.3,-.9,-.5]],say:S.got.postcard?'"What month is it? Has anybody been feeding my dog?" You tell him that you posted the card. He has to sit down on the floor for a while.':'"What month is it? Has anybody been feeding my dog?"'},
    {c:'lead',at:[['lead',0,0,-.3]],say:`${nm} goes over to him, very low to the ground. It puts its head on his shoe.`},
    {c:'facer',at:[['van',0,0,-.2]],do:A=>A.van.m.userData.rig.wear('happy'),say:'"It is all right," he says. "It is all right. I know. It was in my head as well, you know. It only ever thought about one thing."'}]);
  S.got.strings=1;S.vane=3;save(true);await vale(['One. That is one of them.','Now the big one. It has been listening to all of that. It has stopped moving. I think that it would like somebody to say it to IT.']);
}
/* the goodbye, if it has something to be sorry for */
LORE.farewell2=[
  ['',['You get it as far as the grass, at the bottom of the steps. You can see the grass through it.']],
  ['tansy',['It is the dreaming. It has stopped. All of it, everywhere. I did not know that it would.','I would have told you. I think that I would have told you.']],
  ['',['{pal} goes first. It looks round, to see if you are looking. You are. Then there is a warm place on the ground.','A long way off, down on the road, a man is walking home. He is walking very badly. He is doing it all by himself.','{lead} watches him until he is over the hill. Then it goes through your bag, quite carefully, and it finds Mom\'s sandwich. Two halves, the same size.','It puts the bigger half in your lap. There is no bigger half. It has checked.']],
  ['lead',['"I am sorry about the man."','"I am sorry about the bell. And the boat. I am sorry about all of the times that you were frightened, and it was me."']],
  ['',['You say that you were not frightened. It was there.','It thinks about that. You can see the steps through it now. You put your hand on its head, on the place that it likes.']],
  ['lead',['"I thought that you had to need me."','"You only moved your feet."']],
  ['',['Your hand goes down slowly, until it is resting on the ground.','The ground is warm. You leave your hand there until it is not.']]];
/* and afterwards, a man with a dog */
{const old=mtCameo;mtCameo=(R,b,who)=>{old(R,b,who);if(S.got.strings&&S.end==='hold'&&b.k==='dist'&&b.city==='c'&&b.d===4&&!R.solid[R.I(20,6)]){who(20,6,'Cassius',[''],{look:'vane',act:async()=>{const L=S.party[0];await stSay('Cassius',[r1(['This is Biscuit. He is older than I left him. He knew me straight away. He bit me.','I went to the shop. It took me a year and a half. I got the milk.','I have been asked to do Redline again. As a rider. I said that I would think about it. I have thought about it. My mother says no.']),L?`${nameOf(L)} brings me things. A stick. A shoe. I have told it that we are square. It keeps bringing them.`:'It is very quiet, in my own head. I leave the radio on.'],'vane');if(L)addLove(L,2)}});const d=spawn(SP[0],5,makeRng('biscuit'));d.nick='Biscuit';R.mons.push({c:d,x:21,y:6,fx:21,fy:6,sx:21,sy:6,t:1,w:1,yaw:0,pen:1})}}}
/* where to go next */
const ST_GOAL=[['q','Take the Night Mail to Hush','A new line runs from the central station of the first big city. The first stop is very quiet. Keep it that way.',{gring:1}],['r','Solve the Lanternwick murder','The next stop on the Night Mail. Everybody saw it. None of the ones who saw it can talk.',{catalyst:1}],['s','Meet the ferry at Saltgrave','It is always due at dusk. Bring gloves.',{gring:2}],['t','Hold the gate at Palisade','Put your monsters on the posts, and hold on until dawn.',{mutagen:1}],['u','Play the last show at Encore','The end of the line. Can you play anything? You can now.',{catalyst:2}]];
{const i=GOALS.findIndex(g=>g[0]==='comfort');GOALS.splice(i,0,...ST_GOAL.map(([k,n,t,rw])=>['st_'+k,n,()=>stReady(k)?t:`${t} The line is still being built: it opens when you hold ${STO[k].need} ribbon${STO[k].need>1?'s':''}.`,rw,()=>stDone(k)]));
  const guitar=GOALS.findIndex(g=>g[0]==='axe');
  if(guitar>=0){const [goal]=GOALS.splice(guitar,1);GOALS.splice(GOALS.findIndex(g=>g[0]==='st_u')+1,0,goal)}
}
