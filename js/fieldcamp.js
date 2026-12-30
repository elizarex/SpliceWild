/* Personal memories belong to a monster, not the place it occupies in the team. */
function ixJournal(){
  if(!S.ix)S.ix={done:{},talk:{}};
  return S.ix;
}
{const read=cleanSave;cleanSave=raw=>{
  const d=read(raw);if(!d.ix)return d;
  const q=d.ix;d.ix={done:{},talk:{}};
  for(const [id,v] of Object.entries(q.done||{}))if(/^e([0-9]|[1-9][0-9])$/.test(id)&&(v===1||v===2))d.ix.done[id]=v;
  d.ix.cases={};
  for(const [i,v] of Object.entries(q.cases||{}))if(/^\d$/.test(i)&&v&&/^t[a-z]\d+$/.test(v.witness)&&
    [0,1].includes(v.clue)&&[0,1].includes(v.plan))d.ix.cases[i]={witness:v.witness,clue:v.clue,plan:v.plan};
  for(const c of [...d.party,...d.box]){
    const k='m'+c.id,t=q.talk?.[k];
    if(t)d.ix.talk[k]={answers:gdText(t.answers,6).replace(/[^012]/g,'0'),last:gdInt(t.last,0,5,0)};
  }
  return d;
}}
const ixTopics=[
 ['Our first day','When you saw me, what did you tell yourself?','I hoped you would stay.','I thought you would bite.','I stayed before you asked.','I did consider it. Just the cuff.','Do you remember the way back?','Show me tomorrow.','Let’s find a new path.','I kept the smell of home.','I will take the first bend.'],
 ['The next fight','When the crowd shouts I lose your voice.','Watch my hands.','I will come closer.','Two fingers for run. One for duck.','Close enough to hear you breathe?','What if my legs go stiff?','We tag out.','I will count with you.','Save my place. I want another go.','Three is a good number to be brave on.'],
 ['A bad dream','I dreamed my name fell through a crack. Nobody noticed.','I would notice.','I would climb down.','Even if I came back a different colour?','Take a rope. And a very long sandwich.','Say it once for me?','Whisper their name.','Sing it at the stars.','There. It fits again.','The echo got it right too.'],
 ['Supper','I saved you the best bit. It is under my foot.','Thank you.','That explains the limp.','Nobody ever thanks the cook.','It was a very large bit.','Who gets the first plate tomorrow?','The smallest of us.','You choose.','I will cut it up small.','I choose you. Bring a clean shoe.'],
 ['The island','Do you think the island grows when we are asleep?','It makes room for us.','I think it gets lonely.','Then I shall stretch out.','We could leave it a light.','Where shall we put a door?','At the bottom of the sea.','Right here by the fire.','Better learn to hold our breath.','Knock twice. I know your knock.'],
 ['Us','Who am I when I am not fighting?','My travelling companion.','An excellent blanket thief.','That sounds like a proper job.','I thought you had not noticed.','Can we have a day without winning anything?','Today sounds good.','You pick the day.','This is already my favourite day.','I pick your next birthday.']
];
{const small=cpDo.talk;cpDo.talk=async F=>{
  const pick=await cpSay('',['What sort of talk?'],null,['A proper chat','A quick word','Back']);
  if(pick===1)return small(F);if(pick!==0)return;
  const team=F.team.filter(a=>a.c.hp>0);
  if(!team.length)return cpTell('Everyone is sleeping. Let them.');
  const a=team.length===1?team[0]:team[await cpSay('',['Sit beside whom?'],null,[...team.map(a=>nameOf(a.c)),'Back'])];
  if(!a)return;
  const c=a.c,n=nameOf(c),k='m'+c.id,mem=ixJournal().talk,prev=mem[k],lines=prev?.answers||'000000';
  const voice={shy:'It watches the fire rather than your face.',cocky:'It stretches out as if it owns the hillside.',sleepy:'One eye opens.',bouncy:'It shuffles closer. Then closer again.',fierce:'It sets its guard down.',goofy:'It offers you a seat on your own coat.'};
  F.near(a);F.act(a,'look',900);
  const recall=prev?'Last time you said, “'+ixTopics[prev.last][7+Number(lines[prev.last]||1)]+'”':voice[a.pn]||'It leans in.';
  const side=await cpSay(n,[recall],c,['Our travels','Life at camp','Back']);
  if(side>1||side==null)return;
  const j=await cpSay(n,[side?'It tucks its feet in.':'It draws a road in the dirt.'],c,[...ixTopics.slice(side*3,side*3+3).map(t=>t[0]),'Back']);
  if(!(j>=0&&j<3))return;
  const i=j+3*side,t=ixTopics[i],q=await cpSay(n,[t[1]],c,t.slice(2,4));
  F.act(a,q?'laugh':'nod',1100);
  const r=await cpSay(n,[t[4+q],t[6]],c,t.slice(7,9));
  mem[k]={last:i,answers:lines.slice(0,i)+(r+1)+lines.slice(i+1)};
  if(lines[i]==='0')addLove(c,10);
  F.hearts(a,4);cry(c,'love');await cpSay(n,[t[9+r]],c);await cpTime(.2);
}}
{const old=cpDo.play;cpDo.play=async F=>{
  const k=await cpSay('',['Where shall we play?'],null,['Around camp','The old games','Back']);
  if(k===1)return old(F);if(k!==0)return;
  const team=F.team.filter(a=>a.c.hp>0);
  if(!team.length)return cpTell('Let them rest first.');
  const a=team.length===1?team[0]:team[await cpSay('',['Choose a playmate.'],null,[...team.map(a=>nameOf(a.c)),'Back'])];
  if(!a)return;
  const game=await cpSay(nameOf(a.c),['It stretches in a very serious manner.'],a.c,['Chase me','Fetch the sparks','Follow my trail','Back']);
  if(!(game>=0&&game<3))return;
  if(await ixOutdoor(F,a,game)){
    const paid=F.ixPlayed||(F.ixPlayed=new Set()),key=a.c.id+':'+game;
    if(!paid.has(key)){addLove(a.c,8);paid.add(key)}
    F.hearts(a);F.act(a,'joy',900);await cpTell(nameOf(a.c)+' demands a rematch. After a drink.');
  }
}}
async function ixOutdoor(F,a,game){
  const me=F.me,light=F.light,held=new Set(),p=me.g.position,q=a.g.position;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.39,.065,6,24),new THREE.MeshBasicMaterial({color:0xffde55}));
  ring.rotation.x=PI/2;F.scene.add(ring);
  const tag=el('div.ix-score'),exit=el('button',{onclick:()=>finish(false)},'Back to camp');
  F.box.append(el('div.ix-play',tag,exit));
  const box=tag.parentElement;
  let finish,points=0,phase=0,time=0;
  const press=e=>{if(e.key==='Escape')finish(false);if(e.key==='Enter'&&e.target===exit)return;
    e.stopImmediatePropagation();if(e.type==='keydown')held.add(e.key.toLowerCase());else held.delete(e.key.toLowerCase())};
  const blur=()=>held.clear();
  const target=()=>{const t=points*2.4+1;ring.position.set(3.05*Math.cos(t),.16,1.93*Math.sin(t))};
  const walk=(who,x,z,d)=>{
    const len=Math.hypot(x,z);who.walk=len>.04?1:0;
    if(!who.walk)return;
    const v=who.g.position;who.m.rotation.y=Math.atan2(x,z);
    const k=Math.min(d,len)/len;v.x=clamp(v.x+x*k,-3.6,3.6);v.z=clamp(v.z+z*k,-2.4,2.4);
    if(Math.hypot(v.x,v.z)<.68){v.x=.7*Math.sin(who.m.rotation.y+PI);v.z=.7*Math.cos(who.m.rotation.y+PI)}
  };
  try{
    F.cut({p:[0,7.8,6.4],q:[0,.25,0],f:47,d:600});me.sit=a.sit=0;
    p.set(-2,0,1);q.set(1.8,0,-1);target();
    addEventListener('keydown',press,true);addEventListener('keyup',press,true);addEventListener('blur',blur);
    return await new Promise(resolve=>{
      finish=resolve;
      F.light=(...args)=>{
        light(...args);if(document.hidden)return;
        const dt=Math.min(.07,F.dt),down=(x,y)=>Number(held.has(x)||held.has(y));time+=dt;
        walk(me,down('d','arrowright')-down('a','arrowleft'),down('s','arrowdown')-down('w','arrowup'),dt*4);
        const r=ring.position;
        if(game===0){
          walk(a,3*Math.cos(time*1.12)-q.x,2*Math.sin(time*1.12)-q.z,dt*2.55);
          r.set(q.x,.14,q.z);
        }else if(game===1){
          const dest=phase?p:r;walk(a,dest.x-q.x,dest.z-q.z,dt*2.9);
          if(q.distanceTo(r)<.5)phase=1;
          if(phase)r.set(q.x,.15,q.z);
        }else if(p.distanceTo(q)>1)walk(a,p.x-q.x,p.z-q.z,dt*3.45);
        if((game!==1||phase)&&p.distanceTo(r)<.7&&(game!==2||p.distanceTo(q)<1.55)){
          points++;phase=0;snd('chime');target();
          if(game===0)q.set(p.x<0?2.6:-2.6,0,p.z<0?1.7:-1.7);
          if(points>=5)finish(true);
        }
        tag.textContent=['Tag your friend','Meet the returning spark','Reach the ring together'][game]+'   '+points+'/5  •  WASD or arrows';
      };
    });
  }finally{
    removeEventListener('keydown',press,true);removeEventListener('keyup',press,true);removeEventListener('blur',blur);
    F.light=light;me.walk=a.walk=0;F.scene.remove(ring);ring.geometry.dispose();ring.material.dispose();box.remove();F.sit();F.wide();keys.clear();
  }
}
