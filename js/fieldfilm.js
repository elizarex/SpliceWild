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
  const scene=new THREE.Scene(),F={scene,cast:[],read:1,skip:'exit',set(){},light(){},song:after?'town':'wild'};
  const id=ixStories.indexOf(story),style=id%10,[title,problem,clue,ending]=story;
  const site=loFilmSite(scene,id,after,W.biome(S.x,S.y)),s=site.side;
  const witness=stand(actorOf(F,personModel(LOOKS[n.look]||TANSY,17)),1.76,-.22,-.8);
  const hero=stand(actorOf(F,personModel(HERO,5)),-1.76,-.22,.9);
  const companion=(mon,x,yaw)=>{
    const m=monModel(mon);
    return stand(actorOf(F,m,1),x,.54,yaw,Math.min(1.18,1.1/(m.userData.top||1)));
  };
  const lead=companion(c,-.81,.84),rival=companion(other,after?.94:.64,-.75);
  const play=(a,action)=>()=>a.m.userData.rig.play(action,1150);
  function step(a,x,z,yaw,u){
    const t=isStill.matches?1:u*u*(3-2*u);
    a.walk=isStill.matches||u>.94?0:Math.sin(PI*u)*.82;
    a.g.position.set(x[0]+(x[1]-x[0])*t,.048*Math.abs(Math.sin(PI*t*3)),z[0]+(z[1]-z[0])*t);
    a.m.rotation.y=yaw[0]+(yaw[1]-yaw[0])*t;
  }
  const wide={cn:'raw',d:4,p:[s*1.55,style===2?3.4:1.98,6.4],p2:[-.32*s,1.33,5.8],
    q:[0,1.24,-1],q2:[0,.7,.16],f:41};
  const insert={cn:'raw',d:5,p:[.38*s,site.low?1.6:.84,2.64],p2:[-.16*s,site.low?1.25:.61,2.34],
    q:[0,site.height,1.23],f:42,each:(_,u)=>site.reveal(after||isStill.matches?1:u)};
  const reaction={cn:'raw',d:3.5,p:[-1.94,1.21,2.58],p2:[-1.44,1,2.21],
    q:[-.85,headY(lead)*.58,.56],f:39};
  F.shots=after?[
    {...insert,say:ending},
    {...wide,p:[.5,1.46,5.8],p2:[-1.1,1.2,5.6],q:[0,.65,.3],go:play(witness,'bow'),
      each:(_,u)=>step(rival,[.94,1.32],[.54,.34],[-.75,2.82],u)},
    {...reaction,say:nameOf(c)+' checks your face before celebrating.',go:play(lead,'joy'),
      each:(_,u)=>step(lead,[-.81,-1.09],[.54,.38],[.84,-2.8],u)}
  ]:[
    {...wide,say:title,go:play(hero,'wave')},
    {cn:'raw',d:6,p:[2.52,1.3,1.95],p2:[1.92,1.12,1.87],q:[1.76,.91,-.22],
      say:n.n+' • '+problem,go:play(witness,'point')},
    {...wide,d:2.2,p:[0,1.6,3.6],p2:[.1,1.21,3],q:[.32,.55,.64],q2:[0,.37,1],
      go:play(rival,style===2?'shiver':'look'),each:(_,u)=>{
        step(rival,[.64,style===2?1.14:.91],[.54,.65],[-.75,-1.13],u);
        if(style===1)step(lead,[-.81,-.58],[.54,.93],[.84,1.05],u);
      }},
    {...insert,say:clue,go:()=>{lead.walk=rival.walk=0}},
    {...reaction,say:nameOf(c)+' waits for your signal.',go:play(lead,'nod'),
      each:(_,u)=>step(lead,[style===1?-.58:-.81,-.87],[style===1?.93:.54,.54],[1,-2.64],u)},
    {...wide,d:2.5,p:[-.4,1,4.7],q:[0,.6,.4],snd:'gong',go:play(hero,'point'),
      each:(_,u)=>step(lead,[-.87,-.45],[.54,.41],[-2.64,-4.85],u)}
  ];
  for(const shot of F.shots){
    const go=shot.go;
    shot.go=f=>{lead.walk=rival.walk=0;go?.(f)};
  }
  F.shots.push({id:'exit',d:.6,black:1});
  try{await rollFilm(F)}finally{site.dispose();mode='talk'}
}
