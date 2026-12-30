/* Keep the last Escape of a skipped scene out of the walking menu. */
{
  const playFilm=rollFilm,pause=window.skPause;
  let released=0;
  rollFilm=async function(f){
    let skipped=false,active=null;
    const mark=e=>{if(e.key==='Escape'&&film===active)skipped=true};
    addEventListener('keydown',mark,true);
    try{
      if(f.T&&f.M&&f.scene===roomScene){
        if(f.skip==='in'){
          f.shots[0].say='Puddlehollow. The night before your first field assignment.';
          f.shots[1].say='Three beds in the lab. Four sets of footprints by the shed.';
          f.shots.splice(2,0,{cn:'raw',d:4.8,p:[1.6,.84,5.6],p2:[1.95,1,5.4],q:[2.28,.87,4.5],f:32,
            go:()=>{f.M.m.userData.rig.play('shiver',930);ACT.look(f.T,f.M,2200)},snd:'creak',
            say:'The smallest one has been counting too.'});
        }else if(f.skip==='out')f.shots[0].say=(S.hl?.hero?.name||'New arrival')+'. Field pass, issued by Professor Tansy.';
        if(!isStill.matches)for(const shot of f.shots){
          if(shot.black)continue;
          const each=shot.each;
          shot.each=(F,u)=>{
            each?.(F,u);
            const t=F.t,w=Math.sin(PI*u),p=f.T.g;
            // Weight shifts lead the shoulders. Return to the authored pose on the cut.
            p.rotation.z=w*(.018*Math.sin(t*2.1)+.012*Math.sin(t*4.2));
            p.rotation.x=w*(.02*Math.cos(t*1.6)+.012);
            if(f.T.walk){p.position.x=3.02+4.2*u*u*(3-2*u);p.position.y=.036*Math.abs(Math.sin(PI*u*9))}
            f.M.g.rotation.y=w*.09*Math.sin(t*2.5-.4);
          };
        }
      }
      const p=playFilm(f);active=film;
      return await p;
    }finally{
      removeEventListener('keydown',mark,true);
      if(skipped)released=performance.now();
    }
  };
  window.skPause=()=>{if(!released||performance.now()-released>350)return pause()};
}
// A field witness, the player's actual lead and the challenger share one stage.
async function ixFilm(n,c,other,story,after=false){
  const bio=W.biome(S.x,S.y),scene=new THREE.Scene(),F={scene,cast:[],read:1,skip:'exit',set(){},light(){},song:after?'town':'wild'};
  scene.add(battleFloor(bio),dome(bio));
  const witness=stand(actorOf(F,personModel(LOOKS[n.look]||TANSY,17)),1.54,-.43,-.8);
  const hero=stand(actorOf(F,personModel(HERO,5)),-1.28,-.33,.9);
  const companion=(mon,x,z,r)=>{const m=monModel(mon);return stand(actorOf(F,m,1),x,z,r,Math.min(1.18,1.1/(m.userData.top||1)))};
  const lead=companion(c,-.62,.56,1.14),rival=companion(other,.8,.62,-1.25);
  const shot=(who,text,action,x,z,d=4.3)=>({cn:'raw',p:[x+.38,1.18,z+2.5],p2:[x-.16,1.06,z+2.05],
    q:[x,.78,z],f:38,d,say:text,go:()=>who.m.userData.rig.play(action,1150)});
  const wide={cn:'raw',d:4,p:[-1,1.86,5.7],p2:[.8,1.45,5.2],q:[0,.75,.08],f:38};
  const move=(a,x,step,u)=>{
    if(isStill.matches)return;
    const advance=u*u*(3-2*u);
    a.g.position.x=x+step*(advance-.12*Math.sin(2*PI*u));
    a.g.position.y=.045*Math.abs(Math.sin(PI*u*3));a.g.rotation.z=-step*.12*Math.sin(2*PI*u);
  };
  const [title,problem,clue,ending]=story;
  const style=ixStories.indexOf(story)%10;
  if(style===1)Object.assign(wide,{p:[-3,1.12,4.9],p2:[-.4,2.6,5.6]});
  if(style===2)Object.assign(wide,{p:[2.5,2.5,5],p2:[1,.94,5]});
  F.shots=after?[
    {...wide,say:ending,go:()=>witness.m.userData.rig.play('bow',1200)},
    {...shot(lead,nameOf(c)+' checks your face before celebrating.','joy',-.73,.56),each:(_,u)=>move(lead,-.73,-.37,u)},
    shot(hero,'You tap twice on your sleeve. This time you both know what it means.','nod',-1.28,-.33)
  ]:[
    {...wide,say:title+'  /  '+$('place').textContent,go:()=>hero.m.userData.rig.play('wave',900)},
    shot(witness,n.n+' • '+problem,'point',1.54,-.43,6),
    {...shot(rival,clue,'look',.8,.62,5),each:(_,u)=>move(rival,.8,-.28,u)},
    shot(lead,nameOf(c)+' waits for your signal.','nod',-.73,.56,3),
    {...wide,d:2.5,shake:.022,snd:'gong',go:()=>hero.m.userData.rig.play('point',900),each:(_,u)=>move(lead,-.73,.46,u)}
  ];
  if(style===1&&!after)F.shots.splice(3,0,{...wide,d:2.4,say:'Your partner leaves room on the left. Someone else is coming.',
    each:(_,u)=>move(hero,-1.28,-.45,u)});
  if(style===2&&!after)F.shots.splice(2,0,{...wide,d:2.2,snd:'gong',each:(_,u)=>move(rival,.8,.46,u)});
  if(after&&style===1)F.shots.pop();
  if(after&&style===2)F.shots[2]=shot(witness,n.n+' gives the all clear.','wave',1.54,-.43);
  F.shots.push({id:'exit',d:.6,black:1});
  await rollFilm(F);mode='talk';
}
