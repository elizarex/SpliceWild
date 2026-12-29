/* films: fists. Hands, feet, wires and held breath. Distances: 1 apart is touching. Whoever goes past somebody goes a little to the side (n),
   so the turn to face each other again is a turn and not a pop. */

/* hands locked, whole body behind them, shaking. For every body */
CLIPS.akPush=(p,o,r)=>{const j=Math.sin(r.t*64)*.025,w=Math.sin(r.t*15)*.06;o.eW=1;o.kW=1;o.aR=-1.6+w;o.aL=-1.6-w;o.eR=.3+w;o.eL=.3-w;o.oR=-.1;o.oL=-.1;o.rx=.36+w*.5;o.hx=-.3;o.s=-.2;o.x=j;o.z=.08;o.lA=-.95;o.kA=1.15;o.lB=.9;o.kB=.12;o.jaw=.5;o.face='angry'};HITP.akPush=.1;
/* the pose after a cut: low, arm all the way out, not looking back */
kClip('akAfter',.1,[[0,{s:-.34,rx:.42,ry:.5,hx:-.2,aR:-1.5,eR:0,oR:.9,aL:.8,eL:.3,oL:.4,lA:-1.1,kA:1.4,lB:.95,kB:.1}],[1,{s:-.36,rx:.36,ry:.5,hx:.1,aR:-1.3,eR:0,oR:1,aL:.8,eL:.3,oL:.4,lA:-1.1,kA:1.45,lB:.95,kB:.1}]],'shut');

/* there, before you saw it leave: out at t, in at t1 beside (a,n,y) */
const akWarp=(f,t,t1,a,n,y)=>{f.ev(t,'ghost','A','col').ev(t,'snd','warp').see('A',t+.02,0).at('A',t1,a,n,y,'j').see('A',t1+.01,1).ev(t1+.02,'burst','A',.7,{c:'col',life:.12}).ev(t1+.02,'snd','zip')};
/* the power-up everybody knows: only seen outside Brawl */
const akPromise=(f,end,gap)=>{f.at('A',0,0).at('V',0,gap).act('A',0,'power',end*1000).act('V',0,'stance',900);
  f.ev(0,'dark',.16,'col').ev(.05,'cry','A').ev(0,'title').ev(.32,'snd','power').ev(.34,'ring','A',2.6,{flat:1,c:'col'}).ev(.34,'shake',.2).ev(.34,'dust','A',1.2).ev(.4,'ghost','A').ev(end-.12,'glint','A',1.1,{y:.82}).ev(end-.02,'untitle').ev(end+.1,'light');
  f.shot(0,{at:'A',yaw:52,r:3.2,h:-.4,ly:.1,fov:46,to:{r:2.1,yaw:38}}).shot(end-.26,{at:'A',yaw:62,r:2.1,h:0,ly:.32,fov:34,to:{r:1.75}})};
/* flat on the ground after a flight: crater, one bounce */
const akCrash=(f,t,a,k=1,n=0)=>{f.at('V',t,a,n,0,'i').at('V',t+.13,a+.25,n,.38,'o').at('V',t+.27,a+.45,n,0,'i').act('V',t-.07,'floored',2600,{keep:1}).ev(t,'crater','V',k).ev(t+.27,'dust','V',.7).ev(t+.27,'snd','fall')};

/* ---------- clashes: nobody is winning yet ---------- */
/* once right round each other without either giving a step, and then hands on hands */
FILM('akMillstone',{d:2.3,tag:['clash'],bars:1},f=>{
  f.at('A',0,0).at('A',.3,.05).at('A',.62,.22,.4).at('A',.86,.5,.62).at('A',1.02,.72,.5,.35,'o').at('A',1.16,.92,.2,0,'i').at('A',1.3,1.0,0).at('A',1.52,1.12).at('A',1.66,1.4,0,0,'o').at('A',1.84,1.02,0,0,'i').at('A',2.05,.94).at('A',2.3,1.05);
  f.at('V',0,1).at('V',.3,1.05).at('V',.62,.8,-.4).at('V',.86,.5,-.62).at('V',1.1,.12,-.35).at('V',1.3,0,0).at('V',1.52,.1).at('V',1.66,-.32,0,0,'o').at('V',1.84,.04,0,0,'i').at('V',2.05,-.06).at('V',2.3,.05);
  f.clash(.1,'jab','parryR').clash(.24,'cross','parryL',{w:'V'}).clash(.38,'hook','hook',{k:1.1}).miss(.56,'roundhouse','duck').clash(.72,'elbow','parryR',{w:'V'}).clash(.86,'cross','parryL').miss(1.04,'sweep','flip',{w:'V',vms:400}).clash(1.2,'elbow','elbow').clash(1.34,'jab','parryR',{w:'V'}).clash(1.5,'kick','kick',{ms:320,vms:320,k:1.3});
  f.ev(1.5,'ring','M',1.5);
  f.act('A',1.82,'akPush',560,{keep:1}).act('V',1.82,'akPush',560,{keep:1}).ev(1.84,'clash',{k:1.6,snd:'clang'}).ev(1.84,'ring','M',2.6,{life:.4}).ev(1.84,'flash',.4,60).ev(1.86,'ring','M',2.4,{flat:1,life:.5}).ev(1.86,'dust','A',.6).ev(1.86,'dust','V',.6).ev(1.95,'cry','A').ev(2.05,'shake',.12).ev(2.08,'shards','M',8).ev(2.18,'shake',.14);
  f.shot(0,{yaw:-24,r:2.7,h:.12,fov:40,to:{yaw:-4,r:2.5}}).shot(.48,{yaw:16,r:3.5,h:-.3,ly:.22,fov:42,roll:-5,to:{yaw:-26,roll:4}}).shot(1.12,{yaw:-40,r:2.7,h:.45,fov:42,roll:5,to:{yaw:-10,roll:0}}).shot(1.58,{yaw:-12,r:3.6,h:-.3,ly:.08,fov:44,to:{r:2.8}}).shot(1.84,{yaw:14,r:2.5,h:.02,ly:.06,fov:38,to:{yaw:30,r:2.0,roll:-4}});
  f.slow(1.78,1.84,.4);
});
/* off the ground together, up a stair that is not there; apart; and both with the same idea */
FILM('akTwinKites',{d:2.35,tag:['clash'],bars:1},f=>{
  f.at('A',0,0).at('A',.32,.08).at('A',.72,.0,.22,1.3,'o').at('A',1.0,-.02,.0,1.9,'o').at('A',1.16,-.02,0,1.92).at('A',1.56,-.95,0,0,'i').at('A',1.76,-1.15,0,0,'o').at('A',1.98,-.05,0,0,'i').at('A',2.35,-.12);
  f.at('V',0,1).at('V',.32,1.08).at('V',.72,1.0,-.22,1.3,'o').at('V',1.0,.98,0,1.9,'o').at('V',1.16,.98,0,1.92).at('V',1.56,1.95,0,0,'i').at('V',1.76,2.15,0,0,'o').at('V',1.98,1.05,0,0,'i').at('V',2.35,1.12);
  f.clash(.1,'cross','parryL').clash(.24,'hook','shin',{w:'V'});f.ev(.34,'dust','A',.6).ev(.34,'dust','V',.6).ev(.34,'snd','leap').ev(.34,'ring','M',1.6,{flat:1});
  f.clash(.46,'knee','shin').clash(.58,'elbow','parryR',{w:'V'}).clash(.7,'jab','parryL').miss(.84,'roundhouse','lean',{w:'V'}).clash(.96,'cross','parryR').clash(1.16,'highkick','highkick',{ms:400,vms:400,k:1.5}).ev(1.16,'ring','M',2.4,{life:.4}).ev(1.16,'flash',.35,50);
  f.act('A',1.24,'backflip',340).act('V',1.24,'backflip',340).trail('A',1.2,1.5).trail('V',1.2,1.5,[1,.6,.4]).ev(1.56,'dust','A',.7).ev(1.56,'dust','V',.7).ev(1.56,'snd','fall').act('A',1.58,'stance',200).act('V',1.58,'stance',200);
  f.ev(1.77,'snd','dash').ev(1.77,'lines',.18,0,20).trail('A',1.77,1.96).trail('V',1.77,1.96,[1,.6,.4]).clash(1.98,'cross','cross',{ms:520,vms:520,k:1.8,snd:'clang'}).ev(1.98,'ring','M',3,{life:.45}).ev(1.98,'flash',.6,70).ev(2.0,'ring','M',2.8,{flat:1,life:.5}).ev(2.0,'shake',.25);
  f.shot(0,{yaw:20,r:2.7,h:.05,fov:40,to:{yaw:4}}).shot(.33,{yaw:-22,r:3.2,h:-.55,ly:.1,fov:46,roll:9,to:{yaw:18,h:-.9,roll:-5}}).shot(.92,{yaw:34,r:2.7,h:.25,fov:42,roll:-6,to:{yaw:16,r:2.4}}).shot(1.2,{at:[.5,0,1.5],yaw:-8,r:5.4,h:-.5,fov:50,to:{at:[.5,0,.6],r:4.6}}).shot(1.78,{yaw:-34,r:4.4,h:-.25,ly:.05,fov:44,to:{yaw:-16,r:2.4}}).shot(2.0,{yaw:18,r:2.3,h:.0,ly:.05,fov:40,roll:-5,to:{yaw:26,r:2.0}});
  f.slow(1.08,1.16,.4).slow(1.92,1.98,.35);
});
/* ---------- the lock breaks ---------- */
/* let the last punch go by, and come up under it */
FILM('akOpenGate',{d:1.4,tag:['clashwin'],enter:.06},f=>{
  f.at('A',0,0).at('A',.2,.05,.12).at('A',.34,.2).at('A',.6,.35,0,.35,'o').at('A',.85,.35,0,0,'i').at('A',1.4,.35);
  f.at('V',0,1).at('V',.18,.95).at('V',.34,1.1).at('V',.72,2.2,0,2.1,'o').at('V',1.12,3.6,0,0,'i').at('V',1.22,3.8,0,.25,'o').at('V',1.33,3.95,0,0,'i');
  f.miss(.15,'cross','duck',{w:'V',ms:260,vms:260}).hit(.34,'upper',4,{ms:460,v:'launched',vms:760,dy:.35,up:1}).act('V',.78,'limp',340).trail('V',.36,1.0).ev(.36,'dust','A',.8).ev(1.12,'crater','V',.9).act('V',1.05,'floored',800,{keep:1}).act('A',.86,'stance',700);
  f.shot(0,{yaw:-44,r:2.3,h:.05,fov:40,to:{yaw:-26,r:2.0}}).shot(.3,{yaw:-12,r:2.8,h:-.45,ly:.25,fov:48,roll:6,to:{ly:.5}}).shot(.46,{at:[1.5,0,1.5],yaw:6,r:5.0,h:-.8,fov:54,roll:8,to:{at:[2.4,0,1.3],roll:2}}).shot(1.1,{at:'V',yaw:-52,r:3.4,h:.3,fov:46,to:{r:3.1}});
  f.slow(.24,.34,.4);
});
/* knock the guard aside, all the way round, and through */
FILM('akTurnstile',{d:1.35,tag:['clashwin'],enter:.06},f=>{
  f.at('A',0,0).at('A',.13,.12).at('A',.4,.5).at('A',.7,.9).at('A',1.35,1.0).at('V',0,1).at('V',.13,1.1).at('V',.4,1.48).at('V',1.0,5.3,0,.55,'o').at('V',1.12,5.7,0,0,'i').at('V',1.35,6.2,0,0,'o');
  f.clash(.12,'elbow','hurtH2',{vms:360,k:1.3}).hit(.4,'spinkick',4,{ms:520,v:'tumble',vms:700}).ev(.42,'world',{a:'col',b:'col',sp:2.4,cut:1}).ev(.68,'world',0).trail('V',.42,1.05,'col').ev(1.12,'crater','V',.7).ev(1.14,'dust','V',1).act('V',1.1,'floored',700,{keep:1}).act('A',.78,'stance',700);
  f.shot(0,{yaw:26,r:2.4,h:-.1,ly:.08,fov:40,to:{yaw:4,r:2.2}}).shot(.36,{yaw:-20,r:3.1,h:-.2,ly:.05,fov:48,roll:-8,to:{r:3.6}}).shot(.52,{at:'V',yaw:58,r:3.2,h:.0,fov:54,roll:6,to:{yaw:40,r:3.7}}).shot(.96,{at:'V',yaw:-50,r:3.8,h:.25,fov:48,to:{r:3.4}});
  f.slow(.3,.4,.4);
});

/* ---------- ultimates ---------- */
/* tier 1, for anybody. Three doors: the high one, the low one, and the one through the middle */
FILM('akThreeDoors',{d:4.1,tag:['super'],tier:1,dl:['slam'],hook:.75},f=>{
  akPromise(f,.75,1.6);
  f.at('A',.78,0).at('A',.9,.72,0,0,'i').at('A',1.5,1.1).at('A',1.9,1.5).at('A',2.02,1.6).at('A',2.42,.7,0,0,'o').at('A',2.74,.7).at('A',2.86,1.42,0,0,'i').at('A',3.2,1.95,0,0,'o').at('A',4.1,2.0);
  f.at('V',.9,1.7).at('V',1.5,2.1).at('V',1.9,2.48).at('V',2.02,2.5).at('V',2.2,2.5,0,.75,'o').at('V',2.42,2.45,0,0,'i').at('V',2.86,2.4).at('V',3.3,5.2,0,1.0,'o');
  f.ev(.78,'snd','dash').ev(.78,'lines',.15,0,22).trail('A',.78,.95).act('A',.74,'dash',180);
  f.hit(.94,'elbow',2,{v:'hurtB'}).clash(1.1,'cross','parryL',{w:'V'}).hit(1.24,'hook',2,{v:'hurtH'}).hit(1.4,'knee',2,{v:'hurtB'}).miss(1.6,'hook','duck',{w:'V',ms:260,vms:260}).hit(1.76,'cross',2,{v:'hurtH2'}).hit(2.04,'sweep',3,{v:'tumble',vms:480,ms:420,dy:-.4});
  f.act('A',2.12,'backflip',300).act('V',2.4,'floored',120).act('V',2.5,'getup',360).ev(2.42,'dust','V',.6).ev(2.42,'snd','fall').ev(2.42,'dust','A',.5);
  f.act('A',2.44,'charge',400,{keep:1}).ev(2.42,'dark',.12,'col').ev(2.44,'orb','A',{life:.4,r:.36,fwd:.3,y:.45}).ev(2.7,'glint','A',1.7,{y:.5}).ev(2.76,'snd','dash').trail('A',2.74,2.9,'col');
  f.hit(2.88,'palm',4,{ms:560,v:'launched',vms:520}).ev(2.9,'light').ev(2.9,'world',{a:'col',b:'col',sp:2.6,cut:1}).ev(3.26,'world',0).trail('V',2.9,3.45,'col').ev(2.9,'dust','A',1.2);
  akCrash(f,3.46,5.8,1.2);f.act('A',3.4,'cool',900,{keep:1});
  f.shot(.76,{yaw:-14,r:3.2,h:.0,fov:46,to:{yaw:6,r:2.7}}).shot(1.18,{yaw:30,r:2.4,h:-.25,ly:.08,fov:42,roll:-6,to:{yaw:8,roll:3}}).shot(1.56,{yaw:-36,r:2.5,h:.2,fov:42,to:{yaw:-14}}).shot(1.94,{yaw:10,r:3.2,h:-.4,ly:.05,fov:46,roll:6,to:{r:3.6,roll:0}}).shot(2.42,{at:'A',yaw:58,r:1.9,h:-.12,ly:.02,fov:36,to:{r:1.35,yaw:48}}).shot(2.78,{yaw:-26,r:2.9,h:-.2,fov:48,roll:-6,to:{r:3.2}}).shot(3.0,{at:'V',yaw:44,r:3.4,h:.0,fov:54,roll:8,to:{yaw:26,r:3.8}}).shot(3.44,{at:'V',yaw:-62,r:3.8,h:.35,fov:48,to:{r:3.4}}).shot(3.74,{at:'A',yaw:-52,r:2.7,h:-.3,ly:.12,dx:.35,fov:44,to:{r:3.0}});
  f.slow(1.98,2.04,.4).slow(2.62,2.76,.6).slow(2.82,2.88,.3);
});

/* tier 2, arms and legs. Up the ladder of air, and at the bottom of it one stroke, already finished */
FILM('akFallingLadder',{d:6.8,tag:['super'],tier:2,dl:['slam'],by:['anthro','biped','brute','queen'],hook:.8},f=>{
  akPromise(f,.8,1.7);
  /* hands */
  f.at('A',.82,0).at('A',.94,.8,0,0,'i').at('A',1.5,1.15).at('A',2.0,1.55).at('V',.94,1.8).at('V',1.5,2.15).at('V',2.0,2.55);
  f.act('A',.78,'dash',180).trail('A',.82,1).ev(.82,'snd','dash').ev(.82,'lines',.15,0,22);
  f.miss(.98,'cross','evade').clash(1.12,'hook','parryR',{w:'V'}).hit(1.26,'elbow',2,{v:'hurtB'}).hit(1.4,'jab',2,{v:'hurtH'}).miss(1.58,'highkick','lean',{w:'V',ms:300}).hit(1.74,'knee',2,{v:'hurtB'}).hit(1.9,'hook',2,{v:'hurtH2'});
  f.shot(.8,{yaw:-16,r:3.3,h:.0,fov:46,to:{yaw:4,r:2.7}}).shot(1.2,{yaw:32,r:2.3,h:-.2,ly:.08,fov:42,roll:-6,to:{yaw:6,roll:3}}).shot(1.52,{yaw:-30,r:2.6,h:-.3,ly:.1,fov:44,to:{yaw:-12,r:2.4}});
  /* it jumps for your head; you are not there */
  f.act('V',2.06,'axe',520).at('V',2.12,2.6).at('V',2.32,2.3,-.15,1.15,'o').at('V',2.56,1.9,0,0,'i').act('A',2.1,'slide',420).at('A',2.08,1.55).at('A',2.42,3.0,.22,0,'o').at('A',2.62,2.92).ev(2.1,'snd','whirl').ev(2.12,'dust','A',.6).trail('A',2.1,2.4);
  f.hit(2.72,'upper',3,{ms:460,v:'launched',vms:700}).at('V',2.72,1.92).at('V',3.1,1.7,0,2.4,'o').at('V',3.3,1.7,0,2.6).ev(2.74,'crater','A',.6).trail('V',2.74,3.1);
  f.shot(2.02,{yaw:18,r:3.4,h:-.5,ly:.1,fov:48,roll:5,to:{yaw:-10,roll:-4}}).shot(2.6,{yaw:30,r:2.9,h:-.4,ly:.2,fov:48,to:{ly:.6}}).shot(2.84,{at:'V',yaw:-12,r:4,h:-1.3,fov:52,roll:-10,to:{r:4.4,yaw:4}});
  /* four rungs */
  f.at('A',2.84,2.92).at('A',3.2,2.68,0,2.5,'o').ev(2.86,'dust','A',.8).ev(2.86,'snd','leap').act('A',2.86,'flip',340).trail('A',2.88,3.2);
  f.at('A',3.95,2.3,0,3.35).at('V',3.95,1.3,0,3.4).act('A',3.22,'bike',700);for(let i=0;i<7;i++)f.hit(3.3+i*.1,null,1,{v:['hurtB','hurtH','hurtH2'][i%3],vms:160,dy:[-.1,.2,.05][i%3],stop:.012}).ev(3.3+i*.1,'arc','A',{r:.95,tilt:i%2?.6:-.6,ccw:i%2>0,life:.13});
  f.hit(4.08,'spinkick',2,{ms:360,v:'spun',vms:520}).at('V',4.08,1.3,0,3.4).at('V',4.34,1.1,0,4.0,'o').at('A',4.12,2.3,0,3.4);
  akWarp(f,4.18,4.34,1.95,0,4.7);f.at('A',4.52,2.05,0,4.75).at('A',4.6,1.95,0,4.45);
  f.hit(4.54,'axe',3,{ms:420,v:'limp',vms:400}).at('V',4.54,1.1,0,4.0).at('V',4.78,1.6,0,0,'i').at('V',4.9,1.75,0,.55,'o').at('V',5.04,1.9,0,0,'i').act('V',4.78,'tumble',260).act('V',5.04,'floored',260).ev(4.78,'crater',[1.6,0,0],1.4).ev(4.78,'flash',.5,60).trail('V',4.56,4.78,'col');
  f.shot(3.24,{yaw:-20,r:2.9,h:-.2,fov:44,roll:7,to:{yaw:16,r:2.6,roll:-5}}).shot(3.98,{yaw:26,r:3.3,h:.3,fov:46,roll:-8,to:{yaw:8}}).shot(4.36,{yaw:-22,r:3.3,h:.9,fov:48,roll:8,to:{yaw:-14}}).shot(4.62,{at:[1.4,0,1.5],yaw:26,r:5.6,h:-.5,fov:52,to:{at:[1.3,0,.7],r:4.6}});
  /* the stroke. It goes by, and the world has not noticed yet */
  f.at('A',4.72,1.0,0,3.6).at('A',5.02,-1.3,0,0,'i').act('A',4.66,'backflip',400).act('A',5.04,'charge',620,{keep:1}).ev(5.02,'dust','A',.6).act('V',5.28,'getup',440).ev(5.1,'dark',.2,'col').ev(5.52,'glint','A',1.7,{y:.5});
  f.at('V',5.64,1.9).at('A',5.64,-1.3).at('A',5.72,.95,.2,0,'i').at('A',5.8,3.5,.3,0,'o').at('A',6.8,3.75,.3).trail('A',5.64,5.82,'col').act('A',5.64,'akAfter',1200,{at:.05,keep:1}).rot('A',5.68).rot('A',5.77,PI).rot('A',6.8,PI).ev(5.65,'snd','zip').ev(5.7,'lines',.14,0,30).ev(5.72,'burst','V',1.0,{life:.14}).ev(5.72,'snd','snap').act('V',5.72,'stance',400);
  f.shot(5.04,{at:'A',yaw:44,r:2.0,h:-.12,ly:.04,fov:36,to:{r:1.4,yaw:36}}).shot(5.6,{at:[1.1,0,.5],yaw:-6,r:5.2,h:-.2,fov:48,to:{r:4.8}}).shot(5.84,{at:[2.7,0,.6],yaw:52,r:4.6,h:-.15,fov:46,to:{r:4.1}});
  f.hit(6.14,null,4,{v:'launched',vms:420}).ev(6.14,'light').ev(6.14,'world',{a:'col',b:'col',sp:2.2,cut:1,dir:'back'}).ev(6.42,'world',0).ev(6.14,'arc','V',{r:2.3,tilt:.5,sweep:3,w:.5,life:.3}).at('V',6.14,1.9).at('V',6.36,.9,-.2,1.2,'o');
  f.at('V',6.58,.1,-.2,0,'i').act('V',6.58,'floored',900,{keep:1}).ev(6.58,'crater','V',1);
  f.slow(2.62,2.72,.45).slow(4.46,4.54,.35).slow(5.84,6.12,.7);
});

/* tier 2, for everybody who does it without hands: round and round, in from every side, and then out of the sky */
FILM('akWildOrbit',{d:6.2,tag:['super'],tier:2,dl:['slam'],by:['quad','snake','worm','blob','bird','bug','floater'],hook:.8},f=>{
  akPromise(f,.8,1.8);
  /* the ring closes */
  const C=1.9;f.at('V',.9,C-.1).at('V',1.9,C).at('A',.84,0);
  for(let i=1;i<=16;i++){const u=i/16,a=PI+u*PI*3,r=1.9-u*.85;f.at('A',.84+u*1.02,C+Math.cos(a)*r,-Math.sin(a)*r*1.05,0,'l')}
  f.act('A',.82,'run',1100,{keep:1}).trail('A',.84,1.86,'col').act('V',.95,'guard',900).ev(.86,'snd','dash').ev(1.2,'snd','whirl').ev(1.55,'snd','whirl').ev(1.0,'dust','A',.6).ev(1.3,'dust','A',.6).ev(1.6,'dust','A',.6);
  f.shot(.8,{at:'V',yaw:-20,r:4.6,h:.7,fov:46,to:{yaw:10,r:3.9}}).shot(1.34,{at:'V',yaw:40,r:3.9,h:-.3,ly:.05,fov:48,roll:-6,to:{yaw:12,roll:4}});
  /* now it is on the right (a = 2.95). In, out, through */
  f.hit(1.96,'jab',2,{v:'hurtB'}).hit(2.1,'cross',2,{v:'hurtH'}).at('A',2.12,2.85).at('V',2.12,1.85);
  f.clash(2.28,'hook','parryR',{w:'V'}).at('A',2.32,2.8).at('A',2.44,3.3,0,.3,'o').at('A',2.6,2.35,.7,.45,'i').at('A',2.74,.75,.35,.1,'o').at('V',2.6,1.72).at('V',2.86,1.72);
  f.act('A',2.42,'fly',360).hit(2.58,null,2,{v:'spun',vms:300}).ev(2.56,'arc','A',{r:1.3,tilt:.3}).trail('A',2.44,2.74);
  f.hit(2.88,'sweep',2,{v:'hurtB',ms:340,dy:-.35}).at('A',2.96,.82).hit(3.04,'cross',2,{v:'hurtH2'}).at('V',3.2,1.95).at('A',3.2,.95);
  f.hit(3.3,'upper',3,{ms:440,v:'launched',vms:700}).at('V',3.3,1.95).at('V',3.68,2.4,0,2.7,'o').at('V',3.8,2.42,0,2.75).ev(3.32,'crater','A',.6).trail('V',3.32,3.7).at('A',3.34,1.0);
  f.shot(1.88,{yaw:16,r:2.7,h:-.1,fov:42,to:{yaw:-6,r:2.5}}).shot(2.4,{yaw:-26,r:3.3,h:.25,fov:46,roll:6,to:{yaw:4,roll:-4}}).shot(2.82,{yaw:-34,r:2.6,h:-.3,ly:.08,fov:44,to:{yaw:-14}}).shot(3.24,{yaw:18,r:3.0,h:-.4,ly:.1,fov:50,to:{ly:.5}}).shot(3.44,{at:'V',yaw:-8,r:4,h:-1.3,fov:52,roll:9,to:{r:4.4}});
  /* pinball */
  akWarp(f,3.46,3.72,3.45,0,2.9);f.hit(3.84,'spinkick',2,{ms:300,v:'tumble',vms:300}).at('A',3.92,3.35,0,2.85).at('V',3.84,2.42,0,2.75).at('V',4.06,.9,.2,3.3,'o');
  akWarp(f,3.94,4.06,-.1,.2,3.3);f.hit(4.16,'highkick',2,{ms:300,v:'spun',vms:320}).at('A',4.24,0,.2,3.3).at('V',4.16,.9,.2,3.3).at('V',4.4,2.6,0,3.9,'o');
  akWarp(f,4.26,4.4,3.6,0,4.0);f.hit(4.5,'upper',2,{ms:300,v:'limp',vms:900}).at('A',4.58,3.5,0,4.0).at('V',4.5,2.6,0,3.9).at('V',4.74,2.4,0,4.5,'o');
  f.shot(3.74,{yaw:-20,r:3.7,h:.2,fov:50,roll:-9,ease:'i',to:{yaw:-6,at:'V'}}).shot(4.07,{yaw:22,r:3.7,h:-.3,fov:50,roll:9,ease:'i',to:{yaw:8,at:'V'}}).shot(4.41,{yaw:-14,r:3.7,h:-.7,fov:50,roll:-6,ease:'i',to:{yaw:0,at:'V'}});
  /* the breath at the top, and the way down with somebody underneath */
  akWarp(f,4.6,4.8,2.55,0,6.4);f.at('A',5.12,2.55,0,6.6).act('A',4.8,'charge',320,{keep:1}).ev(4.8,'dark',.1,'col').ev(4.82,'orb','A',{life:.34,r:.55,fwd:0,y:.5}).ev(5.0,'glint','A',2,{y:.6}).ev(4.86,'cry','A').at('V',5.12,2.4,0,4.3);
  f.shot(4.78,{at:'A',yaw:32,r:2.7,h:-.5,ly:.05,fov:42,to:{r:1.8}});
  f.act('A',5.12,'dive',420,{at:.2,keep:1}).at('A',5.22,2.45,0,5.1,'i').at('V',5.22,2.4,0,4.2).at('A',5.44,2.4,0,.75,'l').at('V',5.44,2.4,0,0,'l').act('V',5.2,'launched',300).trail('A',5.12,5.44,'col').trail('V',5.22,5.44).ev(5.13,'snd','dash').ev(5.22,'clash',{k:1.6}).ev(5.2,'world',{a:'col',b:'col',dir:'up',sp:3,cut:1}).ev(5.16,'lines',.28,86,26);
  f.shot(5.13,{yaw:-10,r:4.3,h:.4,fov:54,roll:10,to:{r:3.7}}).shot(5.4,{at:[2.1,0,.95],yaw:24,r:5.0,h:-.2,fov:54,to:{r:5.6}});
  f.hit(5.45,null,4,{v:'floored',ms:300,vms:1000}).ev(5.45,'world',0).ev(5.45,'light').ev(5.46,'crater',[2.4,0,0],2.1).ev(5.47,'ring',[2.4,0,0],5,{flat:1,c:'col',life:.6}).act('V',5.46,'floored',1200,{keep:1});
  f.at('A',5.5,2.4,0,.75).at('A',5.72,1.4,.15,1.35,'o').at('A',5.92,.7,.2,0,'i').act('A',5.48,'backflip',440).ev(5.92,'dust','A',.6).act('A',5.93,'taunt',600).ev(5.94,'cry','A');
  f.shot(5.78,{at:[1.5,.1,.6],yaw:-34,r:4.8,h:-.2,ly:.05,fov:46,to:{r:4.2}});
  f.slow(3.22,3.3,.45).slow(4.94,5.12,.55);
});

/* tier 3. The long road: hands, over, under, the whole sky, one breath, one blow */
FILM('akLongRoad',{d:10.8,tag:['super'],tier:3,dl:['slam'],hook:.85},f=>{
  akPromise(f,.85,1.8);
  /* 1. two masters */
  f.at('A',.86,0).at('A',.98,.9,0,0,'i').at('A',1.5,1.2).at('A',1.96,1.5).at('V',.98,1.9).at('V',1.5,2.2).at('V',1.96,2.5).act('A',.83,'dash',170).trail('A',.86,1.02).ev(.86,'snd','dash').ev(.86,'lines',.15,0,22);
  f.clash(1.0,'jab','parryR').clash(1.13,'cross','parryL').clash(1.26,'hook','parryL',{w:'V'}).hit(1.4,'knee',2,{v:'hurtB'}).miss(1.56,'highkick','duck',{w:'V',ms:280,vms:280}).hit(1.7,'elbow',2,{v:'hurtH'}).clash(1.85,'cross','shin',{w:'V'});
  f.shot(.84,{yaw:-18,r:3.3,h:.0,fov:46,to:{yaw:2,r:2.7}}).shot(1.22,{yaw:30,r:2.3,h:-.18,ly:.06,fov:42,roll:-5,to:{yaw:8,roll:3}}).shot(1.62,{yaw:-34,r:2.5,h:.15,fov:42,to:{yaw:-16}});
  /* over */
  f.at('A',2.02,1.5).at('A',2.24,2.4,.3,1.85,'o').at('A',2.48,3.5,.1,0,'i').act('A',2.0,'flip',480).ev(2.02,'snd','leap').ev(2.02,'dust','A',.6).trail('A',2.02,2.46).at('V',2.48,2.5).miss(2.2,'upper','stance',{w:'V',ms:300}).ev(2.48,'dust','A',.5);
  f.clash(2.62,'spinkick','guard',{w:'V',ms:340,vms:300,k:1.2}).clash(2.78,'cross','parryR').hit(2.92,'palm',2,{v:'hurtB'}).at('V',2.92,2.5).at('V',3.06,2.3).at('A',2.92,3.5).at('A',3.06,3.35);
  f.shot(2.0,{yaw:12,r:3.8,h:-.5,ly:.1,fov:48,roll:5,to:{yaw:-12,roll:-5}}).shot(2.54,{yaw:28,r:2.6,h:.1,fov:42,to:{yaw:10,r:2.4}});
  /* under */
  f.act('V',3.04,'axe',480).at('V',3.28,2.7,-.15,1.15,'o').at('V',3.5,3.2,0,0,'i').act('A',3.08,'slide',400).at('A',3.4,2.0,.22,0,'o').at('A',3.56,2.2).trail('A',3.08,3.4).ev(3.08,'snd','whirl').ev(3.1,'dust','A',.6);
  f.hit(3.66,'upper',3,{ms:460,v:'launched',vms:520}).at('V',3.66,3.2).at('V',4.02,3.4,0,3.0,'o').at('V',4.12,3.4,0,3.1).at('A',3.7,2.25).ev(3.68,'crater','A',.7).trail('V',3.68,4.0);
  f.shot(3.02,{yaw:-14,r:3.4,h:-.45,ly:.08,fov:48,roll:-5,to:{yaw:14,roll:4}}).shot(3.54,{yaw:-26,r:2.9,h:-.4,ly:.15,fov:50,to:{ly:.5}}).shot(3.8,{at:'V',yaw:10,r:4.2,h:-1.4,fov:52,roll:10,to:{r:4.6}});
  /* 2. the whole sky */
  akWarp(f,3.82,4.04,4.4,0,3.2);f.hit(4.16,'spinkick',2,{ms:320,v:'tumble',vms:300}).at('A',4.24,4.3,0,3.15).at('V',4.16,3.4,0,3.1).at('V',4.42,1.1,.3,3.7,'o');
  akWarp(f,4.26,4.42,.1,.3,3.7);f.hit(4.54,'highkick',2,{ms:320,v:'spun',vms:320}).at('A',4.62,.2,.3,3.7).at('V',4.54,1.1,.3,3.7).at('V',4.8,3.7,-.3,4.4,'o');
  akWarp(f,4.64,4.8,4.7,-.3,4.4);f.hit(4.92,'elbow',2,{ms:300,v:'hurtB'}).at('A',5.0,4.6,-.3,4.4).at('V',4.92,3.7,-.3,4.4).at('V',5.02,3.6,-.2,4.45);
  f.at('A',5.72,3.5,0,5.1).at('V',5.72,2.5,0,5.1);f.storm(5.06,5.68,9,1).hit(5.84,'hook',2,{v:'spun',vms:460}).at('V',5.84,2.5,0,5.1).at('V',6.1,2.1,0,5.8,'o').at('A',5.92,3.45,0,5.1);
  akWarp(f,5.94,6.08,3.0,0,6.5);f.hit(6.3,'axe',3,{ms:460,v:'limp',vms:300}).at('A',6.3,3.05,0,6.45).at('A',6.38,2.95,0,6.2).at('V',6.3,2.1,0,5.85).at('V',6.58,2.5,0,0,'i').at('V',6.7,2.6,0,.6,'o').at('V',6.86,2.7,0,0,'i').trail('V',6.32,6.58,'col').act('V',6.58,'tumble',280).act('V',6.86,'floored',400).ev(6.58,'crater',[2.5,0,0],1.7).ev(6.58,'flash',.6,60);
  f.shot(4.06,{yaw:-20,r:3.7,h:.2,fov:50,roll:-9,ease:'i',to:{yaw:-6,at:'V'}}).shot(4.43,{yaw:24,r:3.7,h:-.3,fov:50,roll:9,ease:'i',to:{yaw:8,at:'V'}}).shot(4.81,{yaw:-28,r:2.7,h:.15,fov:44,roll:-5,to:{yaw:-10}}).shot(5.2,{at:'V',yaw:-46,r:2.4,h:-.2,fov:46,roll:5,to:{yaw:-28,r:2.7}}).shot(5.6,{yaw:20,r:3.4,h:-.5,fov:50,roll:-8,to:{yaw:4,r:3.8}}).shot(6.1,{yaw:-20,r:3.4,h:.9,fov:48,roll:8,to:{yaw:-12}}).shot(6.4,{at:[2.1,0,1.9],yaw:28,r:6.2,h:-.8,fov:54,to:{at:[1.9,0,.8],r:5.0}});
  f.at('A',6.46,2.4,0,5.6).at('A',6.92,-.8,0,0,'i').act('A',6.4,'backflip',540).ev(6.92,'dust','A',.8).ev(6.92,'snd','fall').act('A',6.94,'stance',700,{keep:1});
  /* 3. it gets up again. of course it does */
  f.act('V',7.06,'getup',520).at('V',7.06,2.7).at('V',7.6,2.7).act('V',7.58,'stance',240).ev(7.3,'cry','V');
  f.shot(6.94,{at:[.9,0,.7],yaw:-52,r:6.0,h:-.1,fov:44,to:{yaw:-42,r:5.3}});
  f.act('A',7.62,'dash',330).act('V',7.62,'dash',240).at('A',7.62,-.8).at('V',7.62,2.7).at('A',7.94,.85,0,0,'i').at('V',7.94,1.85,0,0,'i').trail('A',7.62,7.94,'col').trail('V',7.62,7.92,[1,.6,.4]).ev(7.62,'snd','dash').ev(7.64,'lines',.26,0,24);
  f.miss(8.0,'cross','duck',{w:'V',ms:420,vms:340}).at('A',8.0,.85).at('V',8.0,1.85).at('V',8.84,1.85).at('A',8.84,.9);
  f.shot(7.6,{yaw:6,r:5.0,h:-.2,fov:52,to:{r:2.7},ease:'i'}).shot(7.96,{yaw:-30,r:2.4,h:-.2,ly:.02,fov:42,roll:-6,to:{r:2.1}});
  /* one breath */
  f.act('A',8.16,'charge',700,{keep:1}).act('V',8.18,'hurtH',900,{at:.1}).ev(8.14,'dark',.12,'col').ev(8.16,'snd','charge').ev(8.2,'orb','A',{life:.64,r:.34,fwd:.25,y:.42}).ev(8.66,'glint','A',2.2,{y:.5});
  f.shot(8.16,{at:'A',yaw:56,r:2.0,h:-.05,ly:.1,fov:34,to:{r:1.6,yaw:48,ly:-.1}}).shot(8.5,{yaw:-8,r:3.0,h:-.25,fov:38,to:{r:2.7}});
  /* one blow */
  f.hit(8.86,'palm',4,{ms:700,v:'launched',vms:900,stop:.26}).ev(8.86,'light').ev(8.88,'world',{a:'col',b:'col',sp:3,cut:1}).ev(8.9,'ring','M',6,{along:1,c:'col',life:.6}).ev(8.94,'ring','M',4,{along:1,life:.5}).ev(8.9,'crater','A',1.3).ev(8.9,'lines',.7,3,24).ev(8.9,'cry','A');
  f.at('A',8.9,1.0).at('A',9.2,1.4,0,0,'o').at('A',10.8,1.4).at('V',8.86,1.85).at('V',9.6,6.0,0,1.35,'o').trail('V',8.88,9.8,'col');
  f.shot(8.86,{yaw:-22,r:3.2,h:-.25,fov:50,roll:-7,to:{r:3.7,yaw:-12}}).shot(9.12,{at:'V',yaw:26,r:3.3,h:.0,fov:56,roll:9,to:{yaw:10,r:3.6}}).shot(9.52,{at:'V',yaw:-54,r:4.4,h:.1,ly:.1,fov:50,to:{r:3.8}});
  f.ev(9.6,'world',0);akCrash(f,9.84,6.5,1.9);f.ev(9.84,'flash',.5,70);
  f.act('A',9.5,'cool',1500,{keep:1}).shot(10.1,{at:'A',yaw:-54,r:2.5,h:-.3,ly:.14,dx:.35,fov:44,to:{r:3.1,yaw:-48}});
  f.slow(3.56,3.66,.45).slow(6.2,6.3,.4).slow(8.3,8.62,.7).slow(8.8,8.86,.25);
});
