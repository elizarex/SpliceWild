// Fixed sets. Only the building geometry belongs to the world cache.
function loFilmSite(scene,id,after,bio){
  const chapter=Math.floor(id/10),beat=id%10;
  const [house,mark,tile,tint]=[
    ['house','bench','pave',0xd4c6ac],
    ['shop','m_wreck','plank',0xb28762],
    ['smith','m_mine','rock',0x887987],
    ['garage','bench','pave',0x52617b],
    ['ranch','m_hanging','grass',0x87ab59],
    ['fusion','m_observatory','pave',0x7d99ab],
    ['arcade','statue','board',0x995c53],
    ['factory','stall','brick',0x966c79],
    [null,'m_ruins','rock',0x544765],
    ['stadium','statue','pave',0xc3a886]
  ][chapter];
  const sky=dome([3,7,8].includes(chapter)?'gloom':bio),set=new Geo(),detail=new Geo();
  scene.add(sky);
  const side=beat===1?-1:1;
  if(house){
    const m=buildMesh(house,chapter===0?'lab':'');
    m.material=plainMat;
    m.position.set((chapter===9?0:side*2.35)-BUILD[house].w/2,0,-2.7-BUILD[house].h);
    scene.add(m);
  }
  set.at(0,0,0);
  const colour=[16,8,0].map(b=>((tint>>b)&255)/255);
  // Every floor tile uses the same atlas corners. Keep Geo.quad's triangle order.
  const up=[0,1,0],bl=set.map(tile,0,1),br=set.map(tile,1,1),tr=set.map(tile,1,0),tl=set.map(tile,0,0);
  set.style(tile);
  for(let x=-10;x<10;x++){
    let a=[x,0,-10],b=[x+1,0,-10];
    for(let z=-10;z<7;z++){
      const d=a,c=b;
      a=[x,0,z+1];b=[x+1,0,z+1];
      set.v(a,up,bl,colour);set.v(b,up,br,colour);set.v(c,up,tr,colour);
      set.v(a,up,bl,colour);set.v(c,up,tr,colour);set.v(d,up,tl,colour);
    }
  }
  function decor(k,x,z,s=1){
    set.at(x,0,z,s);DECOR[k](set,id);
  }
  decor(mark,chapter===8?0:-side*2.35,chapter===8?-5:-3.4,[1,.69,.78,1,.52,.71,1,1,.92,1][chapter]);
  if(chapter===1)decor('m_lighthouse',-side*4.7,-6,.84);
  if(chapter===8)decor('m_stones',0,-7);
  const ink=[.1,.08,.16],red=[1,.19,.16],gold=[1,.71,.17],blue=[.25,.78,1],wood=[.54,.31,.19],paper=[1,.94,.76];
  let g=set;
  const box=(x,y,z,w,h,d,c)=>g.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'white',c);
  const oval=(x,y,z,w,h,d,c)=>g.ellipsoid(x,y,z,w,h,d,'white',c,{seg:12,ring:6});
  const rod=(a,b,r,c,t=r)=>g.limb(a,b,r,t,'white',c,{n:10,cap:1});
  set.at(0,0,0);
  for(const s of [-1,1]){
    if(chapter===3||chapter===2)box(0,.002,-1.7+s*.37,15,.045,.09,ink);
    if(chapter===6){box(s*2.75,0,-1.8,1,4,.34,red);box(s*2.75,1.4,-1.8,1.05,.13,.38,gold)}
    if(chapter===9||chapter===1){
      box(s*2.6,0,-1.6,.18,1.2,.18,wood);
      rod([s*2.6,.91,-1.6],[s*5,.72,-1.6],.05,paper);
    }
    if(chapter===4)for(let i=0;i<4;i++)oval(s*(2+i*.32),.13,-1,.14,.14,.14,red);
    if(chapter===7||chapter===0)box(s*2.7,0,-1,.64,.49,.58,wood);
  }
  // Evidence is a separate mesh so motion never rebuilds geometry.
  g=detail;g.at(0,0,0);
  const pole=()=>box(0,0,0,.06,.52,.06,wood);
  const bell=()=>{rod([0,.13,0],[0,.46,0],.26,.11,gold);oval(0,.1,0,.07,.08,.07,ink)};
  const letter=(y,z)=>{box(0,y,z,.46,.27,.03,paper);
    for(const s of [-1,1])rod([s*.22,y+.26,z+.02],[0,y+.12,z+.02],.009,wood);
    oval(0,y+.12,z+.04,.045,.045,.02,red)};
  const print=(x,z)=>{oval(x,.016,z,.105,.014,.09,blue);
    for(const i of [-1,0,1])oval(x+i*.08,.016,z-.12,.034,.014,.044,blue)};
  const sun=after?gold:red;
  switch(id){
    case 0: print(-.12,.2);print(.12,-.12);break;
    case 1: rod([0,0,0],[0,.17,0],.17,.32,red);oval(0,.17,0,.29,.022,.29,after?gold:ink);break;
    case 2: box(0,0,0,.65,.5,.1,wood);box(.05,.23,.08,.45,.06,.05,ink);
      rod([-.12,.26,.09],[-.12,.3,.23],.035,paper,.055);break;
    case 10: bell();if(after)for(let i=0;i<16;i++)oval(.33*Math.cos(i*PI/8),.05,.33*Math.sin(i*PI/8),.08,.06,.08,i&2?red:paper);break;
    case 11: for(let i=0;i<20;i++)oval(.19*Math.cos(i*PI/10),.23+.19*Math.sin(i*PI/10),0,.046,.046,.046,gold);
      oval(0,.45,0,.08,.07,.07,blue);break;
    case 12: for(const s of [-1,1])for(let i=0;i<3;i++)rod([0,.03,i*.14],[s*.34,.03,i*.14-.26],.02,blue);
      if(after)rod([0,0,0],[0,.35,.18],.05,gold,.16);break;
    case 20: for(const s of [-1,1])oval(s*(after?.18:.24),.19,0,.2,.27,.21,ink);
      if(after){pole();oval(0,.53,0,.11,.11,.1,red)}break;
    case 21: oval(0,.09,0,.28,.23,.24,gold);oval(0,.06,0,.34,.05,.3,gold);oval(0,.2,.22,.08,.08,.05,paper);break;
    case 22: box(0,.01,.12,.19,.02,.18,ink);oval(0,.02,-.13,.13,.02,.17,ink);break;
    case 30: pole();box(0,.42,0,.62,.24,.06,ink);box(0,.52,.04,.42,.04,.02,after?blue:paper);
      for(const s of [-1,1])rod([.22,.54,.06],[.1,.54+s*.08,.06],.02,paper);break;
    case 31: rod([0,.74,0],[0,.2,0],.02,gold);box(0,.16,0,.34,.07,.08,red);break;
    case 32: box(0,0,0,.47,.65,.07,ink);box(0,.04,.04,.39,.56,.02,blue);
      oval(0,.4,.06,.09,.1,.02,ink);oval(0,.18,.06,.14,.16,.02,ink);break;
    case 40: box(0,0,0,.48,.23,.31,red);box(0,.21,0,.51,.05,.33,paper);
      for(const s of [-1,1])rod([s*.38,0,.16],[s*.13,.29,.12],.046,wood);break;
    case 41: oval(0,.19,0,.21,.2,.2,sun);rod([0,.34,0],[.04,.47,0],.02,wood);oval(.11,.43,0,.1,.03,.05,[.3,.8,.2]);break;
    case 42: for(let i=0;i<5;i++)oval(0,.07+i*.1,0,.29-i*.025,.095,.24,gold);oval(0,.16,.23,.065,.07,.03,ink);break;
    case 50: box(0,0,0,.46,.28,.31,ink);box(0,.27,0,.22,.33,.03,paper);
      for(let i=0;i<4;i++)box(0,.32+i*.06,.02,.14,.015,.01,wood);break;
    case 51: rod([-.13,.08,0],[.15,.5,0],.06,gold,.21);oval(.15,.5,0,.18,.025,.17,ink);
      rod([-.13,.08,0],[-.24,.34,0],.05,gold);break;
    case 52: pole();box(0,.51,0,.61,.04,.04,gold);
      for(const s of [-1,1])rod([-.32,.53,0],[-.14,.53+s*.13,0],.03,red);break;
    case 60: pole();oval(0,.47,0,.17,.2,.17,[1.6,1.3,.44]);box(0,.65,0,.3,.04,.3,ink);break;
    case 61: box(0,0,0,.52,.56,.28,ink);oval(0,.25,.15,.2,.2,.03,wood);
      oval(0,.25,.18,.09,.09,.03,ink);for(let i=-1;i<=1;i++)oval(i*.12,.49,.15,.03,.03,.03,gold);break;
    case 62: box(0,0,0,.47,.23,.4,red);box(0,.2,-.17,.47,.37,.07,red);
      box(0,.25,.08,.31,.02,.17,gold);break;
    case 70: oval(0,.09,0,.33,.11,.25,wood);letter(.12,.05);break;
    case 71: box(0,0,0,.46,.62,.33,red);box(0,.39,.17,.38,.09,.02,ink);letter(.15,.21);break;
    case 72: oval(0,.24,0,.32,.28,.24,wood);letter(.32,0);letter(.21,.21);break;
    case 80: bell();for(let i=0;i<16;i++)oval(.38*Math.cos(i*PI/8),.04,.38*Math.sin(i*PI/8),.04,.04,.04,paper);break;
    case 81: box(0,0,0,.74,.52,.04,ink);oval(0,.24,.04,.23,.23,.02,sun);box(0,0,.07,.74,.19,.04,wood);break;
    case 82: for(const s of [-1,1])oval(s*.15,.02,0,.12,.02,.34,ink);break;
    case 90: box(0,0,0,.45,.15,.32,wood);rod([0,.15,0],[0,.32,0],.05,gold);
      rod([0,.31,0],[0,.59,0],.09,gold,.27);box(0,.04,.17,.29,.07,.02,after?gold:paper);break;
    case 91: pole();for(const s of [-1,1])rod([0,.49,0],[s*(after?.26:.12),.08,.06],.067,after?red:paper);
      oval(0,.48,.05,.13,.13,.05,gold);break;
    case 92: box(0,0,0,.17,.72,.17,red);for(const s of [-1,1])for(const y of [.25,.56])
      rod([0,y,0],[s*.39,y,-.25],.022,paper);break;
  }
  const ground=new THREE.Mesh(set.build(),plainMat),prop=new THREE.Mesh(detail.build(),plainMat);
  scene.add(ground,prop);
  const low=[0,1,12,22,82].includes(id),height=low?.07:.3;
  const lifts=[11,50,70,80].includes(id),rocks=[2,10,41,51,60,70].includes(id);
  function reveal(u){
    const pulse=id===31||lifts?Math.sin(PI*u):0;
    prop.position.set(id===1?-.42*(1-u):id===21?.4*(1-u):0,
      id===31?.3-.25*pulse:lifts?.16*pulse:0,1.23);
    prop.rotation.y=id===52?(after?1.5:-.8*u):id===72?.18*Math.sin(8*PI*u):0;
    prop.rotation.z=id===21?-2*PI*u:rocks?.16*Math.sin(4*PI*u):0;
  }
  reveal(after?1:0);
  return {low,height,reveal,side,dispose(){
    ground.geometry.dispose();prop.geometry.dispose();sky.geometry.dispose();
    sky.material.uniforms.map.value.dispose();sky.material.dispose();
  }};
}
