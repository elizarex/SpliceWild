// Monster sparring study. Contact frames at 60 Hz, alternating sides and bent-arm targets.
const rsBeats=[[40,0,1,0,'block'],[58,0,-1,1,'duck'],[74,1,1,2,'counter'],[126,1,-1,0,'weave'],[144,1,1,1,'block'],[165,1,-1,3,'heavy'],[218,0,-1,1,'block'],[237,0,1,0,'weave'],[258,1,-1,3,'counter']];
const rsV=(x,y,z)=>new THREE.Vector3(x,y,z);
function rsSolve(a,target,pole){
  const [b,c]=a.userData.j;
  const line=target.clone().sub(a.position),A=b.position.length(),B=c.position.length();
  const d=Math.min(A+B-.0001,Math.max(Math.abs(A-B)+.001,line.length()));
  line.normalize();
  const along=(A*A-B*B+d*d)/(2*d);
  const bend=pole.addScaledVector(line,-line.dot(pole)).normalize();
  const mid=line.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,A*A-along*along)));
  a.quaternion.setFromUnitVectors(b.position.clone().normalize(),mid.clone().normalize());
  const end=line.multiplyScalar(d).sub(mid).applyQuaternion(a.quaternion.clone().invert());
  b.quaternion.setFromUnitVectors(c.position.clone().normalize(),end.normalize());
  c.quaternion.copy(a.quaternion).multiply(b.quaternion).invert();
}
function rsActor(m,i){
  const r=m.userData.rig,I=r.inner,legs=[...r.legA,...r.legB];
  const hip=legs[0].position.y,H=r.head.position.y,side=i?-1:1;
  I.scale.setScalar(r.n);
  m.rotation.y=side*1.28;
  if(m.userData.aura)m.userData.aura.visible=false;
  m.scale.setScalar(1/(r.n*H));
  const sockets=legs.map(a=>a.position.clone());
  const soles=legs.map(a=>{const foot=a.userData.j[1];foot.geometry.computeBoundingBox();return -foot.geometry.boundingBox.min.y});
  return (f)=>{
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    const wave=(v,a,b,c)=>ease((v-a)/(b-a))*(1-ease((v-b)/(c-b)));
    let reach=0,twist=0,fold=.11,tilt=0,hit=0,head=0,load=.066,roll=0;
    let guard=0,dip=0,slip=0,follow=0;
    const punches=[0,0],height=[0,0],hooks=[0,0];
    for(const [frame,who,hand,kind,def] of rsBeats){
      const t=f-frame,w=[3,5,6,8][kind],u=t<0?t:Math.max(0,t-w);
      if(who===i){
        const big=i===1&&kind>=2;
        const p=wave(u,big?-13:-10,0,big?18:12), wind=wave(t,big?-23:-14,big?-12:-7,0);
        if(big){
          load+=.055*wind+.028*p;
          twist+=hand*(.38*wind-.18*p);
          fold+=.23*wind+.08*p;reach-=.068*wind;
          follow+=wave(u,0,6,20);
        }
        const arm=hand===1?1:0;
        punches[arm]+=p;height[arm]+=p*[.08,.04,-.22,.12][kind];hooks[arm]+=p*(kind===3?1:0);
        twist-=hand*(.73*p-.43*wind);fold+=.19*p-.15*wind;
        reach+=.15*p-.067*wind;load+=.066*wind+(kind===2?.095*p:0);
        tilt-=hand*.14*p;
      }else{
        if(def==='block'){
          guard+=wave(t,-11,-1,13);reach-=.054*wave(u,0,4,12);load+=.07*wave(u,0,4,13);continue;
        }
        if(def==='duck'||def==='weave'){
          const avoid=wave(t,-12,-1,14);
          dip+=avoid*(def==='duck'?1:.59);slip+=avoid*hand;
          twist-=hand*.38*avoid;tilt+=hand*.38*avoid;continue;
        }
        const shock=ease((t+1)/2)*(1-ease(u/8)),back=wave(u,0,6,kind===3?27:15);
        const a=kind===3?1.5:kind===0?.61:.9;
        hit+=shock;head+=a*(shock*.45+wave(u,1,7,18));
        fold+=(kind===2?.58:-.39)*a*back;reach-=.13*a*back;
        twist-=hand*.52*a*back;tilt+=hand*.24*back;
        load+=.067*wave(u,3,10,23);roll+=hand*back;
      }
    }

    load+=.105*dip+.04*guard;
    fold+=.53*dip+.12*guard+.14*follow;
    reach+=-.09*dip+.035*follow;
    const shift=(a,b,c,d)=>ease((f-a)/(b-a))-ease((f-c)/(d-c));
    const feet=[shift(15,29,88,99)+shift(106,118,183,194)+shift(201,216,288,302),
      shift(6,19,83,94)+shift(100,111,177,188)+shift(192,205,280,294)];
    const avg=(feet[0]+feet[1])/2;
    m.position.x=side*(-.87+.32*avg+reach*.62);
    load=Math.min(load,.174);
    const bounce=.018*Math.sin(f*.17+i*2);
    I.rotation.set(fold,twist,tilt,'YXZ');
    const pivot=rsV(0,hip,0).applyEuler(I.rotation);
    // Lock each ankle in stage space through the contact. Lower pelvis to respect reach.
    const inv=I.quaternion.clone().invert(), hipPivot=rsV(0,hip,0);
    let heightY=hip-load+bounce;
    const anchors=legs.map((a,j)=>{
      const foot=feet[j],delta=.32*(foot-avg)-reach*.62;
      const target=rsV(side*delta*H,0,0).applyQuaternion(m.quaternion.clone().invert());
      target.add(rsV(sockets[j].x,soles[j]+.079*Math.sin(Math.PI*foot),(j===0?-.116:.116)*H));
      const off=target.clone().sub(sockets[j]),length=a.userData.j.reduce((n,joint)=>n+joint.position.length(),0);
      heightY=Math.min(heightY,target.y+hip-sockets[j].y+Math.sqrt(Math.max(0,length*length-.0001-off.x**2-off.z**2)));
      return target;
    });
    I.position.copy(rsV(0,heightY,0).sub(pivot).multiplyScalar(r.n));
    r.head.scale.setScalar(.86);r.head.rotation.set(-.58*dip-.55*head-.46*fold,.1-.58*twist,.23*roll);
    r.face(hit>.35?'hurt':'normal');
    for(const [j,a] of legs.entries()){
      a.position.copy(sockets[j]).sub(hipPivot).applyQuaternion(inv).add(hipPivot);
      const target=anchors[j].clone().sub(I.position.clone().divideScalar(r.n)).applyQuaternion(inv);
      rsSolve(a,target,rsV(sockets[j].x*.7,0,1).applyQuaternion(inv));
      const [knee,ankle]=a.userData.j;
      ankle.quaternion.copy(I.quaternion).multiply(a.quaternion).multiply(knee.quaternion).invert();
    }
    I.updateMatrix();m.updateMatrix();
    for(const [j,a] of legs.entries()){
      const [k,ankle]=a.userData.j;
      const point=ankle.position.clone().applyQuaternion(k.quaternion).add(k.position).applyQuaternion(a.quaternion).add(a.position).applyMatrix4(I.matrix).applyMatrix4(m.matrix);
      const expected=anchors[j].clone().multiplyScalar(r.n).applyMatrix4(m.matrix);
      const error=point.distanceTo(expected);
      if(feet[j]===0||feet[j]===1)window.rsGround=Math.max(window.rsGround||0,error);
      if(error>(window.rsError||0))window.rsWorst=[f,i,j,feet[j]];
      if(!Number.isFinite(error))throw Error('Invalid ankle');
      window.rsError=Math.max(window.rsError||0,error);
    }
    for(const [j,a] of [r.armR,r.armL].entries()){
      const p=punches[j],s=j?1:-1;
      const goal=rsV(s*(.16-.14*p+.12*hooks[j]),a.position.y-.087+.09*p+height[j]-.07*hit,.255+.42*p);
      goal.y+=guard*.21-.09*dip;
      goal.x+=slip*.08;
      goal.z+=guard*.10;
      goal.sub(rsV(0,hip,0)).applyQuaternion(I.quaternion.clone().invert()).add(rsV(0,hip,0));
      rsSolve(a,goal,rsV(s*(.46+hooks[j]),-1,.1));
      const wrist=a.userData.j[1];
      wrist.rotation.x-=1.25;
    }
    for(const tail of r.tails)tail.rotation.y=.4*Math.sin(f*.13)-.58*twist;
  };
}
