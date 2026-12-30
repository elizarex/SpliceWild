/* Residents lead with their town's case, then pass on requests from the others.
   Case numbers and reward IDs are stable save keys. */
const ixCases=[
 ['ixchime','The ninth nursery bed','Every night I count eight babies. At dawn I wash nine sets of sheets.',
  'Whose bed is empty?','The green one. Look under it. Little teeth have carved a family tree.',
  'Who washes the sheets?','My dad. He leaves a warm towel there in case the runaway comes home.',
  'Ring for the lost one','Bring the family together','A sleepy nose pokes out of the laundry. Dad tucks it in.','All nine are asleep in one heap. I give up counting.'],
 ['ixshoal','Kite without a string','The harbour rescue kite flew inland. A deckhand swears it was towing a boat.',
  'Read the wind','East all morning. Whatever pulled that kite was swimming against it.',
  'Check the rope','Two neat bites. One big, one little. Somebody taught a pup to cut a knot.',
  'Follow the wake','Launch two rescue kites','Our deckhand was the one in the boat. He shakes your paw twice.','The pup leads the big swimmer home. We leave them the rope.'],
 ['ixseam','A voice in the cut','The quarry answers back in my sister’s voice. She left this island years ago.',
  'Sing into the shaft','It sings the harmony. Only the crew knew that part.',
  'Read the shift log','Her last entry says two nestlings were still down there when the lift failed.',
  'Sing the work song','Run the lift together','The singer drops a smooth stone into your hand. It knows the whole song.','Two grown singers step into daylight and ask for the night shift.'],
 ['ixpass','No fare home','My tram punches a ticket at every stop. We closed the line last winter.',
  'Inspect the tickets','Each hole is a different paw print. I kept charging the same family.',
  'Ask the conductor','She never stopped driving. She thought someone would be waiting at the terminus.',
  'Ride to the terminus','Take both platforms','A passenger in a faded cap waves us down. It was saving her a seat.','The two queues meet halfway and walk the conductor home.'],
 ['ixbud','Orchard on the run','A pear tree ran off wearing my boots. I am standing in two flowerpots.',
  'Look for footprints','The left boot squeaks. Listen carefully and you can hear a whole procession.',
  'Taste a fallen pear','Salt. The roots must have hit sea water under the fence.',
  'Follow the squeak','Guide the trees uphill','We find fresh soil. I get one boot back. Fair enough.','The trees queue at the spring and plant themselves in pairs.'],
 ['ixrain','A borrowed storm','Someone signed a thundercloud out of the weather office under my name.',
  'Check the signature','Three scratches and a leaf. That is how my old partner signed its release.',
  'Read the forecast','Dry for six weeks. There is one farm left on the far side of the ridge.',
  'Challenge the courier','Escort the cloud','My partner stamps the form again. This time I sign beside it.','Rain hits the ridge. We keep the first drops in the office kettle.'],
 ['ixamp','Feedback at Encore','We unplugged everything. The hall still plays the last four bars of the encore.',
  'Check backstage','There is a little nest of ticket stubs under the bass cabinet.',
  'Ask the drummer','She always leaves a gap for the audience. Listen. Someone fills it.',
  'Answer with a solo','Play a duet','A tiny fan takes a bow. We finally have a name for the programme.','The last chord rings out. Two new voices take the next verse.'],
 ['ixseal','The unposted letter','The midnight post brought me my own letter. I have never written one.',
  'Study the ink','Berry juice. My first partner used to stain its paws purple in autumn.',
  'Look at the address','It says Home in two different prints. The old house is a post office now.',
  'Trace the ink','Carry the reply together','The writer stamps a purple paw on my sleeve. I leave it there.','We prop the letterbox open. Two tails stick out until morning.'],
 ['ixdeep','Bell beneath the steps','There is a bell below the flooded stairs. It only rings when I hold my breath.',
  'Count the strokes','Three short and one long. That was the divers’ signal to pull them up.',
  'Follow the bubbles','They split at the landing. Two pockets of air, each getting smaller.',
  'Pull on the chain','Clear both landings','An old diving suit breaks the surface. A very small pilot climbs out.','Two swimmers drag the bell ashore and ring it until the sun comes up.'],
 ['ixlaurel','The last lap','The cup has been handed out. Someone is still running laps in the dark.',
  'Read the scoreboard','Last by a mile. It was the only runner who stopped to carry a rival.',
  'Check the stands','Two families are waiting. Neither wants to cheer first.',
  'Pace the runner','Finish in pairs','We cross together. The timekeeper quietly turns the clock off.','The crowd breaks ranks. Everyone runs the final stretch.']
];
function ixCaseIndex(n){
  const start=Math.max(0,W.towns.findIndex(t=>t.id===n.id[1]));
  for(let j=0;j<ixCases.length;j++){
    const i=(start+j)%ixCases.length;
    if(!ixJournal().cases?.[i])return i;
  }
  return -1;
}
async function ixInquiry(n,i){
  if(ixBusy||!isFree()||film||B||!ixCases[i]||ixJournal().cases?.[i])return;
  const q=ixCases[i],fit=S.party.filter(c=>c.hp>0),lead=fit[0];
  if(!lead)return toast('Rest your team first.');
  const ask=(line,opts)=>say(n.n,[line],LOOKS[n.look],opts);
  ixBusy=true;mode='talk';keys.clear();P.path=[];after=null;hold=null;$('hud').hidden=true;
  try{
    const clue=await ask(q[2],[q[3],q[5],'Later']);
    if(clue>1)return;
    const plan=await ask(q[4+2*clue],[q[7]+' · Single',q[8]+' · Double','Later']);
    if(plan>1)return;
    if(plan&&fit.length<2){await ask('Bring two rested partners. I can wait.');return}
    const rng=makeRng(S.seed+'/inquiry/'+i+'/'+clue);
    const pool=SP.filter(s=>s&&s.rar<3&&!s.queen&&!s.titan);
    const foes=Array.from({length:1+plan},(_,j)=>spawn(rng.pick(pool),clamp(lead.lv-j,2,50),rng));
    const result=await startBattle(S.party,foes,{trainer:1,classic:1,ixPair:!!plan,ixField:!plan,
      foeName:n.n,look:LOOKS[n.look],biome:W.biome(S.x,S.y),smart:i>=5});
    if(!await settle(result))return;
    mode='talk';$('hud').hidden=true;
    const log=ixJournal();log.cases??={};
    if(log.cases[i])return;
    log.cases[i]={witness:n.id,clue,plan};
    S.swords.push(q[0]);addLove(lead,9);save(true);
    await ask(q[9+plan]+' Take the '+SWORDS[q[0]].n+'. It belongs with you.');
  }finally{
    ixBusy=false;mode='world';talkNpc=null;keys.clear();$('hud').hidden=false;hud();music('auto');
  }
}
