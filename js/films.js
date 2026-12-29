/* The films themselves: three to begin with. The rest live in their own files.
   Every one is original choreography; read stunt.js and kata.js for the vocabulary. */

/* a throw: hands on, hip in, over the shoulder, and a second one before it has landed properly */
FILM('hipWheel',{d:2.75,tag:['throw'],by:['anthro','biped','brute','queen'],max:1.7,name:'HIP WHEEL'},f=>{
  f.at('A',0,.1).at('A',.3,.42).at('A',.95,.5).at('A',1.2,.5).at('A',1.42,.95).at('A',2.0,1.55).at('A',2.75,1.2);
  f.at('V',0,1).at('V',.3,.98).at('V',.5,.9,0,.3).at('V',.72,.5,0,1.35).at('V',.98,-.2,0,.05,'i').at('V',1.12,-.25,0,.5,'o').at('V',1.3,.0,0,.95).at('V',1.5,.6,0,1.15).at('V',1.95,2.5,0,.0,'i').at('V',2.2,3.0,0,.18,'o').at('V',2.36,3.2).at('V',2.75,3.5);
  f.act('A',0,'grab',420).act('A',.3,'shoulder',760).act('A',1.02,'stance',160).hit(1.5,'spinkick',3,{v:'tumble',vms:520,ms:520}).act('A',2.05,'cool',700);
  f.act('V',0,'held',560).act('V',.52,'limp',520).act('V',1.0,'floored',140).act('V',1.14,'launched',360).act('V',1.98,'floored',800,{keep:1});
  f.ev(.06,'snd','snap').ev(.32,'snd','whirl').ev(.98,'hit',3,{r:'floored',ms:160,w:3}).ev(.98,'crater','V',.8).ev(1.98,'crater','V',.6).ev(1.98,'snd','fall').ev(.4,'ghost','V').ev(.6,'ghost','V').ev(.78,'ghost','V');
  f.trail('V',1.5,1.95);
  f.shot(0,{yaw:-28,r:2.9,h:.25,fov:38,to:{yaw:-8,r:2.6}}).shot(.34,{yaw:12,r:3.4,h:-.35,ly:.25,fov:46,roll:-5,to:{yaw:42,roll:7}}).shot(.98,{at:'V',yaw:62,r:2.6,h:-.4,fov:48,to:{r:2.9}}).shot(1.3,{yaw:-14,r:3.3,h:.0,fov:42,to:{yaw:-30}}).shot(1.52,{at:'V',yaw:-64,r:3.4,h:.35,fov:50,roll:8,to:{yaw:-74,r:4.2,roll:2}}).shot(2.05,{at:'A',yaw:36,r:2.5,h:-.3,ly:.16,fov:40,to:{r:2.3}});
  f.slow(.66,.84,.5).slow(1.42,1.5,.45);
});

/* two people trying the same thing at the same time. Whoever wants it more finishes it (brawlfu.js decides) */
FILM('clashA',{d:1.95,tag:['clash'],bars:1},f=>{
  f.at('A',0,0).at('A',.5,.08).at('A',1.1,-.12).at('A',1.6,.05).at('V',0,1).at('V',.5,1.1).at('V',1.1,.9).at('V',1.6,1.02);
  f.clash(.12,'jab','parryR').clash(.28,'cross','parryL').clash(.45,'jab','shin',{w:'V'}).clash(.6,'highkick','duck',{ms:300}).clash(.8,'cross','parryL',{w:'V'}).miss(.98,'spinkick','lean',{w:'V'}).clash(1.18,'elbow','parryR').clash(1.32,'hook','parryL').clash(1.46,'knee','shin',{w:'V'}).clash(1.68,'palm','palm',{ms:360,vms:360,k:1.5});
  f.ev(1.68,'ring','M',2.4,{life:.4}).ev(1.68,'flash',.6,70).ev(1.7,'snd','clang');
  f.shot(0,{yaw:-20,r:2.7,h:.1,fov:40,to:{yaw:24}}).shot(.78,{yaw:30,r:2.4,h:-.35,ly:.15,roll:-6,to:{yaw:4,roll:4}}).shot(1.36,{yaw:-42,r:2.5,h:.25,fov:38,to:{yaw:-14,r:2.1}});
  f.slow(1.62,1.72,.3);
});

/* the long one: hands, a launch, a chase, a slam, and then the light */
FILM('novaRoad',{d:8.2,hook:.84,tag:['super'],tier:2,dl:['beam','bolt'],name:''},f=>{
  /* 1. the promise */
  f.at('A',0,0).at('V',0,1.6).act('A',0,'power',900).act('V',0,'guard',500);
  f.ev(0,'dark',.16,'col').ev(.05,'cry','A').ev(0,'title').ev(.36,'snd','power').ev(.36,'ring','A',2.6,{flat:1,c:'col'}).ev(.36,'shake',.2).ev(.36,'dust','A',1.3).ev(.4,'ghost','A').ev(.55,'ghost','A').ev(.84,'untitle').ev(.7,'glint','A',1.2,{y:.8});
  f.shot(0,{at:'A',yaw:58,r:3.4,h:-.45,ly:.1,fov:46,to:{r:2.0,yaw:44}}).shot(.62,{at:'A',yaw:70,r:1.25,h:.02,ly:.3,fov:30,to:{r:1.05}});
  /* 2. there before you saw it leave */
  f.at('A',.86,0).at('A',.98,.92,0,0,'i').at('A',1.6,1.35).at('A',2.1,1.75).at('V',.98,1.7).at('V',1.6,2.25).at('V',2.1,2.6).trail('A',.86,1.0,'col').act('A',.84,'dash',160).ev(.86,'lines',.16,0,24).ev(.86,'snd','dash').ev(.98,'light');
  f.hit(1.0,'elbow',2,{v:'hurtB'}).hit(1.2,'jab',2,{v:'hurtH'}).hit(1.36,'cross',2,{v:'hurtH2'}).hit(1.54,'knee',2,{v:'hurtB'}).hit(1.72,'hook',2,{v:'hurtH'});f.storm(1.86,2.26,7,1);
  f.shot(.86,{yaw:-10,r:3.6,h:.0,fov:46,to:{yaw:8,r:3.0}}).shot(1.34,{yaw:26,r:2.4,h:-.2,fov:42,roll:-6,to:{yaw:-6,roll:4}}).shot(1.84,{at:'V',yaw:-64,r:1.9,h:.2,ly:.1,fov:44,to:{r:1.6,yaw:-72}});
  /* 3. up */
  f.hit(2.48,'upper',3,{v:'launched',vms:900,ms:460}).at('V',2.48,2.65).at('V',3.0,2.9,0,3.6,'o').at('V',3.3,3.0,0,3.75).trail('V',2.5,3.0);
  f.ev(2.5,'crater','A',.7);f.shot(2.4,{yaw:-24,r:3.0,h:-.45,ly:.1,fov:50,to:{ly:.5}}).shot(2.62,{at:'V',yaw:14,r:4.0,h:-1.6,fov:52,roll:10,to:{r:4.6}});
  f.at('A',2.62,1.9).at('A',2.7,1.9,0,.1).see('A',2.72,0).ev(2.72,'snd','warp').ev(2.72,'ghost','A').see('A',3.06,1).at('A',3.05,3.1,0,4.7,'j').at('A',3.3,3.05,0,4.5).act('A',3.04,'slam',560,{at:.05}).ev(3.06,'burst','A',1.1,{c:'col'}).ev(3.05,'snd','zip');
  /* 4. down */
  f.hit(3.36,null,3,{v:'limp',vms:400}).ev(3.34,'arc','A',{r:1.4,tilt:1.5}).at('V',3.36,3.0,0,3.6).at('V',3.58,3.5,0,0,'i').at('V',3.72,3.7,0,.7,'o').at('V',3.95,4.0,0,0,'i').at('V',4.5,4.1).rot('V',4.6,0);
  f.act('V',3.58,'floored',300).act('V',3.7,'tumble',300).act('V',3.95,'floored',700,{keep:1}).act('V',4.62,'getup',1300);f.ev(3.58,'crater',[3.5,0,0],1.4).ev(3.58,'flash',.7,60);
  f.shot(3.05,{at:'A',yaw:-30,r:2.7,h:.8,fov:46,roll:-8}).shot(3.4,{at:[3.6,0,.5],yaw:50,r:3.6,h:-.25,fov:50,to:{r:3.2}});
  f.at('A',3.4,3.05,0,4.4).at('A',3.9,.6,0,2.2).at('A',4.2,0,0,0,'i').act('A',3.44,'backflip',700).act('A',4.2,'gather',200).act('A',4.24,'charge',1900,{keep:1}).ev(4.2,'dust','A',.8);
  /* 5. the light */
  f.ev(4.3,'dark',.1,'col').ev(4.3,'orb','A',{life:1.95,r:.62,fwd:.1,y:.42}).ev(4.35,'snd','charge').ev(5.0,'snd','gain').ev(4.4,'cry','A').at('V',4.6,4.1).at('V',5.9,4.1);
  f.shot(4.14,{at:'A',yaw:-140,r:2.6,h:.35,fov:44,to:{yaw:-118,r:2.2}}).shot(4.95,{at:'V',yaw:120,r:2.5,h:-.35,ly:.1,fov:40,to:{r:2.2}}).shot(5.45,{at:'A',yaw:36,r:1.7,h:-.1,ly:-.02,fov:36,roll:-6,to:{r:1.15,roll:0}});
  f.ev(5.9,'glint','A',2.4,{y:.45}).ev(6.14,'flash',1,170).act('A',6.12,'fire',1700).ev(6.16,'world',{a:'col',b:'col',sp:2.6,cut:1}).ev(6.16,'beam','A','V',{w:1.15,life:1.5,far:26}).ev(6.16,'light').ev(6.2,'lines',1.3,4,20);
  f.at('V',6.2,4.1).at('V',7.5,7.4,0,.8,'l').act('V',6.2,'launched',1500);for(let i=0;i<7;i++)f.ev(6.26+i*.16,'hit',i%3?1:2,{r:i?0:'launched',ms:1400,stop:.0,snd:i%2?'hit2':'hit'});
  f.shot(6.14,{at:'A',yaw:-150,r:3.0,h:.5,fov:56,to:{r:3.5}}).shot(6.6,{at:[2.4,0,.8],yaw:-8,r:6.4,h:-.3,fov:54,roll:7,to:{yaw:4,r:5.8,roll:11}}).shot(7.12,{at:'V',yaw:118,r:3.0,h:.1,fov:56,to:{r:2.6}});
  f.ev(7.44,'hit',4,{r:'tumble',ms:700}).ev(7.44,'crater','V',1.7).ev(7.5,'world',0).at('V',7.95,8.2,0,0,'i').act('V',7.94,'floored',900,{keep:1}).act('A',7.5,'cool',900);
  f.shot(7.62,{at:'A',yaw:150,r:2.7,h:-.35,ly:.15,fov:44,to:{r:2.9}});
  f.slow(2.4,2.5,.4).slow(3.26,3.36,.35).slow(5.86,6.12,.55);
});
