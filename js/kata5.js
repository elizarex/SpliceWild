/* The late half of the night's bestiary: everything that needs the fight engine to exist first.
   Roles for the six new bodies, Brawl handling for the three new weapon families, the four new effects, looks for the ruder moves, chips and lessons. */
/* ---------- roles: each new body belongs to a family and keeps its own tricks ---------- */
{const F={boxaroo:'anthro',angler:'quad',stagbones:'quad',bagpipe:'bird',accordion:'quad',tripod:'quad',bombshell:'queen',empress:'queen',amazon:'queen'},H=ROLES.anthro;Object.assign(K_FAM,F);for(const t in F)ROLES[t]={...ROLES[F[t]]};
Object.assign(ROLES.boxaroo,{kick:'kick',knee:'kick',sweep:'tailwhip',spinkick:'tailwhip',roundhouse:'kick',taunt:'flexing'});
Object.assign(ROLES.angler,{sweep:'spin',roundhouse:'slam',spinkick:'slam',highkick:'slam',flurry:'bite',bike:'bite',upper:'headbutt'});
Object.assign(ROLES.stagbones,{upper:'headbutt',launch:'headbutt',kick:'kick',knee:'kick',sweep:'kick',roundhouse:'kick',spinkick:'kick'});
Object.assign(ROLES.bagpipe,{hammer:'slam',slam:'slam',launch:'headbutt',shoulder:'slam'});
Object.assign(ROLES.accordion,{sweep:'coil',roundhouse:'coil',spinkick:'coil',shoulder:'headbutt'});
Object.assign(ROLES.tripod,{jab:'kick',cross:'kick',palm:'kick',knee:'kick',kick:'kick',axe:H.axe||'slam',sweep:'spin',roundhouse:'spin',spinkick:'spin',bite:'headbutt'})}
/* ---------- Brawl: how the new families handle ---------- */
Object.assign(BW_ARM,{flail:[1.24,1.36,.95],fan:[.76,.84,.15]});Object.assign(BW_GUN,{sprayer:[.11,.046,.17,3.3]});
{const o=bwArm;bwArm=(s,id)=>{const r=o(s,id);if(SWORDS[id]&&SWORDS[id].fam==='sprayer'&&BW)BW.f[s].uses=42;return r}}
{const o=armVolley;armVolley=async(s,m,ms,q)=>{const w=armOf(s);if(w&&w.fam==='sprayer'){for(let i=1;i<4;i++)setTimeout(()=>B&&snd('gas'),i*110)}return o(s,m,ms,q)}}
/* ---------- the four new effects. The old rules run first; then we look at how it went ---------- */
{const P=Battle.prototype,oe=P.e,ou=P.useMove,oa=P.ai,OWN=new Set(['bet','share','repo','wipe']);
P.e=function(k,o={}){if(this.bzw){if(k==='fail')this.bzw.no=1;if(k==='attack'&&(o.miss||o.plant))this.bzw.no=1;if(k==='impact')this.bzw.hit=1;if(k==='msg'&&o.s==='The combo breaks off early.')this.bzw.short=1}return oe.call(this,k,o)};
P.useMove=function*(side,m,opt={}){
  if(!m.fx.some(f=>OWN.has(f[0])))return yield*ou.call(this,side,m,opt);
  const A=this.a(side),D=this.a(1-side),alive=A.c.hp>0&&D.c.hp>0,w=this.bzw={};yield*ou.call(this,side,m,opt);this.bzw=null;if(!alive||w.no||opt.echo||m.p>0&&(!w.hit||w.short)||A.c.hp<=0)return;
  for(const[k,v]of m.fx){
    if(k==='bet'){if(this.rng.chance(.6)){this.msg('Heads!');this.stage(side,'atk',3)}else{this.msg('Tails.');const n=Math.min(maxHp(A.c)*.12,A.c.hp-1);if(n>=1)this.hurt(side,n,'recoil');this.msg(`${nameOf(A.c)} falls off the table.`);this.stage(side,'atk',1)}}
    if(k==='share'&&D.c.hp>0){const a=A.c.hp/maxHp(A.c),d=D.c.hp/maxHp(D.c),g=Math.min(.24,(d-a)*v/200);if(g>.01){this.msg('What is yours is mine. What is mine is also yours.');this.hurt(1-side,Math.min(maxHp(D.c)*g,D.c.hp-1),'seed');this.heal(side,maxHp(A.c)*g)}else this.msg('There is nothing worth sharing.')}
    if(k==='repo'&&D.c.hp>0){let n=0;for(const s of['atk','def','spd'])if(D.st[s]>0){const q=D.st[s];n+=q;this.stage(1-side,s,-q);this.stage(side,s,q)}if(D.shield){n++;A.shield=Math.max(A.shield,D.shield);D.shield=0;this.e('shield',{side:1-side,left:0});this.e('shield',{side,left:A.shield})}this.msg(n?`${nameOf(A.c)} has the paperwork. That is all ${nameOf(A.c)}'s now.`:'There is nothing to repossess. Embarrassing.')}
    if(k==='wipe'){const was=[A,D].some(b=>['atk','def','spd'].some(s=>b.st[s]))||this.wx;/* its own raise on the same move comes after the wipe */const own=m.fx.find(f=>f[0]==='defUp');for(const b of[A,D])b.st={atk:0,def:0,spd:0};if(own)A.st.def=Math.min(3,own[1]);if(this.wx){this.wx=null;this.e('weather',{k:null})}if(was)this.msg('Nobody is listening any more. Everything goes back to normal.')}
  }};
P.ai=function(side=1){const b=oa.call(this,side),A=this.a(side),D=this.a(1-side);if(b.a!=='guard'&&this.rng.chance(.7))return b;
  const i=A.c.mv.findIndex(m=>costOf(A,m)<=A.en&&m.fx.some(([k])=>k==='share'&&D.c.hp/maxHp(D.c)-A.c.hp/maxHp(A.c)>.35||k==='repo'&&(D.st.atk+D.st.def+D.st.spd>1||D.shield)||k==='bet'&&A.st.atk<1&&A.c.hp>maxHp(A.c)*.6));return i>=0?{a:'move',i}:b}}
/* ---------- lessons for everybody, and a world that rolls exactly as it did yesterday ---------- */
{const o=gainXp;gainXp=(c,x)=>{bzTeach(c);return o(c,x)}}
{const o=makeWorld;makeWorld=(...a)=>bzOld(()=>o(...a))}
/* ---------- looks ---------- */
{const o=SPK.finale;let sofa=null;SPK.finale=(look,at,type,k=1)=>{
  if(look==='bz_stink'){SPK.put('puff',at,1.7,'Grass',{len:1.5});SPK.put('cloud',{x:at.x,y:1.5,z:at.z},1.7,'Grass',{len:1.3,wait:.06});for(let i=0;i<(isStill.matches?4:22);i++){const r=i*2.4;arena.smk.add({x:at.x+Math.cos(r)*.3,y:.3+(i%5)*.2,z:at.z+Math.sin(r)*.3,vx:Math.cos(r)*1.3,vy:.5+(i%3)*.3,vz:Math.sin(r)*1.1,life:1.3,size:.5,grow:.9,cell:'smoke',col:i%3?[.62,.9,.3]:[.85,.95,.45],a:.8})}snd('blat');SPK.chips(at,14,type,1);return}
  if(look==='bz_paper'){SPK.put('bolt',{x:at.x,y:1.1,z:at.z},1.6,type,{len:1.4});SPK.put('ring',at,1.7,type,{wait:.1});for(let i=0;i<(isStill.matches?5:40);i++){const r=i*2.4,q=1+Math.random()*2.6;arena.sol.add({x:at.x,y:at.y+.3,z:at.z,vx:Math.cos(r)*q,vy:2.4+Math.random()*3,vz:Math.sin(r)*q,g:4.2,life:1.5,size:.26,cell:'paper',col:i%7?[1,.99,.95]:[1,.9,.55],spin:(Math.random()-.5)*14,rot:r})}snd('fade');return}
  if(look==='bz_stool'||look==='bz_sofa'){const S_=look==='bz_sofa';o('comet',at,type,k);const g=bzProp(S_?'sofa':'stool');SPK.put('puff',at,1.3,'smoke',{wait:.1});if(!isStill.matches)for(let n=0;n<(S_?1:3);n++){const m=new THREE.Mesh(g,plainMat),r=n*2.1+.6;m.scale.setScalar(S_?.95:.8);stage.scene.add(m);tween(S_?950:760,q=>{m.position.set(at.x+Math.cos(r)*q*(S_?1.1:2.1),Math.max(.05,at.y+.2+Math.sin(q*3.14)*(S_?1.7:1.3)-q*at.y),at.z+Math.sin(r)*q*(S_?.8:1.5));m.rotation.set(q*(S_?5.4:9),q*3+n,q*4)},1).then(()=>{stage.scene.remove(m)})}for(let i=0;i<12;i++){const r=i*2.4;arena.sol.add({x:at.x,y:at.y+.2,z:at.z,vx:Math.cos(r)*2.6,vy:2+(i%3),vz:Math.sin(r)*2,g:7,life:.8,size:.18,cell:S_?'puff':'board',col:S_?[1,.98,.92]:[.6,.38,.2],spin:10})}snd(S_?'smash':'clonk');return}
  return o(look,at,type,k)}}
const bzProps={};
function bzProp(k){if(bzProps[k])return bzProps[k];const g=new Geo();g.at(0,0,0);if(k==='sofa'){const c=[.62,.2,.26],d=[.5,.14,.2];g.box(-.5,-.2,-.2,.5,.0,.24,'fabric',c,{back:1});g.box(-.5,-.05,-.26,.5,.34,-.1,'fabric',d,{back:1});for(const s of[-1,1]){g.box(Math.min(s*.48,s*.62),-.2,-.26,Math.max(s*.48,s*.62),.14,.25,'fabric',d,{back:1});g.box(Math.min(s*.02,s*.46),.0,-.1,Math.max(s*.02,s*.46),.08,.22,'fabric',mulc(c,1.2),{back:1});for(const z of[-.18,.18])g.limb([s*.52,-.2,z],[s*.52,-.3,z],.03,.02,'board',[.4,.25,.14],{n:6,cap:1})}g.ellipsoid(.22,.17,.02,.14,.12,.07,'fabric',[1,.82,.35],{seg:10,ring:6})}
  else{g.limb([0,.28,0],[0,.34,0],.2,.2,'board',[.7,.46,.26],{n:14,cap:1});for(let i=0;i<4;i++){const a=i/4*6.283+.78,s=Math.sin(a),c=Math.cos(a);g.limb([s*.13,.28,c*.13],[s*.21,-.3,c*.21],.026,.022,'board',[.55,.34,.18],{n:6,cap:1})}g.limb([-.17,-.05,0],[.17,-.05,0],.015,.015,'board',[.55,.34,.18],{n:5})}return bzProps[k]=g.build()}
/* the new four-legged ones can be ridden, like anybody else with a flat enough back */
if(typeof RIDE!=='undefined')RIDE.push('stagbones','accordion','boxaroo');
/* a line in the save so that nobody trusts a stranger's file: the lesson mark is a mark and nothing else */
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);for(const c of[...d.party,...d.box])if(c.bzl!==undefined)c.bzl=1;return d}}
