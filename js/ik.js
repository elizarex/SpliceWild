/* Legs that stand on the ground, and weight that arrives a moment later. Prefix ik.
   Each leg with a knee is solved backwards from its foot: the foot stays where it stands (or steps where the walk says), and hip and knee find their own way there.
   In the air, in a kick and on the floor the old hand-made pose takes over again.
   Soft bodies (bellies, big behinds, jowls, blobs) hang on one spring each; the shader moves every point by as much as it is soft. */
const ikV=()=>new THREE.Vector3(),[ikT,ikC0,ikC1,ikP0,ikP1,ikK,ikU,ikX,ikY,ikZ]=Array.from({length:10},ikV),[ikQ1,ikQ2,ikQ3,ikQ4,ikQ5,ikQ6]=Array.from({length:6},()=>new THREE.Quaternion()),ikM=new THREE.Matrix4(),ikI=new THREE.Matrix4();
/* the turn that takes one direction with its knee side to another */
const ikBase=(d,p,out)=>{ikY.copy(d);ikZ.copy(p).addScaledVector(d,-p.dot(d));if(ikZ.lengthSq()<1e-8)ikZ.set(0,0,1).addScaledVector(d,-d.z);ikZ.normalize();ikX.crossVectors(ikY,ikZ);return out.setFromRotationMatrix(ikM.makeBasis(ikX,ikY,ikZ))};
function ikLeg(R,L,a,dt){
  const m=L.m,j=m.userData.j,o0=L.o0,o1=L.o1,flat=1-smooth(.85,1.25,Math.abs(a)),w=R.ikW*flat;const v=dt?(a-(L.pa??a))/dt:L.v||0;L.pa=a;L.v=v;if(w<.01)return;
  const lift=clamp(-v*.016,0,.17)*L.len*2,n=R.n,I=R.inner;ikT.set(L.rest.x*n,(L.rest.y+lift)*n,(L.rest.z-Math.sin(a)*L.len*.92)*n).applyMatrix4(ikI).sub(m.position);
  let d=ikT.length();const A=L.a,B=L.b;d=clamp(d,Math.abs(A-B)+.004,(A+B)*.998);ikC1.copy(ikT).normalize();ikQ1.setFromUnitVectors(L.c0,ikC1);ikP1.copy(L.p0).applyQuaternion(ikQ1);
  const x=(A*A-B*B+d*d)/(2*d),h=Math.sqrt(Math.max(0,A*A-x*x));ikK.copy(ikC1).multiplyScalar(x).addScaledVector(ikP1,h);
  ikU.copy(ikK).normalize();ikBase(ikU,ikP1,ikQ2).multiply(L.bu);ikU.copy(ikC1).multiplyScalar(d).sub(ikK).normalize();ikBase(ikU,ikP1,ikQ3).multiply(L.bl);
  ikQ4.copy(ikQ2).invert().multiply(ikQ3);m.quaternion.slerp(ikQ2,w);j[0].quaternion.slerp(ikQ4,w);if(j[1]){ikQ5.copy(I.quaternion).invert();ikQ6.setFromAxisAngle(ikX.set(1,0,0),clamp(-v*.05,-.25,.55));ikQ5.multiply(ikQ6);ikQ6.copy(ikQ3).invert().multiply(ikQ5);j[1].quaternion.slerp(ikQ6,w)}
}
function ikSetup(R,b,by){
  if(R.hover||R.person)return;const L=[];for(const q of b.geo){if(!/^leg/.test(q.k)||!q.kids.length)continue;const m=by[q.k],j=m.userData.j;if(!j||!j.length)continue;const o0=j[0].position.clone(),o1=j[1]?j[1].position.clone():q.tip?ikV().set(...q.tip).sub(o0):null;if(!o1||o0.length()<.03||o1.length()<.03)continue;
    const c0=o0.clone().add(o1),p0=o0.clone();c0.normalize();p0.addScaledVector(c0,-o0.dot(c0));if(p0.length()<.006)p0.set(0,0,1).addScaledVector(c0,-c0.z);p0.normalize();const a=o0.length(),B=o1.length(),u0=o0.clone().normalize(),l0=o1.clone().normalize();
    let low=0;{let y=q.pv[1];const P=q.g.attributes.position;for(let i=0;i<P.count;i++)low=Math.min(low,y+P.getY(i));for(const e of q.kids){y+=e.o[1];const K=e.g.attributes.position;for(let i=0;i<K.count;i++)low=Math.min(low,y+K.getY(i))}const B=q.g.userData.bone,D=q.g.userData.done;if(B){low=0;const by_=[q.pv[1]];for(const e of q.kids)by_.push(by_[by_.length-1]+e.o[1]);for(let i=0;i<P.count;i++)low=Math.min(low,by_[B[i]]+P.getY(i))}}
    L.push({m,o0,o1,a,b:B,len:a+B,c0,p0,rest:m.position.clone().add(o0).add(o1).add(ikX.set(0,-low,0)),bu:ikBase(u0,p0,new THREE.Quaternion()).invert(),bl:ikBase(l0,p0,new THREE.Quaternion()).invert(),A:R.legA.includes(m)})}
  if(L.length)R.ik=L}
/* ---------- the spring ---------- */
const ikSoft={badonk:[.95,'hips'],vixen:[.55,'hips'],bombshell:[.6,'hips'],amazon:[.95,'hips'],blob:[.8,'all'],toad:[.75,'belly'],hippo:[.6,'belly'],kaiju:[.6,'belly'],barrel:[.45,'belly'],noodle:[.55,'belly'],walkfish:[.6,'belly'],puffball:[.7,'all'],loaf:[.6,'belly'],slug:[.7,'all'],larva:[.6,'all'],jelly:[.7,'all'],floater:[.55,'all'],biped:[.4,'belly'],finny:[.35,'belly'],hulk:[.18,'belly'],brute:[.3,'belly'],shroom:[.5,'belly'],bagpipe:[.7,'belly'],jar:[0,'belly']};
function ikSoften(b){
  if(b.soft!=null)return;b.soft=0;const S=ikSoft[b.f.torso],J=b.f.head==='jowl'||b.f.head==='gulp',give=(g,f)=>{const P=g.attributes.position,A=new Float32Array(P.count);if(f)for(let i=0;i<A.length;i++)A[i]=clamp01(f(P.getX(i),P.getY(i),P.getZ(i)));g.setAttribute('soft',new THREE.BufferAttribute(A,1))};
  for(const q of b.geo){let f=null;const P=q.g.attributes.position;if(S&&S[0]&&(q.k===(S[1]==='hips'?'hips':'body')||S[1]==='all'&&/^seg/.test(q.k))){const B=[1e9,1e9,-1e9,-1e9];for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);B[0]=Math.min(B[0],y);B[1]=Math.min(B[1],z);B[2]=Math.max(B[2],y);B[3]=Math.max(B[3],z)}const h=B[2]-B[0]||1,d=B[3]-B[1]||1,k=S[0];
      if(S[1]==='hips')f=(x,y,z)=>k*smooth(.62,.12,(z-B[1])/d)*smooth(1,.62,(y-B[0])/h);else if(S[1]==='all')f=(x,y)=>k*smooth(.05,.75,(y-B[0])/h);else f=(x,y,z)=>k*smooth(.45,.9,(z-B[1])/d)*smooth(0,.25,(y-B[0])/h)*smooth(.95,.55,(y-B[0])/h)}
    if(J&&(q.k==='head'||q.k==='jaw')){const o=q.k==='jaw';f=(x,y,z)=>.55*(o?1:smooth(.24,.02,y))*smooth(.05,.3,z)*(o?1:smooth(.02,.12,Math.abs(x)))}
    if(f)b.soft=1;give(q.g,f);for(const e of q.kids)give(e.g,null)}}
{const o=monBuild;monBuild=c=>{const m=o(c);if(m.an&&m.soft==null){if(monParts.last)for(const q of m.geo){const p=monParts.last[q.k];if(p&&p.g.tip&&p.net)q.tip=p.g.tip.map((v,i)=>v-p.pv[i])}ikSoften(m)}return m}}
{const o=monModel;monModel=c=>{const g=o(c),u=g.userData;try{const b=monBuild(c),by={};let i=0;g.children[0].children.forEach(m=>{});const names=b.geo.map(q=>q.k),kids=[];(function walk(h){for(const m of h.children)if(m.userData.j){kids.push(m)}for(const m of h.children)walk(m)})(g.children[0]);for(const q of b.geo)for(const m of kids)if(m.geometry===q.g)by[q.k]=m;ikSetup(u.rig,b,by);u.rig.hull=ikHull(b);if(b.soft&&u.jig)u.rig.jig=u.jig;u.rig.tick(.02,0,true)}catch(e){console.warn('ik',e)}return g}}
/* nobody goes through the floor: the outermost points of the body are kept above it, whichever way up it is */
function ikHull(b){if(b.hull)return b.hull;const D=[],H=[];for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.39996;D.push([Math.cos(a)*r,y,Math.sin(a)*r]);H.push([-1e9,null])}const eat=(g,o)=>{const P=g.attributes.position.array;for(let i=0;i<P.length;i+=9){const x=P[i]+o[0],y=P[i+1]+o[1],z=P[i+2]+o[2];for(let k=0;k<34;k++){const d=D[k],s=x*d[0]+y*d[1]+z*d[2];if(s>H[k][0]){H[k][0]=s;H[k][1]=[x,y,z]}}}};
  /* not the tail: a long one would hold a whole body up in the air */for(const q of b.geo){if(q.k==='tail')continue;eat(q.g,q.pv);let o=q.pv.slice();for(const e of q.kids){o=o.map((v,i)=>v+e.o[i]);eat(e.g,o)}}return b.hull=[...new Set(H.map(h=>h[1]).filter(Boolean))]}
{const o=Rig.prototype.apply;Rig.prototype.apply=function(q,t,L){
  if(this.ik)for(const l of this.ik){l.m.rotation.set(0,0,0);for(const j of l.m.userData.j)j.rotation.set(0,0,0)}
  const fish=this.gait==='fish'||(this.gait==='trot'||this.gait==='plod')&&!!this.ik&&this.ik.length>3,down=this.clip&&this.clip.n==='ko'&&fish?smooth(.1,.75,(this.t-this.clip.s)/this.clip.d):0;if(down){q.rx*=1-down*.9;q.rz=q.rz*(1-down)+1.5*down;q.long*=1-down*.7;q.y*=1-down}
  o.call(this,q,t,L);const dt=this.bdt||0;
  /* on its back: the tail goes with the legs, and not straight down through the floor */
  if(this.tails&&q.rx<-.3){const f=Math.max(-1.5,q.rx+.3)*1.2;for(const m of this.tails)m.rotation.x+=f}
  if(this.hull){this.inner.updateMatrix();const e=this.inner.matrix.elements;let lo=1e9;for(const p of this.hull){const y=e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13];if(y<lo)lo=y}const up=Math.max(0,-.03-lo);this.up=up>(this.up||0)?up:(this.up||0)+(up-(this.up||0))*Math.min(1,dt*14||1);if(this.up>.001)this.inner.position.y+=this.up}
  if(this.ik){const w=(1-smooth(.1,.3,q.y))*(1-smooth(.55,1,Math.max(Math.abs(q.rx),Math.abs(q.rz))));this.ikW=this.ikW==null?w:this.ikW+(w-this.ikW)*Math.min(1,dt*16||1);if(this.ikW>.01){this.inner.updateMatrix();ikI.copy(this.inner.matrix).invert();const u=this.skirts&&this.skirts[0]?.3:1;for(const l of this.ik)ikLeg(this,l,(l.A?q.lA:q.lB)*u,dt)}}
  if(this.jig&&dt){const p=this.inner.position,s=this.jg=this.jg||{x:0,y:0,z:0,vx:0,vy:0,vz:0,px:p.x,py:p.y,pz:p.z,ry:q.ry,s:q.s,ax:0,ay:0,az:0},ux=(p.x-s.px+(q.ry-s.ry)*.22)/dt,uy=(p.y-s.py+(q.s-s.s)*.5)/dt,uz=(p.z-s.pz)/dt,still=isStill.matches?.15:1;s.px=p.x;s.py=p.y;s.pz=p.z;s.ry=q.ry;s.s=q.s;
    for(const[k,u]of[['x',ux],['y',uy],['z',uz]]){const du=clamp(u-s['a'+k],-3,3);s['a'+k]=u;s['v'+k]+=-du*.55-(s[k]*230+s['v'+k]*7.5)*dt;s[k]=clamp(s[k]+s['v'+k]*dt,-.075,.075)}this.jig.value.set(s.x,s.y,s.z).multiplyScalar(still)}}}
