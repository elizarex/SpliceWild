// Ten existing actions, three lines each. Local limb rotations in radians.
// Each contact: name, striking side, spine (pitch/yaw/lean), upper arm,
// arm opening, elbow bend, thigh, knee, leg opening, pelvis load, follow-through.
// Contact is aligned with the first active simulation frame of the parent attack.
const mtLines={
  l1:[
    ['Needle jab',1,.12,.38,-.07,-1.54,.07,.08,-.38,.42,.08,.05,.14],
    ['Slip straight',-1,.27,.57,.34,-1.43,.19,.13,-.62,.85,.24,.13,.24],
    ['Checking palm',1,-.11,.18,-.19,-1.23,.31,.38,-.81,1.04,.14,.04,.09]],
  l2:[
    ['Drive cross',-1,.24,.78,.09,-1.68,.08,.07,-.18,.36,.13,.11,.38],
    ['Rib shovel',1,.49,.65,.27,-.78,.39,.68,-.71,1.06,.35,.16,.31],
    ['Collar elbow',-1,.18,.97,-.16,-1.52,.84,1.96,-.42,.71,.18,.1,.45]],
  l3:[
    ['Pivot hook',1,.13,1.03,-.21,-1.26,.98,1.08,-.31,.5,.27,.09,.58],
    ['Inside reap',-1,.36,.73,.34,-1.76,.63,.92,-.66,.15,.54,.2,.43],
    ['Snap heel',1,-.28,.34,-.23,-.48,.57,1.02,-1.82,.13,.31,.08,.19]],
  h:[
    ['Hammer fist',-1,.61,.54,-.14,-1.28,.24,.15,-.65,.84,.18,.18,.51],
    ['Turning backfist',1,.22,1.34,.29,-1.3,1.22,.21,-.28,.74,.38,.12,.73],
    ['Side thrust',-1,-.57,.96,-.42,-.23,1.12,.54,-1.56,.09,.98,.14,.32]],
  launch:[
    ['Rising corkscrew',1,-.31,.85,-.15,-2.41,.2,.63,-.61,.56,.09,.21,.55],
    ['Spring knee',-1,-.12,.42,.19,-1.12,.52,1.68,-2.19,1.89,.17,.14,.25],
    ['Crescent lift',1,-.49,.69,.36,-.65,.78,.86,-2.41,.18,.84,.11,.67]],
  rush:[
    ['Shoulder ram',-1,.66,.75,-.18,-.42,.36,1.97,-.75,1.08,.22,.14,.48],
    ['Skating sweep',1,.74,.93,.45,-.62,1.21,.39,-1.08,.1,.74,.26,.71],
    ['Passing elbow',1,.39,1.1,-.32,-1.86,.59,2.03,-.88,.9,.26,.12,.49]],
  a1:[
    ['Air spear',1,.36,.52,-.13,-1.7,.12,.04,-1.21,1.48,.23,.04,.28],
    ['Scissor check',-1,-.27,.67,.16,-.94,.54,.93,-1.77,.17,.36,.05,.37],
    ['Cloud hook',1,.16,1.02,-.46,-1.59,.87,1.19,-1.38,1.82,.47,.03,.48]],
  a2:[
    ['Chase knee',-1,.09,.56,-.12,-1.46,.25,1.36,-2.32,1.96,.27,.06,.35],
    ['Wheel kick',1,-.29,1.19,.52,-.25,1.14,.24,-1.99,.25,1.03,.09,.82],
    ['Sky upper',-1,-.52,.76,.14,-2.64,.22,.36,-.79,1.42,.14,.06,.29]],
  a3:[
    ['Split kick',1,-.39,.62,-.39,-.32,1.02,.54,-2.08,.12,.67,.04,.5],
    ['Flying forearm',-1,.62,1.05,.13,-1.69,.72,1.42,-.72,1.09,.34,.09,.67],
    ['Outside heel',1,-.51,1.19,-.61,-.16,.94,.27,-1.54,.35,1.27,.03,.74]],
  spike:[
    ['Double axe',1,.96,.07,.04,-1.01,.15,.14,-1.36,1.49,.08,.17,.58],
    ['Diving stomp',-1,-.21,.32,.24,-2.27,.57,.54,-.19,.04,.18,.06,.44],
    ['Downward elbow',1,.87,.92,-.46,-1.13,.72,2.03,-1.15,1.76,.44,.2,.63]]
};
(()=>{
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function build(action,line){
    const [name,side,pitch,yaw,lean,arm,open,elbow,leg,knee,spread,load,carry]=line;
    const a=BW_ATK[action],contact=Math.max(.15,a.u*.92/(a.hv?.47:.29));
    const id='mt'+name.replaceAll(' ','');
    const kick=leg< -1.5||name==='Inside reap'||name==='Skating sweep'||name==='Diving stomp';
    const R=side>0,lead=R?'aR':'aL',other=R?'aL':'aR';
    const headHigh=name==='Double axe'||name==='Hammer fist';
    HITP[id]=contact;
    CLIPS[id]=(t,p)=>{
      const u=(t-contact)/(1-contact),wind=ease(t/(contact*.44))*(1-ease((t/contact-.44)/.56));
      const hit=ease((t/contact-.25)/.75)*(1-ease((u-.08)/.79));
      const follow=ease(u/.24)*(1-ease((u-.24)/.76))*carry;
      const guard=ease(t/.13)*(1-ease((t-.67)/.33));
      const delay=ease((t/contact-.46)/.54)*(1-ease((u-.13)/.73));
      // Keep the thigh raised while the shin folds back, then settle the hip.
      // The guard hand comes home before the shoulders finish turning.
      const planted=kick&&!a.air;
      const fold=planted?ease((u-.05)/.31)*(1-ease((u-.36)/.48)):0;
      const brace=planted?ease(t/contact)*(1-ease(u/.72)):0;
      const recoil=!kick&&!headHigh?ease((u-.03)/.27)*(1-ease((u-.3)/.46)):0;
      const reach=kick?.08:.34;
      p.spineX=pitch*.32*hit+.09*wind+.1*follow;
      p.spineY=side*(yaw*.31*hit-.23*wind+.14*follow);
      p.spineZ=.35*lean*hit;
      p[R?'shoulderR':'shoulderL']=reach*hit-.16*wind;
      p[R?'shoulderL':'shoulderR']=-.18*hit;
      p[R?'wristR':'wristL']=(name==='Checking palm'?.63:-.17)*delay;
      p.gripR=p.gripL=guard*.48;
      p[R?'gripR':'gripL']=name==='Checking palm'?0:Math.min(1,wind*.6+delay);
      p[R?'footA':'footB']=kick?(name==='Diving stomp'?.31:-.4)*delay:.12*wind;
      p[R?'toeA':'toeB']=kick?.25*delay:.17*wind;
      p[R?'toeB':'toeA']=-.22*hit;
      p.rx+=pitch*.68*hit+.14*wind+follow*.06;
      p.ry+=side*(yaw*.69*hit-.34*wind+follow*.23);
      p.rz+=lean*.65*hit-side*.14*wind;
      p.hip+=side*(.63*wind-.55*hit+.34*follow);
      p.hx-=pitch*.57*delay;p.hy-=side*yaw*.55*delay;
      p.s-=load*wind+follow*.075+.035*brace;
      p.rz-=side*.09*brace;
      // The support knee takes the load before the striking leg opens.
      const plant=planted?ease(t/(contact*.55))*(1-ease((u-.28)/.54)):0;
      p[R?'footB':'footA']=-.11*brace-.08*plant;
      p.s-=.045*plant;
      p[R?'toeB':'toeA']-=.09*plant;
      p.z+=hit*(kick?.09:.14)-wind*.07;
      p[lead]+=arm*(hit-.28*recoil)+(headHigh?-2.62:.48)*wind+follow*.38;
      p[other]+=name==='Double axe'?arm*hit-2.62*wind:-1.02*guard+.42*hit;
      p[R?'oR':'oL']+=open*hit+.31*wind;
      p[R?'oL':'oR']+=.29*guard+.44*follow;
      p[R?'eR':'eL']=1.49+(elbow-1.49)*delay+.22*recoil;
      p[R?'eL':'eR']=name==='Double axe'?.25:1.28;
      p.eW=guard;
      p[R?'lA':'lB']+=leg*hit-(kick?.99:.32)*wind;
      p[R?'lB':'lA']+=a.air?(name==='Split kick'?1.23:.54)*hit:-.23*wind+.12*hit;
      p[R?'kA':'kB']=1.42+(knee-1.42)*delay+Math.max(0,1.42-knee)*.66*fold;
      p[R?'kB':'kA']=a.air?.83:.24+.53*wind+.16*brace+.13*plant;
      p[R?'oA':'oB']+=spread*hit;p.kW=guard;
      p.tail+=side*(.74*wind-.87*delay);p.wing+=.41*guard;p.jaw+=.47*hit;
    };
    return id;
  }
  const choices=Object.fromEntries(Object.entries(mtLines).map(([n,lines])=>[n,lines.map(line=>build(n,line))]));
  // A sweep and a high hook can share a combo slot, but not a dodge.
  const lanes={mtInsidereap:'low',mtSkatingsweep:'low',mtCollarelbow:'high',mtPassingelbow:'high',
    mtRibshovel:'low',mtSidethrust:'straight',mtSnapheel:'straight'};
  const attack=bwAttack;
  bwAttack=function(f){
    const before=f.atk,result=attack.apply(this,arguments);
    if(f.atk&&f.atk!==before){
      const lane=lanes[rigOf(f.s)?.clip?.n];
      if(lane)f.atk.lane=lane;
    }
    return result;
  };
  const old=bwStyle;
  bwStyle=function(s,n){
    const normal=old(s,n),list=choices[n];
    if(!list||auMoves.get(normal)?.length)return normal;
    const r=rigOf(s);
    if(!r?.armL||!r.armR||r.armWings||r.low4||r.coiled||!r.legA.length||!r.legB.length)return normal;
    const f=BW.f[s],d=bwFace(f,BW.f[1-s]);
    const across=f.in.mx*Math.cos(d)-f.in.mz*Math.sin(d);
    const index=across<-.35?1:across>.35?2:0;
    return list[index];
  };
})();
