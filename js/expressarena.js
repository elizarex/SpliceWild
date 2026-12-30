/* Load after halls and relay. A set lives with its cached scene, never with
   a save or a combatant. Leave the original floor in charge outdoors. */
(()=>{
  const open=openStage,light=arenaLight,tick=ghostTick;
  const places={
    station:'platform',plat:'platform',shop:'market',store:'market',ranch:'market',
    house:'parlour',home:'parlour',flat:'parlour',rest:'parlour',flats:'parlour',
    cafe:'lounge',bar:'lounge',pub:'lounge',restaurant:'lounge',diner:'lounge',noodle:'lounge',
    smith:'foundry',works:'foundry',boiler:'foundry',factory:'foundry',workshop:'foundry',
    lab:'lab',fusion:'lab',clinic:'lab',hospital:'lab',
    arcade:'arcade',casino:'arcade',club:'arcade',
    office:'archive',archive:'archive',school:'archive',library:'archive',museum:'archive',
    radio:'arcade',undermarket:'market',clocktower:'foundry',auction:'market',observatory:'lab'
  };
  const halls={dojo:'gym',boxing:'cage',bathhouse:'pool',theatre:'stage',aquarium:'pool',
    church:'crypt',garage:'carpark',rooftopclub:'roof',morgue:'cold',shrine:'crypt',den:'tunnel'};
  function locationFor(o,stadium){
    const b=room?.b,k=room?.k||b?.k;
    if(o.express||B?.opt?.express||k==='car'||b?.k==='car')return 'train';
    if(!room||stadium||o.hl)return;
    if(k?.startsWith('nl_'))return 'lounge';
    const id=room.vn||b?.kind||(k?.startsWith('v_')?k.slice(2):k);
    return places[b?.role]||halls[id]||places[id]||places[b?.v]||places[k]||places[b?.k];
  }
  const brass=[.94,.66,.29],cream=[1,.89,.66],ink=[.09,.12,.2],teal=[.1,.36,.36];
  const oak=[.78,.54,.42],wine=[.48,.11,.16],lamp=[1,.84,.49],ice=[.36,.91,1];
  const set={
    train:['NIGHT EXPRESS',wine,brass],platform:['DEPARTURES',teal,cream],
    parlour:['',teal,oak],market:['PROVISIONS',wine,cream],lounge:['LAST ORDERS',wine,brass],
    lab:['RESEARCH',teal,ice],foundry:['THE WORKS',ink,[1,.43,.14]],
    arcade:['HIGH SCORE',[.27,.12,.41],[1,.34,.67]],archive:['',ink,brass]
  };
  const lit={s:-1,step:20},solid={step:20};
  const mesh=g=>new THREE.Mesh(g.build(),plainMat);
  const box=(g,x,y,z,w,h,d,c,cell='white',o=solid)=>g.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,cell,c,o);
  function floor(kind){
    const g=new Geo(),[,cloth,edge]=set[kind],tile=['platform','lab','foundry','arcade'].includes(kind);
    hlRoomBox(g,{open:true,x:12,z:8,floor:tile?'tile':'plank',fc:tile?[.47,.52,.6]:[.92,.91,.91]});
    // Flat inlays leave the full Brawl radius and both trainer marks clear.
    const strip=(x,z,w,d,c,y)=>g.quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],'white',c);
    strip(0,0,11.9,4.95,cloth,.006);
    for(const s of [-1,1]){
      strip(0,s*4.72,11.9,.055,edge,.013);
      strip(0,s*4.51,11.9,.021,edge,.013);
      for(let i=-11;i<=11;i++)strip(i,s*4.26,.11,.045,edge,.013);
    }
    hlLine(g,edge,6.65,3.92,.055);
    hlLine(g,edge,1.1,1.1,.065);
    for(const s of [-1,1])for(let i=0;i<3;i++)strip(s*(1.55+i*.48),0,.16,.24-i*.06,edge,.016);
    return mesh(g);
  }

  // A wall is drawn facing local +Z. The opposite wall reuses its geometry.
  function longWall(kind){
    const g=new Geo(),[,cloth,edge]=set[kind],windows=kind==='train'||kind==='platform';
    const wood=windows||kind==='parlour'||kind==='lounge'||kind==='archive';
    const panel=wood?'plank':'metal',base=wood?oak:[.55,.59,.66];
    box(g,0,0,0,24,windows?1:5.7,.25,base,panel);
    box(g,0,4.05,0,24,1.65,.26,cloth);
    for(const y of [.14,.92,4.04,4.85])box(g,0,y,.16,24,.075,.18,edge,'metal');
    for(let i=0;i<=8;i++){
      const x=-12+3*i;
      box(g,x,0,.12,.38,5.6,.39,cloth);
      box(g,x,.2,.33,.065,4.55,.055,edge);
      box(g,x,2.48,.39,.28,.64,.19,lamp,'white',lit);
      for(const y of [2.42,3.12])box(g,x,y,.39,.36,.08,.25,ink,'metal');
      if(i===8)continue;
      const u=x+1.5;
      if(windows){
        box(g,u,3.32,.11,2.74,.07,.1,edge);
        box(g,u,1,.13,2.76,.09,.38,edge);
        box(g,u,3.37,.13,.06,.7,.08,edge);
        if(kind==='train'){
          // Luggage straps and a brass rack above each opening.
          box(g,u,4.13,.38,2.72,.08,.65,brass,'metal');
          box(g,u,4.21,.38,1.7,.52,.48,[teal,wine,ink][i%3]);
          for(const dx of [-.57,.57])box(g,u+dx,4.21,.64,.09,.52,.04,oak);
          box(g,u,4.41,.64,.22,.14,.05,brass);
        }else{
          box(g,u,.06,.64,2.44,.47,.84,teal);
          box(g,u,.53,.3,2.44,.53,.17,teal);
        }
      }else if(kind==='lab'||kind==='arcade'){
        const neon=kind==='lab'||i%2?ice:edge;
        box(g,u,0,.57,1.98,3.2,.88,ink,'metal');
        box(g,u,1.31,1.04,1.69,1.46,.1,neon,'white',lit);
        box(g,u,1.42,1.11,1.48,1.24,.06,ink);
        for(let j=0;j<7;j++)box(g,u+(j-3)*.18,1.52,1.16,.12,.15+((i+j*3)%7)*.12,.04,neon,'white',lit);
        box(g,u,.96,1.18,2,.21,.62,cloth,'metal');
        box(g,u,2.91,1.04,1.3,.12,.06,neon,'white',lit);
      }else if(kind==='foundry'){
        for(const dx of [-.87,.87])g.limb([u+dx,0,.42],[u+dx,4.06,.42],.25,.25,'metal',brass,{n:8});
        box(g,u,.12,.54,1.46,2.4,.84,ink,'brick');
        box(g,u,.45,1,1.2,1.16,.1,edge,'white',lit);
        for(let j=-2;j<=2;j++)box(g,u+j*.23,.42,1.1,.065,1.24,.08,ink,'metal');
      }else if(kind==='parlour'||kind==='lounge'&&i%2){
        box(g,u,1.86,.18,1.98,1.56,.18,brass);
        box(g,u,1.97,.29,1.77,1.33,.08,ink);
        g.ellipsoid(u+.33,2.89,.37,.23,.23,.04,'white',cream);
        box(g,u,0,.8,2.45,.57,1.18,cloth);
        box(g,u,.57,.45,2.45,.62,.49,cloth);
        for(const dx of [-1,1])box(g,u+dx,.56,.98,.4,.31,.89,edge);
      }else{
        const books=kind==='archive';
        for(let row=0;row<4;row++){
          const y=.32+row*.8;
          box(g,u,y,.46,2.66,.1,.64,ink);
          for(let j=0;j<8;j++){
            const c=[wine,cream,teal,brass][(i+j+row*3)%4],xx=u+(j-3.5)*.31;
            const h=.38+((j*3+row+i)%5)*.053;
            box(g,xx,y+.1,.48,books?.29:.22,h,.3,c);
            if(!books)box(g,xx,y+.1+h,.48,.11,.1,.13,cream);
          }
        }
      }
    }
    return mesh(g);
  }
  function endWall(kind){
    const g=new Geo(),[title,cloth,edge]=set[kind];
    box(g,0,0,0,16,5.7,.28,cloth);
    for(const x of [-6,-4,-2,2,4,6])box(g,x,0,.2,.14,5.64,.18,edge,'metal');
    box(g,0,0,.25,3.44,3.66,.3,ink);
    for(const s of [-1,1]){
      box(g,s*.8,.03,.46,1.53,3.46,.13,oak,'plank');
      box(g,s*.8,1.67,.55,1.12,1.36,.09,edge);
      box(g,s*.8,1.77,.61,.95,1.15,.05,ink);
      box(g,s*.25,.99,.59,.1,.54,.15,brass);
      box(g,s*4.84,2.06,.32,1.38,1.89,.21,ink);
      box(g,s*4.84,2.18,.45,1.15,1.63,.08,cream);
      for(let j=0;j<6;j++)box(g,s*4.84,2.44+j*.2,.52,.85,.055,.04,cloth);
    }
    box(g,0,3.89,.32,7.6,1.05,.33,ink);
    if(title)vnSign(g,title,0,4.1,.51,.123,lamp);
    else for(let i=-3;i<=3;i++)box(g,i,4.27,.51,.38,.29,.04,edge);
    return mesh(g);
  }

  // Periodic scenery behind the window openings. The landscape and signal
  // posts share a direction but travel at different speeds on the screen.
  function view(near){
    const g=new Geo(),z=near?-1:-3;
    const rect=(x,y,w,h,c,d=0)=>g.quad([x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d],'white',c,{s:-1});
    if(!near)rect(-54,-6,108,18,[.17,.24,.43],-.6);
    for(let i=-18;i<18;i++){
      const x=i*3,k=(i+24)%8;
      if(near){
        if(k%2)continue;
        rect(x,-1,.12,7,ink);
        rect(x-.53,3,.97,.12,ink);
        rect(x-.44,2.67,.23,.33,lamp,.04);
      }else{
        const y=1.55+(k*5%7)*.31;
        rect(x,-3,3,3+y,[.07,.12,.24]);
        for(let j=0;j<5;j++)if((k+j)%3)rect(x+.26+j*.52,y-.45,.2,.21,j%2?lamp:ice,.04);
      }
    }
    return mesh(g);
  }
  function build(kind){
    const scene=new THREE.Scene(),long=longWall(kind),end=endWall(kind);
    const sides=[],moving=kind==='train',outside=moving||kind==='platform';
    const far=outside&&view(false),near=outside&&view(true);
    scene.add(floor(kind));
    for(const s of [-1,1]){
      const side=new THREE.Group();
      side.position.z=s*8;side.rotation.y=s===1?Math.PI:0;
      side.add(long.clone());
      if(outside)side.add(far.clone(),near.clone());
      const door=end.clone();
      door.position.x=s*12;door.rotation.y=-s*Math.PI/2;
      sides.push({s,side,door});scene.add(side,door);
    }
    scene.userData.expressArena=kind;
    scene.userData.expressSides=sides;
    return scene;
  }
  openStage=function(biome,stadium,opt={}){
    const kind=locationFor(opt,stadium);
    if(!kind)return open(biome,stadium,opt);
    if(!set[kind])return open(biome,false,{...opt,hl:kind});
    const key='express:'+kind;
    if(!stage.cache[key])stage.cache[key]=build(kind);
    // Use the normal stage handover for actors, particles and effects.
    const result=open(key,false,opt.hl?{...opt,hl:null}:opt);
    arena.biome=biome;
    return result;
  };
  const warm=[.77,.69,.62],cool=[.58,.7,.85],sun=[.59,.52,.44],fog=[.065,.085,.16];
  arenaLight=function(){
    const kind=stage.scene?.userData.expressArena;
    if(!kind)return light();
    mood.amb=kind==='lab'||kind==='arcade'||kind==='platform'?cool:warm;
    mood.sun=sun;mood.fog=fog;applyMood(21,54);
  };
  // Both drawArena and drawBrawl call ghostTick after positioning the camera.
  ghostTick=function(dt){
    tick(dt);
    const data=stage.scene?.userData;
    if(!data?.expressSides)return;
    const camera=stage.cam.position,t=isStill.matches?0:arena.clock;
    for(const {s,side,door} of data.expressSides){
      side.visible=camera.z*s<6.95;
      door.visible=camera.x*s<11;
      if(data.expressArena==='train'){
        side.children[1].position.x=s*(t*2.4%24);
        side.children[2].position.x=s*(t*11%24);
      }
    }
  };
})();
