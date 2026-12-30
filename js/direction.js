(function(){
/* Camera and playback finishing pass. Keep the shared film and stage clocks intact. */
{
  const play=rollFilm,frame=drawFilm;
  rollFilm=async function(source){
    // The base player converts beats to seconds in place. A replay must start in beats.
    const shots=source.shots.map(s=>({...s}));
    if(!shots.length)return;
    const f={...source,shots};
    if(f.skip!=null&&!shots.some(s=>s.id===f.skip)){
      f.skip='edExit';shots.push({id:f.skip,d:.3,black:1});
    }
    let current;
    // The base key handler reads shots[i] before the first animation frame.
    const guard=e=>{
      if(current&&film===current&&current.i<0&&(e.key===' '||e.key==='Enter')){
        e.preventDefault();e.stopImmediatePropagation();
      }
    };
    addEventListener('keydown',guard,true);
    try{
      const running=play(f);current=film;
      await running;
    }finally{removeEventListener('keydown',guard,true)}
  };
  drawFilm=function(now){
    const f=film;
    try{return frame(now)}
    catch(error){
      // A faulty visual callback must not pin the render loop to a bad frame.
      if(!f||film!==f||!f.res||f.over)throw error;
      console.error('Film shot failed',f.i,error);
      const next=f.shots[f.i+1];
      if(next)f.t=next.at;
      else{f.over=1;f.res()}
    }
  };
  const close=raClose;
  raClose=async function(){
    const r=RS;
    try{return await close()}
    finally{
      // The outgoing matte is still fading when a second scene can open.
      if(r&&RS!==r&&r.box){r.box.removeAttribute('id');r.box.remove()}
    }
  };
}

/* Make room for eyes in a two-shot. Project actual rig landmarks against the space
   left by the caption. Only widen an unsafe crop, keeping the camera on its mark. */
{
  const stage=raCam,compose=cnFilm,cam=new THREE.PerspectiveCamera(),v=new THREE.Vector3();
  function fit(c,subjects,plan,dt){
    if(!subjects.length)return;
    let factor=1;
    const top=cnVw.tt+.035,bottom=1-cnVw.tb-.038;
    for(const a of subjects){
      const w=cnWho(a);
      v.set(...w.e).project(c);
      if(!Number.isFinite(v.x+v.y)||v.z>=1||v.z<=-1)continue;
      const radius=Math.min(.13,w.hd*.32/(Math.max(.2,c.position.distanceTo(v.set(...w.e)))*Math.tan(c.fov*PI/360)));
      v.project(c);
      factor=Math.max(factor,(Math.abs(v.x)+radius/c.aspect)/.89);
      const space=v.y>=0?1-2*top:2*bottom-1;
      if(space>.19)factor=Math.max(factor,(Math.abs(v.y)+radius)/space);
    }
    const want=clamp(factor,1,1.34);
    const previous=plan.edFit??want;
    plan.edFit=cnStill()?want:previous+(want-previous)*(1-Math.exp(-dt*(want>previous?14:3)));
    return 360/PI*Math.atan(Math.tan(c.fov*PI/360)*plan.edFit);
  }
  raCam=function(dt){
    stage(dt);
    const r=RS,n=r?.cam?.cn;
    if(!n||r.paused||!['two','wide','high'].includes(n.kind)||!n.sub||n.sub.gone)return;
    const others=Object.values(r.act).filter(a=>a!==n.sub&&!a.gone&&!a.leave&&
      Math.hypot(a.x-n.sub.x,a.z-n.sub.z)<(n.kind==='two'?4.2:5.5));
    const partner=n.sub===r.act.me?r.sp:r.act.me;
    const cast=n.kind==='two'?[n.sub,...others.filter(a=>a===partner)]:[n.sub,...others];
    const f=fit(cam3,cast,n,dt);
    if(f){cam3.fov=f;cam3.updateProjectionMatrix()}
  };
  cnFilm=function(F,s,u,base){
    const p=compose(F,s,u,base);
    if(!F.A||!s.pos||s.cn==='raw'||typeof s.cn==='function'||!['wide','low','high'].includes(s.c))return p;
    const cast=s.pos.map(([id])=>F.A[id]).filter(a=>a?.g.visible);
    if(cast.length<2)return p;
    cam.fov=p.f;cam.aspect=lowW/lowH;cam.updateProjectionMatrix();
    cam.position.set(...p.p);cam.lookAt(...p.q);cam.rotateZ((p.r||0)*PI/180);cam.updateMatrixWorld();
    return {...p,f:fit(cam,cast,s,F.dt||.016)};
  };
}
/* Start resident conversations where they were triggered. Never swing the camera
   to a remote quest contact, or borrow a camera already in use by another scene. */
window.edWitness=async function edWitness(n,lines,choices){
  const x=n.fx??n.x,z=n.fy??n.y;
  const near=!room&&!RS&&!film&&!B&&!camWas&&!sceneZoom&&Math.hypot(x-P.fx,z-P.fy)<3.1;
  if(near){
    talkNpc=n;
    if(!isStill.matches)sideCam(x,z);
    n.dir=[3,2,1,0][S.dir];
  }
  try{return await say(n.n,lines,LOOKS[n.look],choices)}
  finally{
    if(near&&talkNpc===n)talkNpc=null;
    if(near&&camWas)camBack();
  }
}

// Additional close-up subjects for the in-world narrator. The stage owns each
// instance and disposes it with the rest of the scene.
{
  const brass=[.93,.62,.18],steel=[.72,.81,.91],ink=[.13,.09,.12],red=[.84,.14,.15];
  function disk(g,x,y,z,r,h,c){
    g.limb([x,y,z],[x,y+h,z],r,r,'metal',c,{n:18,cap:1});
  }
  function line(g,a,b,r,c){g.limb(a,b,r,r,'metal',c,{n:8,cap:1})}
  function dial(g){
    disk(g,0,0,0,.135,.04,brass);
    disk(g,0,.04,0,.113,.008,[.98,.9,.72]);
    for(let i=0;i<12;i++){
      const t=i*PI/6,x=Math.sin(t),z=-Math.cos(t);
      line(g,[x*.085,.051,z*.085],[x*.1,.051,z*.1],.004,ink);
    }
    line(g,[0,.056,0],[.032,.056,-.064],.006,red);
    line(g,[0,.056,0],[-.067,.056,.052],.004,ink);
    disk(g,0,.054,0,.012,.01,brass);
  }
  Object.assign(TL_P,{
    edClock:dial,
    edSpoon(g){
      g.ellipsoid(-.087,.027,0,.075,.019,.048,'metal',steel,{seg:14,ring:6});
      line(g,[-.04,.026,0],[.13,.015,0],.011,steel);
      g.ellipsoid(.136,.017,0,.034,.01,.019,'metal',brass,{seg:9,ring:5});
    },
    edBell(g){
      disk(g,0,0,0,.115,.023,ink);
      disk(g,0,.023,0,.11,.018,brass);
      g.ellipsoid(0,.046,0,.098,.081,.098,'metal',brass,{seg:16,ring:8});
      disk(g,0,.12,0,.012,.03,ink);disk(g,0,.15,0,.031,.011,steel);
    },
    edParcel(g){
      g.box(-.16,0,-.1,.16,.145,.1,'board',[.78,.53,.29],{back:1});
      g.box(-.017,0,-.103,.017,.149,.103,'fabric',red,{back:1});
      g.box(-.163,0,-.013,.163,.15,.013,'fabric',red,{back:1});
      g.box(.04,.146,.018,.137,.15,.084,'white',[1,.94,.78]);
      for(const x of [-.062,.062])line(g,[0,.154,0],[x,.181,.018],.012,red);
    },
    edTorch(g){
      line(g,[-.145,.046,0],[.072,.046,0],.038,ink);
      line(g,[.05,.046,0],[.124,.046,0],.051,red);
      line(g,[.124,.046,0],[.13,.046,0],.044,[1,1,.7]);
      line(g,[-.04,.083,0],[.006,.083,0],.009,steel);
    }
  });
  TL_T.push(['edClock',/\b(?:pocket watch|alarm clock|the little clock)\b/i],
    ['edSpoon',/\b(?:a|the|one|his|her) (?:cold |silver |little )?spoon\b/i],
    ['edBell',/\b(?:a|the) (?:desk |brass |little |counter )bell\b/i],
    ['edParcel',/\b(?:a|the|your) (?:small |brown )?(?:parcel|package)\b/i],
    ['edTorch',/\b(?:a|the|his|her|your) torch\b/i]);
  const insert=tlInsert;
  tlInsert=function(R,q){
    insert(R,q);
    if(!q.kind.startsWith('ed')||R.cam?.k!=='thing')return;
    const c=R.cam,flat=['edClock','edSpoon'].includes(q.kind);
    for(const p of [c.p,c.p2]){
      p[0]=q.x+(p[0]-q.x)*(flat?.45:.8);
      p[2]=q.z+(p[2]-q.z)*(flat?.45:.8);
      p[1]=Math.max(p[1],q.y+(flat?.54:.38));
    }
    c.q=[q.x,q.y+(flat?.045:.094),q.z];c.q2=c.q;
    cnFocus(flat?.69:.86);
  };
}
})();
