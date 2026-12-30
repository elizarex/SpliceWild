/* The fitting room swaps visible parts, never the two inherited alleles.
   Keep its catalogue separate from the seeded PARTS and smith draws. */
const mfSlots={ear:'Ears',back:'Back',tail:'Tail',wear:'Outfit'};
const mfOptions={
  ear:['Sun fins','Ribbon ears','Aerials','Branch horns','Ice blades','Lantern buds'],
  back:['Solar fan','Saddle rolls','Orchid sails','Prism ridge','Twin rotors','Night pennants'],
  tail:['Signal flare','Lunar hook','Kite string','Seed pod','Brush tip','Three sparks'],
  wear:['Scout kerchief','Medallion','Guard plates','Sighting lens','Petal collar','Star brooch']
};
const mfParts={};
function mfShape(f,fit){
  if(!fit)return;
  for(const key in mfSlots){
    const v=fit[key];
    if(mfParts[key].includes(v)||PARTS[key].includes(v))f[key]=v;
  }
}
function mfEar({g,hx,top,z,k,rx,C,F},i){
  for(const s of [-1,1]){
    const p=(x,y,d)=>[hx+s*(rx*.55+x*k),top+y*k,z+d*k];
    const line=(a,b,r,q,c)=>g.limb(a,b,k*r,k*q,F,c,{n:5,cap:1});
    const base=p(0,-.09,0);
    if(i===0){
      for(let j=0;j<4;j++)line(base,p(.14+j*.059,.32-j*.076,-.09),.085,.003,j%2?C.lite:C.acc);
    }else if(i===1){
      tube(g,[[...base,.069*k],[...p(.09,.18,-.05),.094*k],[...p(.28,.07,-.1),.08*k],[...p(.27,-.18,-.1),.003*k]],F,C.acc,{n:6});
    }else if(i===2||i===5){
      const tip=p(i===2?.19:.12,i===2?.37:.22,0);
      line(base,tip,.04,.019,C.far);
      g.ellipsoid(...tip,.071*k,(i===2?.069:.121)*k,.071*k,F,C.acc,{seg:7,ring:4,s:-1});
      if(i===5)line(tip,p(.2,.38,0),.058,0,C.lite);
    }else if(i===3){
      line(base,p(.17,.39,-.07),.073,.004,C.pale);
      for(let j=0;j<2;j++)line(p(.04+j*.05,.038+j*.13,-.02),p(.21+j*.05,.13+j*.14,0),.044,0,C.acc);
    }else{
      line(base,p(.24,.32,-.16),.111,0,C.lite);line(base,p(.33,.09,-.09),.07,0,C.acc);
    }
  }
}
function mfBack({B:g,C,F,bk,row},i){
  const p=(x,y,z)=>[x,bk.y+y+(bk.up?0:.1),bk.z-z-(bk.up?.09:0)];
  const line=(a,b,r,q,c)=>g.limb(a,b,r,q,F,c,{n:6,cap:1});
  if(i===3){
    for(const [x,y,z,k] of row){
      const a=[x,y,z],b=[x,y+(bk.up?.05:.27)*k,z-(bk.up?.27:.05)*k];
      line(a,b,.124*k,.09*k,C.accD);line(b,[x,b[1]+.14,b[2]-.14],.09*k,0,C.lite);
    }
    return;
  }
  for(const s of [-1,1]){
    const root=p(0,-.095,-.085);
    if(i===0||i===2){
      for(let j=0;j<4;j++){
        const tip=p(s*(.27+.13*j),.54-.119*j,.17);
        line(root,tip,i===0?.105:.142,.006,j%2?C.acc:C.main);
        if(i===2)g.ellipsoid(...tip,.074,.113,.064,F,C.pale,{seg:6,ring:4});
      }
    }else if(i===1){
      line(root,p(s*.22,0,.02),.085,.085,C.far);
      line(p(s*.22,-.17,.04),p(s*.22,.2,.04),.125,.125,C.acc);
      for(const y of [-.105,.12])line(p(s*.22,y,.04),p(s*.22,y+.041,.04),.134,.134,C.pale);
    }else if(i===4){
      const a=p(s*.43,.13,.09);line(root,a,.072,.031,C.far);
      for(let j=0;j<3;j++)line(a,p(s*.43+.21*Math.sin(j*2.094),.13+.21*Math.cos(j*2.094),.09),.03,.073,C.acc);
      g.ellipsoid(...a,.078,.078,.084,F,C.lite,{seg:6,ring:4});
    }else{
      const a=p(s*.27,.58,.08);line(root,a,.028,.019,C.pale);
      g.tri(a,p(s*.27,.32,.08),p(s*.61,.46,.13),F,C.acc);
    }
  }
}
function mfTail({g,V,R,C,F},i){
  const path=[[0,0,0,.08],[.05,.02,.22,.062],[.13,.15,.41,.045],[.15,.39,.55,.032]];
  if(i===1)path.push([.13,.57,.53,.08],[.08,.65,.39,.054],[0,.58,.27,.002]);
  tube(g,path.map(([x,y,z,r])=>[...V(x,y,z),R(r)]),F,i===1?C.pale:C.main,{n:6});
  const tip=V(.15,.39,.55);
  const spike=(x,y,z,w,c)=>g.limb(tip,V(x,y,z),R(w),.002,F,c,{n:6,cap:1});
  if(i===0||i===5)for(const s of [-1,0,1]){
    spike(.15+s*.15,.71-Math.abs(s)*.13,.68,.076,s?C.acc:C.lite);
    if(i===5)g.ellipsoid(...V(.15+s*.17,.77-Math.abs(s)*.13,.68),R(.062),R(.065),R(.062),F,C.acc,{s:-1,seg:6,ring:4});
  }
  if(i===2)for(const [x,y,z] of path.slice(1))for(const s of [-1,1])g.tri(V(x,y,z),V(x+s*.13,y+.08,z),V(x+s*.13,y-.04,z+.05),F,C.acc);
  if(i===3){
    g.ellipsoid(...tip,R(.145),R(.182),R(.15),F,C.acc,{seg:7,ring:5});
    for(const s of [-1,1])spike(.15+s*.15,.67,.51,.084,C.lite);
  }
  if(i===4)for(let j=-2;j<=2;j++)spike(.15+j*.07,.75-.03*Math.abs(j),.64,.09,j%2?C.accD:C.acc);
}
function mfWear({B:g,H,hx,hy,hz,rx,ry,rz,M,F,C},i){
  const [x,y,z]=M.arm;
  if(i===3){
    const a=[hx+rx*.43,hy+.05*ry,hz+rz*.96];
    for(let j=0;j<12;j++){
      const p=q=>[a[0]+rx*.345*Math.sin(q*Math.PI/6),a[1]+ry*.33*Math.cos(q*Math.PI/6),a[2]];
      H.limb(p(j),p(j+1),.017,.017,F,C.acc,{n:4});
    }
    H.limb(a.map((v,j)=>j===0?v+rx*.34:v),[hx+rx,hy,hz],.017,.015,F,C.far,{n:4});return;
  }
  if(i===2){
    for(const s of [-1,1])g.ellipsoid(s*x,y,z,.19,.129,.164,F,C.acc,{seg:8,ring:4,flat:1});
    return;
  }
  const [cx,cy,cz]=M.head,base=[hx,hy-ry*.7,hz+rz*.56],r=Math.max(.13,rx*.83);
  for(let j=0;j<12;j++){
    const p=t=>[cx+r*Math.sin(t*Math.PI/6),base[1],cz+r*Math.cos(t*Math.PI/6)];
    g.limb(p(j),p(j+1),i===0?.058:.027,i===0?.058:.027,F,C.acc,{n:5});
    if(i===4)g.limb(p(j),[cx+r*1.38*Math.sin(j*Math.PI/6),base[1]-.15,cz+r*1.38*Math.cos(j*Math.PI/6)],.073,0,F,j%2?C.pale:C.acc,{n:5});
  }
  const d=[cx,base[1]-.042,cz+r+.022];
  if(i===0)g.tri([cx-.135,d[1],d[2]],[cx+.135,d[1],d[2]],[cx+.044,d[1]-.22,d[2]+.065],F,C.acc);
  if(i===1||i===5)g.ellipsoid(...d,.104,.105,.044,F,C.pale,{seg:8,ring:4});
  if(i===5)for(let j=0;j<5;j++)g.limb(d,[cx+.17*Math.sin(j*1.257),d[1]+.17*Math.cos(j*1.257),d[2]+.02],.065,0,F,C.acc,{n:4});
}
for(const [key,fn] of Object.entries({ear:mfEar,back:mfBack,tail:mfTail,wear:mfWear})){
  mfParts[key]=mfOptions[key].map((label,i)=>{
    const id='mf_'+key+i;BEAST[key][id]=X=>fn(X,i);return id;
  });
}

// A preview owns its pose. It never equips the live creature until Apply.
function mfPanel(c,back){
  const draft={...c.fittings},slots={},preview=el('div.stage',{style:'min-height:270px;background:linear-gradient(155deg,#c2eee7,#90b5dc);border-radius:18px'});
  let angle=.53;
  function draw(){
    const copy={...c,fittings:draft},b=monBuild(copy),m=monModel(copy);
    try{
      if(m.userData.aura)m.userData.aura.visible=false;
      m.rotation.y=angle;m.userData.tick(.3,0,true);
      const h=Math.max(1.1,b.ymax);
      const v=snap(m,328,{y:h*.5,d:Math.max(h*3.24,2.4),up:h*.25});
      v.style.cssText='width:min(100%,328px);display:block;margin:auto';
      v.setAttribute('aria-label',nameOf(c)+' preview');preview.replaceChildren(v);
    }finally{freeModel(m)}
  }
  const fields=Object.entries(mfSlots).map(([key,label])=>{
    const menu=el('select',{'aria-label':label,style:'width:100%;padding:8px;background:#fff;color:#152544;border:2px solid #283c60;border-radius:9px;font:inherit',
      onchange:()=>{if(menu.value)draft[key]=menu.value;else delete draft[key];draw()}},
      el('option',{value:''},'Inherited · '+partLabel(key,show(key,c.g[key]))),
      el('optgroup',{label:'Workshop'},mfParts[key].map((id,i)=>el('option',{value:id},mfOptions[key][i]))),
      el('optgroup',{label:'Classic'},PARTS[key].map(id=>el('option',{value:id},partLabel(key,id)))));
    slots[key]=menu;menu.value=draft[key]||'';
    return el('label',{style:'display:block;margin-bottom:9px'},el('b',label),menu);
  });
  draw();
  openPanel(nameOf(c)+' · Parts workshop','#226477',()=>[
    el('div.cols',el('div',preview,el('div.row',{style:'justify-content:center;margin-top:10px'},
      el('button',{onclick:()=>{angle-=Math.PI/2;draw()}},'Turn left'),
      el('button',{onclick:()=>{angle+=Math.PI/2;draw()}},'Turn right'))),
    el('div',el('p.tiny','Try new shapes for free. Stats and inherited genes stay the same.'),fields,
      el('div.row',el('button',{onclick:back},'Cancel'),
        el('button',{onclick:()=>{for(const key in slots){delete draft[key];slots[key].value=''}draw()}},'Reset'),
        el('button.sun',{onclick:()=>{
          if(Object.keys(draft).length)c.fittings={...draft};else delete c.fittings;
          save();back();
        }},'Apply'))))]);
}
// Separate rack so a fixed world seed still rolls exactly its old stock.
const mfRack=[];
for(const [id,n,p,st,perk,t,col] of [
  ['daybreak','Daybreak',390,{atk:.13,spd:.06},{win:24},'A forked sabre. A little extra time to land a hit.','#ffc459'],
  ['reefhook','Reef Hook',460,{atk:.16,def:.06},{riposte:.25},'A hooked guard turns a good block into a counter.','#49e6db'],
  ['inkthorn','Inkthorn',550,{spd:.15,atk:.12},{fx:['venom',14]},'A barbed needle that may poison its target.','#bb90ff'],
  ['kilnmaul','Kiln Hammer',690,{atk:.32,spd:-.08},{fx:['burn',18]},'Heavy ceramic hammer. Its embers can burn.','#ff693e'],
  ['dewbell','Dewbell',740,{def:.21,atk:.07},{drain:9},'A chime staff that restores health on a hit.','#75e799'],
  ['orbits','Orbit Lance',810,{atk:.19,spd:.12},{crit:.13},'Two rings steady the point for critical hits.','#63b6ff']
]){
  Object.defineProperty(SWORDS,id,{value:{n,o:'Workshop',p,st,t,...perk,mf:col},enumerable:false});
  mfRack.push(id);
}
function mfWeapon(g,id){
  const col=hex(SWORDS[id].mf),brass=[1,.77,.32],ink=[.14,.13,.23],steel=[.87,.93,1];
  const rod=(x,y,X,Y,a,b,c,z=0)=>g.limb([x,y,z],[X,Y,z],a,b,'steel',c,{n:6,cap:1});
  const ring=(y,r,c)=>{for(let j=0;j<12;j++){
    const p=t=>[Math.sin(t*Math.PI/6)*r,y+Math.cos(t*Math.PI/6)*r];
    rod(...p(j),...p(j+1),.022,.022,c);
  }};
  rod(0,-.2,0,.09,.036,.036,ink);
  rod(-.115,.056,.115,.056,.028,.028,brass);
  rod(0,-.23,0,-.17,.018,.046,col);
  if(id==='daybreak'){
    for(const d of [-1,1]){rod(0,.07,d*.05,.59,.038,.052,steel);rod(d*.05,.59,d*.127,.94,.052,0,col)}
  }else if(id==='reefhook'){
    tube(g,[[0,.06,0,.049],[0,.64,0,.063],[.12,.791,0,.068],[.264,.724,0,.054],[.221,.56,0,.003]],'steel',col,{n:7});
    rod(-.14,.05,-.19,.27,.042,0,brass);
  }else if(id==='inkthorn'){
    rod(0,.06,0,1.08,.058,0,steel);
    for(let i=0;i<5;i++)rod(0,.32+i*.127,(i%2?1:-1)*.105,.18+i*.127,.04,0,col);
  }else if(id==='kilnmaul'){
    rod(0,.06,0,.79,.038,.035,ink);
    rod(-.21,.73,.21,.73,.139,.139,col);
    for(const d of [-1,1])rod(d*.15,.73,d*.235,.73,.155,.154,ink);
    rod(0,.66,0,.8,.056,.055,brass,.125);
  }else if(id==='dewbell'){
    rod(0,.05,0,.69,.03,.028,brass);ring(.806,.166,col);
    rod(0,.937,0,.754,.025,.084,brass);rod(0,.77,0,.706,.039,.01,col);
  }else{
    rod(0,.05,0,.83,.03,.032,steel);ring(.62,.126,col);ring(.8,.087,brass);
    rod(0,.804,0,1.124,.079,0,col);
  }
}
const mfKeys=new WeakMap();
function mfKey(c){
  const a=c.fittings;if(!a||typeof a!=='object')return '';
  if(!mfKeys.has(a))mfKeys.set(a,['',a.ear,a.back,a.tail,a.wear].join('/'));
  return mfKeys.get(a);
}
