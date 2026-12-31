/* Brawl as a film. Styles for the hands and feet, blows that look like blows, a camera with an opinion, clashes, chases,
   and films for throws, catches and specials. brawl.js keeps the rules; this is how it feels. */
document.head.append(el('style','#battle.cine #cmd{opacity:0!important;pointer-events:none;transition:opacity .12s}'));
document.head.append(el('style','#battle.bwf .plate{zoom:.68;opacity:.92}#battle.bwf #cmd{background:none!important;padding-bottom:6px!important}#battle.bwf .bwh{gap:4px}#battle.bwf .bwh .dbr{opacity:.8;font-size:12px}#battle.bwf .keys{font-size:11px;opacity:.7}'));
/* forearm, other forearm, shin, a duck, a lean: nobody blocks the same way twice */
function bwParried(v,s,heavy,at){const f=BW.f[v];f.gAct=performance.now();f.blk=(f.blk||0)+1;f.blkT=.8;const k=BW.f[v].blk;act(v,roleOf(v,heavy?'guard':['parryR','parryL','shin','parryR','parryL','guard'][k%6]),heavy?380:230,{at:.12});snd('block');if(k%2)snd('clang');fxBurst(at,heavy?.5:.28,[.8,.92,1],.1);fxShards(at,axes(s).n,heavy?12:6,{col:[.8,.9,1]});SPK.guard(at,heavy);kickCam(axes(s).u,heavy?.1:.04);if(heavy)fxRing(at,1.3,[.8,.9,1],{life:.25})}
/* into the edge of the arena and off it again */
function bwWallHit(f){const a=Math.atan2(f.x,f.z),at={x:f.x,y:f.y+topOf(f.s)*.5,z:f.z};const back=clamp(Math.hypot(f.vx,f.vz)*.6,3.4,5);f.vx=-Math.sin(a)*back;f.vz=-Math.cos(a)*back;f.vy=Math.max(f.vy,4.9);f.stun=Math.max(f.stun,.5);act(f.s,roleOf(f.s,'wall'),340,{});snd('smash');snd('thud');fxRing(at,2.4,WHITE,{dir:[Math.sin(a),Math.cos(a)],life:.4});fxShards(at,[-Math.sin(a),-Math.cos(a)],20,{});dustWall(f.x,f.z,1.1,0);BW.stop=.06;if(!isStill.matches)arena.shake=.22;bwHurt(f.s,bwUnit(1-f.s)*.06);if(BW.t-(BW.wlT||0)>4){BW.wlT=BW.t;BW.slow={t:.14,r:.55}}}
/* ---------- which blow it is this time ---------- */
const BW_STYLE={l1:['jab','jab','elbow'],l2:['cross','hook','cross'],l3:['highkick','knee','sweep','kick'],h:['spinkick','palm','axe','roundhouse'],launch:['upper','handstand'],a1:['kick','jab'],a2:['cross','hook'],a3:['highkick','spinkick'],spike:['hammer','axe'],rush:['fly','knee','fly']};
function bwStyle(s,n){const L=BW_STYLE[n];if(!L)return null;const f=BW.f[s],t=torsoOf(s);if(!ROLES[t])return null;f.sty=f.sty||{};let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===f.sty[n])i=(i+1)%L.length;f.sty[n]=i;return roleOf(s,L[i])}
/* ---------- the blow ---------- */
function bwReact(v,s,a,heavy,ko){const f=BW.f[v],d=BW.f[s];f.rx=(f.rx||0)+1;if(ko||heavy)act(v,roleOf(v,a.la?'launched':f.rx%2?'tumble':'launched'),900,{at:0,keep:f.y>.05||a.up>0?1:0,st:'air'});else if(f.y>.05||d.y>.05)act(v,roleOf(v,['launched','spun','tumble'][f.rx%3]),420,{});else act(v,roleOf(v,['hurtH','hurtB','hurtH2'][f.rx%3]),320,{at:.05})}
function bwBoom(s,a,at,type,heavy,ko,u,w,crit){
  const n=BW.f[1-s].got,k=Math.max(.85,topOf(1-s)/1.6),col=tcol(type),lv=ko?4:heavy?3:2;
  if(heavy||ko)SPK.hit(at,type,ko?1.2:.7,{sword:!!w&&['waver','scythe','dagger'].includes(w.fam)});
  fxBurst(at,(ko?1.7:heavy?.68:.3+Math.min(.1,n*.014))*k,heavy||ko?col:n%3===2?col:null,ko?.34:heavy?.22:.14);fxShards(at,u,ko?34:heavy?20:8,{col});
  if(!w){const f=BW.f[s];fxArc({x:f.x,y:f.y+topOf(s)*.55,z:f.z},{r:(heavy?1.3:1)*Math.max(1,topOf(s)/1.5),yaw:f.face,tilt:a.la?1.45:a.n==='spike'?-1.45:(n%2?1:-1)*(.2+Math.random()*.5),ccw:n%2>0,w:heavy?.42:.26,col:mixc(col,[1,.4,.5],.3),life:heavy?.26:.18})}
  if(heavy){fxRing(at,2.1*k,mixc(col,WHITE,.6),{dir:[u[0],u[1],a.la?1.5:a.up<0?-1.5:0]});ST.lines={l:.1,a:a.la||a.up<0?1.45:.1,n:14};stFlash(.35,45);dustWall(BW.f[s].x,BW.f[s].z,.7,s)}
  if(heavy||n>=4)for(let i=0;i<2;i++)afterImage(1-s,i?col:[1,.5,.5],.24,[u[0]*(.1+i*.14),0,u[1]*(.1+i*.14)]);
  /* every so often the picture leans in on a heavy one */
  if((heavy&&BW.t-(BW.hcT||0)>3.2&&!ko)||crit&&heavy){BW.hcT=BW.t;BW.hc={t:.34,d:.34,s:1-s,by:s,side:Math.random()<.5?1:-1,up:a.la?1:a.up<0?-1:0};BW.slow={t:.2,r:.32}}
}
/* a blow goes past your ear while you roll: the world notices */
function bwNear(d,s){if(BW.t<(BW.nrT||0))return;const f=BW.f[d];if(!['roll','run','idle'].includes(f.st)&&f.dash<=0||f.y>1.5)return;if(!(f.dash>0||f.st==='roll'))return;BW.nrT=BW.t+1.4;BW.slow={t:.34,r:.3};callOut(d,'SO CLOSE','#8cf4ff');bwGain(d,6);snd('whirl');for(const t of[0,70,140])setTimeout(()=>BW&&afterImage(d,[.4,.85,1],.4),t);ST.lines={l:.12,a:0,n:10,c:'rgba(140,240,255,.6)'}}
/* Space after a launch: there before they are */
function bwChase(f,o){const a=Math.atan2(o.x-f.x,o.z-f.z),R=.85+bwBig(0)+bwBig(1);for(let i=0;i<3;i++)afterImage(f.s,[.6,.85,1],.34,[Math.sin(a)*i*.3,i*.35,Math.cos(a)*i*.3]);fxRing({x:f.x,y:.08,z:f.z},1.8,[.8,.9,1],{flat:1});ST.lines={l:.16,a:1.5,n:18};snd('zip');f.x=o.x-Math.sin(a)*R;f.z=o.z-Math.cos(a)*R;f.y=Math.max(.3,o.y-.1);f.vy=Math.max(4.6,o.vy+.4);o.vy=Math.max(o.vy,3.8);f.vx=f.vz=0;fxRing({x:f.x,y:f.y+.5,z:f.z},1.2,[.8,.9,1])}
/* ---------- the body between blows ---------- */
function bwPose(s,R){
  const f=BW.f[s];if(!R)return;let k=null;const o=BW.f[1-s],sp=Math.hypot(f.vx,f.vz),tow=f.vx*(o.x-f.x)+f.vz*(o.z-f.z)>0;if(BW.wait>0||BW.over)return;
  // The render clock slows on the very frame that needs full extension.
  // Sample the striking clip from combat time, leaving replacement reactions alone.
  const a=f.st==='atk'&&f.atk,m=R.clip;
  if(a&&m&&a.motion===m&&HITP[m.n]>0&&HITP[m.n]<1){
    const hit=HITP[m.n],start=Math.max(0,hit-a.u/m.d),end=a.u+a.a+a.r;
    const phase=f.t<a.u?start+(hit-start)*f.t/a.u:
      hit+(1-hit)*clamp01((f.t-(a.contact??a.u))/(end-(a.contact??a.u)));
    m.s=arena.clock-phase*m.d;
  }
  if(f.st==='idle'&&f.y<.05)k='stance';else if(f.st==='run'&&f.y<.05)k=sp>5&&(tow||Math.cos(f.face-Math.atan2(f.vx,f.vz))>.6)?'run':null;else if(f.st==='air')k='air';else if(f.st==='down')k='down';else if(f.st==='hurt'&&R.clip&&R.clip.st)k=R.clip.st;else if(['cine','ko','tell','atk','guard','roll','grab'].includes(f.st))return;
  const c=R.clip;if(!k){if(c&&c.st)R.stop();return}if(c&&(c.st===k||!c.st&&!(k==='down'&&f.t<.05&&f.t>0)))return;
  R.play(roleOf(s,{stance:'stance',run:'run',air:f.vy<-2?'limp':'launched',down:'floored'}[k]),k==='air'?1100:1200,{keep:1,st:k})}
/* back on your feet, in the way your body does it */
{const o=bwStep;bwStep=function(f,dt){const a=f.st;if(f.blkT>0&&(f.blkT-=dt)<=0)f.blk=0;o(f,dt);if(!BW)return;if(a==='down'&&f.st==='idle'){f.gu=(f.gu||0)+1;act(f.s,roleOf(f.s,f.gu%2?'backflip':'getup'),f.gu%2?420:340);if(f.gu%2&&f.vy<=0){f.vy=2.4;f.y=.02}snd('leap')}}}
/* ---------- time ---------- */
function bwRate(dt){const w=BW;let r=1;if(w.pause)return 1;if(w.hc&&(w.hc.t-=dt)<=0)w.hc=null;if(w.slow){w.slow.t-=dt;r=w.slow.r;if(w.slow.t<=0)w.slow=null}if(w.ko>0&&w.koCam)r=w.ko>.9?.45:1;w.rate=r;return isStill.matches?1:r}
/* ---------- the camera ---------- */
SHOT.brawl=()=>{
  const w=BW,[p,q]=w.f,G=Math.max(topOf(0),topOf(1)),sep=Math.hypot(q.x-p.x,q.z-p.z),hi=Math.max(p.y,q.y),lo=Math.min(p.y,q.y),n=Math.max(w.combo[0],w.combo[1]),T=w.t,L=w.lens=w.lens||{r:0,a:0,k:1,h:0},still=isStill.matches;
  /* the leaning-in shot on a heavy blow */
  if(w.hc&&!still){const h=w.hc,v=w.f[h.s],a=w.f[h.by],A=Math.atan2(v.x-a.x,v.z-a.z)+h.side*(h.up?1.2:1.75),u=1-h.t/h.d,r=(2.9-u*.5)*Math.max(1,topOf(h.s)/1.5),y=v.y+topOf(h.s)*.5;cam.roll=h.side*(h.up?.2:.13);return{p:[v.x+Math.sin(A)*r,Math.max(.15,y+(h.up>0?-.9:h.up<0?.9:-.15)),v.z+Math.cos(A)*r],l:[(v.x*2+a.x)/3,y+(h.up>0?.25:0),(v.z*2+a.z)/3],f:46-u*4}}
  if(w.koCam&&w.ko>0&&!still){const v=w.f[w.koS],a=w.f[1-w.koS],A=Math.atan2(v.x-a.x,v.z-a.z)+1.9+(1.5-w.ko)*.35,r=3.5*Math.max(1,G/1.5);cam.roll=.12*(w.ko/1.5);return{p:[v.x+Math.sin(A)*r,.35,v.z+Math.cos(A)*r],l:[(v.x+a.x)/2,topOf(w.koS)*.5+v.y*.7,(v.z+a.z)/2],f:46}}
  const busy=n>=3||sep<2.1&&(p.st==='atk'||q.st==='atk')?1:0,air=clamp01(hi/1.6);const dt=clamp(T-(L.time??T),0,.05);L.time=T;
  const zoom=still?1:1-.16*busy*clamp01((4-sep)/1.9);
  L.k+=(zoom-L.k)*(1-Math.exp(-dt*3.1));
  L.a+=((air>.4?(p.y>q.y?-.1:.1):0)-L.a)*(1-Math.exp(-dt*4.4));
  L.h+=(air-L.h)*(1-Math.exp(-dt*5.7));cam.roll=still?0:L.a+Math.sin(T*.7)*.012;
  const d=w.cd*Math.max(L.k,clamp01((sep-2)/2))*.92,ca=w.ca+(still?0:Math.sin(T*.43)*.2+Math.sin(T*1.1)*.75*(1-L.k));return{p:[w.cx+Math.sin(ca)*d,Math.max(.4,(1.35+G*.3+d*.13)*(1-L.h*.55)+lo*.3),w.cz+Math.cos(ca)*d],l:[w.cx,.6+G*.3+airOf(G)+hi*.48,w.cz],f:44+L.h*5}};
/* ---------- films inside the fight ---------- */
function bwFilm(id,s,o={}){
  const f=BW.f[s],v=BW.f[1-s],b=B.b,D=b.a(1-s),h0=D.c.hp,D_=STUNTS[id];if(!D_)return false;for(const q of[f,v]){q.st='cine';q.t=0;q.atk=null;q.tl=null;q.buf=null;q.guard=0;q.vx=q.vy=q.vz=0;q.dash=0;q.spike=0}
  /* work out what it costs now, and take it a blow at a time */
  if(o.dmg)o.dmg();const h1=D.c.hp,all=h0-h1;D.c.hp=h0;let part=0;for(const p of BW.props)p.o.visible=false;for(const i of BW.items)if(i.o)i.o.visible=false;arena.db=null;dim(1);BW.hc=BW.slow=null;for(const q of BW.shots)if(q.prop)bwBreak(q.prop);BW.shots=[];BW.gen=(BW.gen||0)+1;
  BW.cine={k:o.k||'film',s,id,all,h0};const R=id=>{const g=rigOf(id);if(g)g.stop()};R(s);
  /* seen it already this fight? then quicker */
  const seen=BW.seenF=BW.seenF||{};seen[id]=(seen[id]||0)+1;stStart(id,s,{m:o.m,sp:o.k==='clash'?1:/* a throw is a beat, not a film: shorter on repeats */clamp(((D_.d||2)-(o.from||0))/(o.m?2.5:1.32)*(seen[id]>2?1.35:seen[id]>1?1.18:1),1,2.6),from:o.from,hit:(w,last,lv)=>{part+=w;BW.combo[s]=(BW.combo[s]||0)+1;v.gotT=9;D.c.hp=last?h1:Math.max(h1,Math.round(Math.min(D.c.hp,h0-all*Math.min(1,part))));arena.pose[1-s].hpv=D.c.hp;plate(1-s);if(lv>2)cry(D.c,'hurt',{vol:.6})},end:q=>{if(!BW)return;D.c.hp=h1;arena.pose[1-s].hpv=h1;for(const p of BW.props)p.o.visible=true;for(const i of BW.items)if(i.o)i.o.visible=true;BW.cine=null;for(const x of[f,v]){bwWall(x);x.t=0;x.buf=null;x.vx=x.vz=0;x.stun=0}
      f.st=f.y>.1?'idle':'idle';f.vy=0;f.inv=.4;v.st=v.y>.1?'air':'down';v.vy=0;v.got=0;v.juggle=0;v.gotT=.6;v.inv=.6;if(o.even){v.st='idle';v.inv=.1;f.inv=.1}f.face=bwFace(f,v);v.face=bwFace(v,f);
      /* give the game camera the side of the line the film ended on */
      const a=Math.atan2(cam.pos.x-(f.x+v.x)/2,cam.pos.z-(f.z+v.z)/2),l=Math.atan2(v.x-f.x,v.z-f.z),d=x=>Math.abs(((x-a+PI)%(2*PI)+2*PI)%(2*PI)-PI);BW.ca=d(l+PI/2)<d(l-PI/2)?l+PI/2:l-PI/2;BW.cx=(f.x+v.x)/2;BW.cz=(f.z+v.z)/2;bwEvents();plates();if(o.end)o.end()}});return true}
{const o=bwCine;bwCine=function(dt){const c=BW.cine;if(c.k==='film'||c.k==='clash'){stTick(dt);if(BW&&!ST.on&&BW.cine===c){BW.cine=null;for(const q of BW.f)if(q.st==='cine')q.st='idle'}return}return o(dt)}}
{const o=bwThrow;bwThrow=function(s,v){const id=v==null&&!armOf(s)&&stPick('throw',s);if(!id)return o(s,v);const D=STUNTS[id];callOut(s,D.name||'THROW','#ffb04a');snd('lock',2);bwGain(s,10);cry(B.b.a(1-s).c,'hurt',{vol:.7});return bwFilm(id,s,{dmg:()=>B.b.hurt(1-s,bwUnit(s)*.72*(s?BW.hard:1),'hit')})}}
{const o=bwHold;bwHold=function(s,heavy){const id=!armOf(s)&&stPick('counter',s);if(!id)return o(s,heavy);BW.f[s].gp=9;callOut(s,'COUNTER','#8cf4ff');snd('lock',2);stFlash(.6,60);bwGain(s,14);return bwFilm(id,s,{dmg:()=>B.b.hurt(1-s,bwUnit(s)*(heavy?1.15:.85)*(s?BW.hard:1),'hit')})}}
/* a special has to touch first. Once it has, it is a film */
{const o=bwSuper;bwSuper=function(s,c,z){
  const f=BW.f[s],v=BW.f[1-s],m=c.m,D=B.b.a(1-s),far=z&&(Math.hypot(v.x-z.x,v.z-z.z)>1.05+bwBig(1-s)*1.6||v.y>c.y+1.5);if(c.miss||far||v.inv>0||!m.p||v.st==='ko')return o(s,c,z);const id=stPick('super',s,m);if(!id)return o(s,c,z);
  c.done=1;arena.flow=null;arena.rear=null;const g=!!v.guard,got=v.got,h=D.c.hp,go=()=>{D.guard=g;[...B.b.useMove(s,m,{free:1,death:1,k:.72*(s?BW.hard:1)*Math.max(.55,Math.pow(.95,got))})];D.guard=false;m.x=(m.x||0)+(s?0:1)};go();const hit=h-D.c.hp;if(hit<=0){bwEvents();return}const h1=D.c.hp;D.c.hp=h;boom(front(body(1-s),.4),m.t[0],.8);bwFilm(id,s,{m,from:STUNTS[id].hook||0,dmg:()=>{D.c.hp=h1}})}}
/* pausing in the middle of a film: the curtain comes up for the menu, and goes down again after */
{const o=bwPause,r=bwResume;bwPause=function(...a){o(...a);if(BW&&BW.pause)$('battle').classList.remove('cine')};bwResume=function(...a){r(...a);if(BW&&ST.cls)$('battle').classList.add('cine')}}
/* ---------- both at once ---------- */
function bwTryClash(s,a){
  const f=BW.f[s],d=BW.f[1-s];if(BW.t<(BW.clT??3)||f.y>.3||d.y>.3||a.air||armOf(0)||armOf(1)||!STUNTS.clashA)return false;const both=d.st==='atk'&&!d.hit&&d.t<(d.atk.u+d.atk.a)||d.st==='tell'&&d.tl&&d.tl.m&&d.tl.n!=='shoot';if(!both)return false;
  const id=stPick('clash',0);if(!id)return false;BW.clT=BW.t+9;stFlash(.8,60);callOut(0,'CLASH!','#fff04a');snd('clang');snd('lock',2);BW.mash=0;BW.mashOn=1;BW.need=(4.5+BW.skill*6.5)*(S.timing==='relaxed'?.55:1)*(.85+Math.random()*.3);bwFilm(id,0,{k:'clash',even:1,end:()=>{BW.mashOn=0;const ez=S.timing,need=BW.need,win=ez==='auto'?Math.random()<.65:BW.mash>=need,w=win?0:1,id=stPick('clashwin',w);callOut(w,win?'OVERPOWERED!':'BROKEN!',win?'#8cf4ff':'#ff7a5a');if(id)bwFilm(id,w,{dmg:()=>B.b.hurt(1-w,bwUnit(w)*.6*(w?BW.hard:1),'hit')})}});return true}
/* the presses are counted in brawl.js: its key handler comes first and keeps them */
const bwMashWord=()=>'MASH '+(typeof gpT==='function'?gpT('Z','fight'):'Z')+' !';
function bwOver(dt){const w=BW;
  /* nothing stands between you and the fight */
  if(w&&!w.cine){const c=cam.pos,l=cam.look,dx=l.x-c.x,dz=l.z-c.z,L=Math.hypot(dx,dz)||1;for(const p of w.props)if(!p.dead&&p.o){const u=((p.x-c.x)*dx+(p.z-c.z)*dz)/L,off=Math.abs((p.x-c.x)*dz-(p.z-c.z)*dx)/L;p.o.visible=!(u<L*.72&&off<u*.62+.6)}}
  if(!w||!w.mashOn||S.timing==='auto')return;const u=clamp01(w.mash/(w.need||9)),k=1+.25*clamp01(1-(performance.now()-(w.mashP||0))/90),x=lowW/2,y=lowH*.76;X.save();X.translate(x,y);X.scale(k,k);X.font='italic 700 26px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillStyle='#0b0820';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(bwMashWord(),a,b);X.fillStyle=Math.floor(performance.now()/70)%2?'#fff04a':'#fff';X.fillText(bwMashWord(),0,0);X.fillStyle='#0b0820';X.fillRect(-72,10,144,10);X.fillStyle=u>=1?'#8cf4ff':'#ff7a3a';X.fillRect(-70,12,140*u,6);X.restore()}
/* the last blow of all */
{const o=bwKO;bwKO=function(s){o(s);if(!BW||BW.koCam===undefined&&0)return;BW.koCam=1;BW.hc=null;stNeg(90);stFlash(.3,120);fxWorld({a:[1,.95,.9],b:[.35,.04,.08],dir:axes(1-s).u,sp:2,cut:1});setTimeout(()=>fxWorld(null),420);const p=stBody(s);fxRing(p,5,WHITE,{life:.6});fxBurst(p,3,[1,.8,.4],.36);BW.ko=Math.max(BW.ko,1.75)}}
{const o=bwAfterKO;bwAfterKO=function(){if(BW)BW.koCam=0;o()}}
{const o=bwEnd;bwEnd=function(...a){if(ST.on){ST.on=null}ST.barsTo=0;fxWorld(null);for(const s of[0,1]){const R=rigOf(s);if(R)R.xo=null;arena.pose[s].sv=0;arena.pose[s].sf=null}o(...a)}}
FILM('clashWinA',{d:1.15,tag:['clashwin'],by:null,enter:.05},f=>{f.at('A',0,0).at('A',.3,.1).at('A',1.1,.5).at('V',0,1).at('V',.32,1.02).at('V',.75,3.2,0,.9,'o').at('V',1.05,4.2,0,0,'i');f.hit(.32,'palm',4,{v:'launched',vms:800,ms:460}).trail('V',.34,.9).ev(1.05,'crater','V',.7).act('V',1.04,'floored',500,{keep:1}).act('A',.7,'stance',500);f.shot(0,{yaw:-70,r:2.2,h:.1,fov:42,to:{r:1.8}}).shot(.36,{yaw:-20,r:4.4,h:-.35,ly:.1,fov:50,roll:6,to:{yaw:0}});f.slow(.2,.32,.4)});
