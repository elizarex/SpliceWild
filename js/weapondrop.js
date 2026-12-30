/* Weapons that are knocked out of the hand, in the turn fights. (Brawl has its own, in brawlcombo.js.) Prefix wd.
   One blow for two fifths of the health, or most of it within two turns, and the weapon is on the floor: none of its numbers count.
   Two turns later it is picked up again. The monster keeps owning it all the while, so nothing can be lost. */
const WD_BIG=.42,WD_SUM=.72;
{const o=CXP.hurt;CXP.hurt=function(side,n,why){
  const b=this.a(side),d=o.call(this,side,n,why);if(cxBrawl(this)||!(d>0)||!b||!b.c.w||b.c.hp<=0||!['hit','chain','riposte','counter','flop'].includes(why))return d;
  if(b.wdT!==this.turn){b.wdLast=b.wdT===this.turn-1?b.wdNow||0:0;b.wdNow=0;b.wdT=this.turn}b.wdNow+=d/maxHp(b.c);
  if(!b.wOff&&this.turn>=(b.wdRest||0)&&(d>=maxHp(b.c)*WD_BIG||b.wdNow+b.wdLast>=WD_SUM)){const name=SWORDS[b.c.w]&&SWORDS[b.c.w].n;if(name){b.wOff=this.turn+3;this.e('wdDrop',{side,id:b.c.w});this.msg(nameOf(b.c)+' loses hold of the '+name+'!')}}
  return d}}
{const o=CXP.turnOf;CXP.turnOf=function*(x){
  if(!cxBrawl(this))for(const s of[0,1]){const b=this.a(s);if(b&&b.wOff&&this.turn+1>=b.wOff&&b.c.hp>0){b.wOff=0;b.wdRest=this.turn+4;b.wdNow=b.wdLast=0;if(b.c.w&&SWORDS[b.c.w]){this.e('wdBack',{side:s});this.msg(nameOf(b.c)+' picks the '+SWORDS[b.c.w].n+' up again.')}}}
  return yield*o.call(this,x)}}
Object.assign(CX_TIPS,{wdturn:'A big hit, or two hard turns in a row, knocks the weapon out of the hand for two turns. Yours and theirs.'});
CX_PLAY.wdDrop=async e=>{
  const s=e.side,p=stBody(s);(B.wdS??=[0,0])[s]=1;plate(s);snd('clang');snd('snap');fxGlint({x:p.x,y:p.y+.6,z:p.z},1.6,[1,.9,.5],.4);callOut(s,'WEAPON DROPPED','#ffb04a');cxTip('wdturn');
  /* it flies off and lies there */
  if(!isStill.matches){const m=new THREE.Mesh(swordGeo(e.id),plainMat),a=axes(s).u,B0=B,t0=bpNow(),T=620,side=Math.random()<.5?1:-1;stage.scene.add(m);const go=()=>{if(B!==B0||!arena.on||bpNow()-t0>T+900){stage.scene.remove(m);return}const u=Math.min(1,(bpNow()-t0)/T);m.position.set(p.x-a[0]*u*1.1+a[1]*side*u*1.2,Math.max(.12,p.y+Math.sin(u*Math.PI)*1.3-u*u*p.y),p.z-a[1]*u*1.1-a[0]*side*u*1.2);m.rotation.set(1.5*u,u*9,u*7);requestAnimationFrame(go)};go()}
  await T(260)};
CX_PLAY.wdBack=async e=>{(B.wdS??=[0,0])[e.side]=0;plate(e.side);snd('draw');act(e.side,'hop',300);await T(160)};
/* whoever comes in has a weapon of their own to show */
{const o=setMon;setMon=function(s,c){if(B&&B.wdS&&B.b.a(s))B.wdS[s]=B.b.a(s).wOff&&B.b.a(s).c===c?1:0;return o.apply(this,arguments)}}
