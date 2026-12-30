/* Battle rules with no drawing in them. A turn is a generator: it queues events for the screen to play,
   and pauses whenever it needs to know how well the player timed a combo or a block. */
const STATUS_NAME={burn:'burned',venom:'poisoned',chill:'chilled',shock:'shocked'};
const has=(b,t)=>b.c.tr.includes(t);
function mkBattler(c){return{c,st:{atk:0,def:0,spd:0},en:6,status:null,shield:0,guard:false,turns:0,echo:null,sturdy:false,phoenix:false,crumbs:0,sp:0,aw:0}}
const stageMul=n=>n>=0?1+n*.35:1/(1-n*.35);
const eff=(b,k)=>stat(b.c,k)*stageMul(b.st[k])*(k==='spd'&&b.status==='chill'?.5:1)*(k==='atk'&&b.status==='burn'?.85:1)*(b.aw?{atk:1.35,def:1.25,spd:1.25}[k]:1);
const costOf=(b,m)=>b.aw?Math.ceil(m.c/2):m.c;
const swordOf=b=>!b.wOff&&b.c.w&&SWORDS[b.c.w]||{};/* wOff: knocked out of the hand, weapondrop.js */
/* how a combo turns into damage: something for trying, full value for finishing, extra for precision */
const comboMult=(r,sw={})=>r.hits===0?.12:(r.hits===r.n?.5:.4)+.5*r.hits/r.n+(r.hits===r.n?.15:0)+r.perfect/r.n*(.06+(sw.perfect||0));
const EN_MAX=10;
const ARM_SAY={sniper:'One shot. Wait for it.',launcher:'Load it, then let go.',bow:'Draw on the first beat, then release.',staff:'Cast on the beat.',thrown:'Throw. Catch. Throw.',yoyo:'It gets faster. Keep up.',drone:'Call the shots.',odd:'Shout on the beat.'};
class Battle{
  constructor(pTeam,fTeam,opt={}){
    this.s=[{team:pTeam.map(mkBattler),i:0},{team:fTeam.map(mkBattler),i:0}];
    this.tf=opt.tf||null;
    if(this.tf)for(const side of this.s)side.tfCalls=this.tf.calls;
    this.s[0].i=Math.max(0,pTeam.findIndex(c=>c.hp>0));this.opt=opt;this.rng=opt.rng||live;this.over=null;this.ev=[];this.seen=new Set([this.s[0].i]);this.turn=0;this.wx=null;this.bombs=[];
  }
  a(side){const s=this.s[side];return s.team[s.i]}
  alive(side){return this.s[side].team.filter(b=>b.c.hp>0)}
  e(k,o={}){this.ev.push({k,...o})}
  msg(s){this.e('msg',{s})}
  estimate(side,m){const A=this.a(side),D=this.a(1-side);return this.raw(A,D,m).d}
  raw(A,D,m){
    if(!m.p)return{d:0,x:1};
    const types=typesOf(D.c),q=k=>m.fx.some(f=>f[0]===k);
    const aw=swordOf(A),dw=swordOf(D);let x=effectiveness(m.t,types);if(aw.elem)x=Math.max(x,effectiveness([aw.elem],types));if(has(D,'prism'))x=Math.min(1,x);if(q('pierce')||aw.pierce)x=Math.max(1,x);
    const stab=m.t.some(t=>typesOf(A.c).includes(t))?(has(A,'adapt')?1.75:1.3)+(aw.kin||0):1;
    let d=((2*A.c.lv/5+2)*m.p*(aw.bulk?Math.max(eff(A,'atk'),eff(A,'def')):eff(A,'atk'))/eff(D,'def')/60+2)*stab*x*(this.opt.floor&&m.t.includes(this.opt.floor)?1.15:1);
    if(has(A,'temper')&&A.c.hp<maxHp(A.c)/3)d*=1.35;if(has(D,'hide'))d*=.88;if(q('reckless'))d*=1.4;
    if(m.p&&m.fx.length||this.wx||A.focus)d*=this.lean(A,D,m,q);if(aw.fam)d*=armEdge(A,D,m,this.turn);if(dw.wall)d*=1-dw.wall;
    return{d,x};
  }
  /* everything that depends on the moment: weather, grudges, speed, a bit of focus */
  lean(A,D,m,q){
    let k=1;const v=n=>{const f=m.fx.find(f=>f[0]===n);return f?f[1]/100:0},w=this.wx&&WEATHER[this.wx.k];if(w)k*=m.t.some(t=>w.up.includes(t))?1.25:m.t.some(t=>w.dn.includes(t))?.8:1;
    if(q('grudge'))k*=1+v('grudge')*(1-A.c.hp/maxHp(A.c));if(q('hunt')&&D.c.hp<maxHp(D.c)/2)k*=1+v('hunt');if(q('avenge')&&A.hitT===this.turn)k*=1+v('avenge');
    if(q('rush'))k*=1+v('rush')*clamp((eff(A,'spd')/eff(D,'spd')-1)*1.6,0,1);if(q('bulk'))k*=eff(A,'def')/eff(A,'atk');if(A.focus)k*=1+A.focus/100;return k;
  }
  hurt(side,n,why){
    const b=this.a(side);n=Math.max(1,Math.round(n));
    if(b.shield>0&&why==='hit'){const s=Math.min(b.shield,n);b.shield-=s;n-=s;this.e('shield',{side,left:b.shield});if(!n)return 0}
    if(n>=b.c.hp&&why==='hit'&&has(b,'sturdy')&&!b.sturdy&&b.c.hp===maxHp(b.c)){n=b.c.hp-1;b.sturdy=true;this.sturdyNote=true}
    if(n>=b.c.hp&&why==='hit'&&!b.grit&&b.c.hp>1&&swordOf(b).grit){n=b.c.hp-1;b.grit=true;this.sturdyNote=true}
    if(n>=b.c.hp&&why==='hit'&&side===0&&!this.opt.spectate&&!b.clung&&b.c.love>=300&&b.c.hp>1&&this.rng.chance([.35,.6,1][Math.min(2,Math.floor(b.c.love/100)-3)])){n=b.c.hp-1;b.clung=true;this.clungNote=nameOf(b.c)}
    n=Math.min(n,b.c.hp);b.c.hp-=n;this.e('hp',{side,hp:b.c.hp,amt:-n,why});return n;
  }
  heal(side,n){const b=this.a(side),v=Math.min(Math.round(n),maxHp(b.c)-b.c.hp);if(v>0&&b.c.hp>0){b.c.hp+=v;this.e('hp',{side,hp:b.c.hp,amt:v})}return v}
  stage(side,k,n){const b=this.a(side),o=b.st[k];b.st[k]=clamp(o+n,-3,3);if(b.st[k]!==o){this.e('stage',{side,stat:k,n});this.msg(`${nameOf(b.c)}'s ${STAT_NAME[k].toLowerCase()} ${n>0?'rose':'fell'}${Math.abs(n)>1?' sharply':''}.`)}}
  setStatus(side,s){const b=this.a(side);if(b.c.hp<=0||b.status)return;if(has(b,'calm')){this.msg(`${nameOf(b.c)} stays calm.`);return}b.status=s;b.stT=s==='shock'||s==='chill'?4:99;this.e('status',{side,s});this.msg(`${nameOf(b.c)} is ${STATUS_NAME[s]}!`)}
  *useMove(side,m,opt={}){
    const A=this.a(side),D=this.a(1-side),r=this.rng;if(A.c.hp<=0||D.c.hp<=0)return;const sw=swordOf(A),dsw=swordOf(D);
    if(!opt.free)A.en-=costOf(A,m);this.e('energy',{side,en:A.en});
    if(!opt.death)this.e('msg',{by:side,s:opt.echo?`The echo of ${m.n} rolls through!`:opt.again?`${nameOf(A.c)} attacks again!`:opt.boom?`${m.n}!`:`${nameOf(A.c)} uses ${m.n}!`});
    const fx=m.fx.concat(m.p>0&&sw.fx?[sw.fx]:[],m.p>0&&sw.fxs?sw.fxs:[]),q=k=>fx.find(f=>f[0]===k),alch=has(A,'alchemy')?2:1;let dealt=0,k0=opt.k||1,flawless=!!opt.death,res=opt.death?{hits:1,n:1,perfect:1}:null,blocked=0,short=false;
    if(side===1&&m.p>0&&r()*100>=m.acc){this.e('attack',{side,m,miss:1});this.msg('It missed!');return}
    if(!opt.free){
      if(side===0){res=yield{kind:m.p?'atk':'sup',side,m};const full=res.hits===res.n;
        if(m.p)k0*=comboMult(res,sw)*(1+.05*(mastery(m)-1));m.x=(m.x||0)+(full?2:res.hits?1:0);
        A.sp=Math.min(100,A.sp+res.hits*6+res.perfect*2+(full?14+(m.p&&sw.spirit||0):0));flawless=res.perfect===res.n;if(m.p&&!full)A.run=0;this.e('sp',{side,sp:A.sp});
        if(full){this.msg(m.p?(res.perfect===res.n?'Flawless combo!':'Full combo!'):'Right on the beat!');if(!m.p){A.en=Math.min(EN_MAX,A.en+1);this.e('energy',{side,en:A.en})}}else if(res.hits)this.msg('The combo breaks off early.');
        if(res.countered){this.hurt(0,maxHp(A.c)*.07,'counter');this.msg(`${nameOf(D.c)} counters!`);if(A.c.hp<=0)return}
        /* not one beat landed: there is no combo. A support move does nothing, an attack is a clumsy bump with none of its extras */
        if(!res.hits){this.e('fail',{side,sup:!m.p});this.msg(m.p?'Combo failed!':`Combo failed! ${m.n} fizzles out.`);if(!m.p||(has(D,'phase')&&r.chance(.15)))return;this.hurt(1-side,Math.max(1,this.raw(A,D,m).d*k0*(D.guard?.45:1)),'flop');D.hitT=this.turn;this.msg('Barely a scratch.');return}
        short=res.hits<res.n}
      else if(m.p>0){if(this.opt.bm==='death'&&m.p>=70)this.e('deathblow',{side,m,foe:1});res=yield{kind:'def',side,m};blocked=res.block;k0*=(this.opt.bm==='death'?1.27:1.14)*(res.k??[1,.72,.5][blocked]);if(blocked){D.sp=Math.min(100,D.sp+blocked*5);this.e('sp',{side:0,sp:D.sp})}}
    }
    /* it was not there. If it hit back on the way out, that counts */
    if(side===1&&res&&res.k===0){this.e('attack',{side,m,res});if(res.counter>0){const u={n:'Strike',p:54,t:[typesOf(D.c)[0]],fx:[],d:'slam',acc:100,c:0};this.hurt(1,Math.max(2,this.raw(D,A,u).d*.62*res.counter*(1+(dsw.riposte||0)*2)),'riposte');this.msg(`${nameOf(D.c)} turns it around!`)}else this.msg(`Nothing touches ${nameOf(D.c)}.`);D.sp=Math.min(100,D.sp+4);this.e('sp',{side:0,sp:D.sp});return}
    /* a delayed blow: set the clock and walk away */
    if(q('bomb')&&m.p>0&&!opt.boom&&!opt.echo){const t=q('bomb')[1];this.bombs.push({side,m,t:t+1,k:k0*(1+(A.focus||0)/100)});A.focus=0;this.e('attack',{side,m,res,plant:1});this.e('bomb',{side:1-side,t,m});this.msg(`${m.n} will land in ${t} turns.`);return}
    this.e('attack',{side,m,res,boom:opt.boom});
    if(m.p>0){
      if(has(D,'phase')&&r.chance(.15)){this.msg(`It passes straight through ${nameOf(D.c)}!`);return}
      if(dsw.deflect&&!opt.boom&&!opt.echo&&(sw.far||sw.notes||!A.c.w&&m.d!=='slam')&&r.chance(dsw.deflect)){if(sw.fam)this.armUsed(A);this.msg(`${nameOf(D.c)} sends it straight back!`);this.hurt(side,this.raw(A,D,m).d*k0*.45,'riposte');return}
      if(sw.ammo&&!opt.echo&&!opt.boom&&(A.shots||0)%(sw.ammo+1)===sw.ammo)this.msg('Click. It has to reload.');if(sw.gamble)k0*=r.range(.5,1.85);if(sw.flaw&&(side===0?flawless:r.chance(.25)))k0*=1+sw.flaw;
      const RH=q('build')?[.24,.38,.62]:q('multi')?Array(q('multi')[1]).fill(1.12/q('multi')[1]):sw.split&&!q('twin')?Array(sw.split).fill(1.06/sw.split):null,hits=RH?RH.length:q('twin')?2:1;if((q('shatter')||sw.crack)&&D.shield){D.shield=0;this.e('shield',{side:1-side,left:0});this.msg('The shield shatters!')}
      const cover=this.qtGuard?this.qtGuard(side,m,opt,!!(q('pierce')||sw.pierce)):
        D.guard&&!q('pierce')&&!sw.pierce&&!opt.boom?(sw.crack?.72:.45):1;
      for(let h=0;h<hits&&D.c.hp>0;h++){
        const base=this.raw(A,D,m);let d=base.d*r.range(.9,1)*k0*(RH?RH[h]:hits>1?.6:1);if(RH&&q('twin'))d*=1.2;if(q('chaos'))d*=r.range(.5,2);
        const crit=r.chance((q('crit')?.28:.06)*(has(A,'lucky')?3:1)+(sw.crit||0)+(A.c.love>=100?Math.min(5,Math.floor(A.c.love/100))*.012:0));if(crit)d*=1.5;
        d*=cover;if((q('pierce')||sw.pierce)&&D.shield){D.shield=0;this.e('shield',{side:1-side,left:0})}
        this.e('impact',{side:1-side,x:base.x,crit,t:m.t[0],b:blocked});const n=this.hurt(1-side,d,'hit');dealt+=n;
        if(h===0&&blocked===2)this.msg('It only just catches you.');else if(h===0&&blocked)this.msg('A glancing blow.');
        if(h===0&&base.x>1.2)this.msg('It hits hard!');if(h===0&&base.x<.8)this.msg('It barely stings.');if(crit&&(!RH||h===hits-1))this.msg('A critical hit!');
        if(this.sturdyNote){this.sturdyNote=false;this.msg(`${nameOf(D.c)} hangs on!`)}
        if(this.clungNote){this.msg(`${this.clungNote} hangs on. It does not want you to worry.`);this.clungNote=null}
        if(n&&h+1<hits&&this.qtBreak&&(yield*this.qtBreak(side))){
          D.hitT=this.turn;A.focus=0;
          if(sw.fam&&!opt.echo&&!opt.boom)this.armUsed(A);
          return;
        }
      }
      if(RH&&dealt)this.msg(`${hits} hits!`);if(dealt)D.hitT=this.turn;A.focus=0;
      if(sw.reap&&D.c.hp>0&&dealt&&D.c.hp<maxHp(D.c)*sw.reap){this.hurt(1-side,D.c.hp,'reap');this.msg(`${SWORDS[A.c.w].n} finishes it.`)}
      if(has(A,'reaper')&&D.c.hp>0&&D.c.hp<maxHp(D.c)*.25){this.hurt(1-side,D.c.hp,'reap');this.msg(`${nameOf(A.c)} reaps what is left.`)}
      const dr=(q('drain')?q('drain')[1]:0)+(has(A,'vampire')?20:0)+(sw.drain||0);if(dr&&dealt)this.heal(side,dealt*dr/100);
      if(blocked===2&&dsw.riposte&&A.c.hp>0&&D.c.hp>0){this.hurt(side,Math.max(2,dealt*2*dsw.riposte),'riposte');this.msg(`${nameOf(D.c)} slashes back!`)}
      if(q('leech')&&dealt){const n=Math.min(2,D.en);D.en-=n;A.en=Math.min(EN_MAX,A.en+n);this.e('energy',{side,en:A.en});this.e('energy',{side:1-side,en:D.en})}
      if(q('reckless')&&dealt){this.hurt(side,dealt*.22,'recoil');this.msg(`${nameOf(A.c)} is hurt by the recoil.`)}
      if(has(D,'thorns')&&dealt&&A.c.hp>0){this.hurt(side,dealt*.15,'thorns');this.msg(`Thorns prick ${nameOf(A.c)}.`)}
      if(has(D,'plague')&&dealt&&A.c.hp>0&&r.chance(.3))this.setStatus(side,r.pick(['burn','venom','chill','shock']));
      if(q('recoil')&&dealt&&A.c.hp>0){this.hurt(side,dealt*q('recoil')[1]/100,'recoil');this.msg(`${nameOf(A.c)} pays for it.`)}
      if(D.stance&&dealt&&A.c.hp>0&&D.c.hp>0&&!opt.boom){this.hurt(side,Math.max(1,dealt*D.stance/100),'counter');this.msg(`${nameOf(D.c)} sends some of it back!`)}
      if(sw.fam&&dealt&&!opt.boom&&!opt.echo){const full=!short&&(side===0?res&&res.hits===res.n||opt.free:r.chance(.6));
        if(sw.bounce&&D.c.hp>0&&A.c.hp>0){this.e('arm',{side,kind:'back'});this.hurt(1-side,dealt*sw.bounce,'arm');this.msg('It comes back around!')}
        if(sw.recoil&&A.c.hp>0){this.hurt(side,dealt*sw.recoil/100,'recoil');this.msg(`${nameOf(A.c)} pays for it.`)}
        if(dsw.thorn&&A.c.hp>0){this.hurt(side,dealt*dsw.thorn,'thorns');this.msg(`${nameOf(A.c)} catches the sharp side of it.`)}
        if(A.c.hp>0&&(sw.leech||sw.tire)&&D.c.hp>0){const v=sw.leech||sw.tire,n=Math.min(v,D.en);if(n){D.en-=n;this.e('energy',{side:1-side,en:D.en});if(sw.leech){A.en=Math.min(EN_MAX,A.en+n);this.e('energy',{side,en:A.en})}this.msg(`${nameOf(D.c)} loses ${n} energy.`)}}
        if(full&&A.c.hp>0){if(sw.mend&&this.heal(side,maxHp(A.c)*sw.mend/100)>0)this.msg(`${nameOf(A.c)} feels better.`);if(sw.gain){A.en=Math.min(EN_MAX,A.en+sw.gain);this.e('energy',{side,en:A.en})}if(sw.ward){A.shield=Math.max(A.shield,Math.round(maxHp(A.c)*sw.ward));this.e('shield',{side,left:A.shield});this.msg(`${nameOf(A.c)} raises a shield.`)}}
      }else if(dsw.thorn&&dealt&&A.c.hp>0){this.hurt(side,dealt*dsw.thorn,'thorns');this.msg(`${nameOf(A.c)} catches the sharp side of it.`)}
      if(sw.fam&&!opt.boom&&!opt.echo)this.armUsed(A);
      if(q('echo')&&!opt.echo)A.echo=m;
    }
    /* an attack's extras need the whole combo */
    if(!opt.echo&&!(short&&m.p>0))for(const[k,v]of fx){
      if(['burn','venom','chill','shock'].includes(k)){if(D.c.hp>0&&r.chance(v/100*alch*(blocked===2?.4:1)))this.setStatus(1-side,k)}
      else if(k.endsWith('Dn')){if(D.c.hp>0&&r.chance(v/100*alch*(blocked===2?.4:1)))this.stage(1-side,k.slice(0,3),-1)}
      else if(k.endsWith('Up'))this.stage(side,k.slice(0,3),v);
      else if(k==='heal'){if(this.heal(side,maxHp(A.c)*v/100)>0)this.msg(`${nameOf(A.c)} recovers.`)}
      else if(k==='shield'){A.shield=Math.max(A.shield,Math.round(maxHp(A.c)*v/100));this.e('shield',{side,left:A.shield});this.msg(`${nameOf(A.c)} raises a shield.`)}
      else if(k==='counter'){if(A.c.hp>0){A.stance=v;this.e('stance',{side,on:1});this.msg(`${nameOf(A.c)} is ready for it.`)}}
      else if(k==='seed'){if(D.c.hp>0&&!D.seed){D.seed={v,t:3};this.e('seed',{side:1-side});this.msg(`Something takes hold of ${nameOf(D.c)}.`)}}
      else if(k==='tire'){const n=Math.min(v,D.en);if(n&&D.c.hp>0){D.en-=n;this.e('energy',{side:1-side,en:D.en});this.msg(`${nameOf(D.c)} loses ${n} energy.`)}}
      else if(k==='focus'){A.focus=v;this.e('focus',{side});this.msg(`${nameOf(A.c)} lines up the next one.`)}
      else if(k==='cleanse'){const was=A.status||STATS.some(s=>A.st[s]<0)||A.seed;if(A.status){A.status=null;this.e('status',{side,s:null})}A.seed=null;for(const s of['atk','def','spd'])if(A.st[s]<0)A.st[s]=0;if(was){this.e('clean',{side});this.msg(`${nameOf(A.c)} shakes everything off.`)}}
      else if(k==='swapSt'){if(D.c.hp>0){[A.st,D.st]=[D.st,A.st];this.e('swapst',{side});this.msg('Their stat changes trade places!')}}
      else if(k==='copySt'){for(const s of['atk','def','spd'])if(D.st[s]>A.st[s])this.stage(side,s,D.st[s]-A.st[s])}
      else if(WEATHER[k]){this.wx={k,t:5};this.e('weather',{k});this.msg({heat:'The air starts to shimmer. A heat wave!',rain:'It starts to rain.',gale:'The wind gets up. A gale!',dusk:'The light goes early.',aurora:'The sky fills with slow light.'}[k])}
      else if(k==='energize'){A.en=Math.min(EN_MAX,A.en+v);this.e('energy',{side,en:A.en})}
    }
  }
  armUsed(A){A.shots=(A.shots||0)+1;A.run=(A.run||0)+1;A.braced=false}
  *act(side,x){
    const A=this.a(side);if(A.c.hp<=0||this.over)return;if(A.stance){A.stance=0;this.e('stance',{side,on:0})}
    if(x.a==='move'){
      if(A.status==='shock'&&this.rng.chance(.25)){this.e('status',{side,s:'shock'});this.msg(`${nameOf(A.c)} is locked up by the shock!`);return}
      if(A.status==='chill'&&this.rng.chance(.15)){this.e('status',{side,s:'chill'});this.msg(`${nameOf(A.c)} is too cold to move!`);return}
      const m=A.c.mv[x.i];if(!m||A.en<costOf(A,m)){this.guard(side);return}
      yield*this.useMove(side,m);if(m.p>0&&(has(A,'double')&&this.rng.chance(.25)||swordOf(A).again&&this.rng.chance(swordOf(A).again)))yield*this.useMove(side,m,{free:1,again:1,k:.6});
    }
    if(x.a==='guard')this.guard(side);
    if(x.a==='chain')yield*this.dbChain(side);if(x.a==='combo')yield*this.dbCombo(side,x.list||[]);
  }
  /* spend a full Spirit bar: three turns of raised stats and half-price moves */
  awaken(side){const b=this.a(side);b.aw=3;b.sp=0;this.e('sp',{side,sp:0});this.e('awaken',{side,on:1});this.msg(`${nameOf(b.c)} awakens!`)}
  guard(side){const A=this.a(side);A.guard=true;if(this.opt.bm==='death'&&side===0)this.dbSave(0,3);A.braced=true;A.run=0;A.en=Math.min(EN_MAX,A.en+4);this.e('guard',{side});this.e('energy',{side,en:A.en});this.msg(`${nameOf(A.c)} braces and catches its breath.`)}
  swap(side,i,forced){const s=this.s[side];if(i===s.i||!s.team[i]||s.team[i].c.hp<=0)return;const o=this.a(side);o.st={atk:0,def:0,spd:0};o.shield=0;o.echo=null;o.stance=0;o.focus=0;o.seed=null;o.shots=0;o.run=0;o.braced=false;s.i=i;if(side===0)this.seen.add(i);this.e('swap',{side,i,forced});this.msg(side===0?(this.opt.myName?`${this.opt.myName} sends in ${nameOf(this.a(0).c)}!`:`Go, ${nameOf(this.a(0).c)}!`):this.opt.trainer?`${this.opt.foeName} sends out ${nameOf(this.a(1).c)}!`:this.opt.queen?this.s[1].i===this.s[1].team.length-1?(this.words('queenBattle')||`The court is broken. ${nameOf(this.a(1).c)} steps in herself!`):`${nameOf(this.a(1).c)} rushes in for the queen!`:`${nameOf(this.a(1).c)} charges in to avenge its mate!`)}
  /* how many pushes a second it takes just to hold the bar still, for each of the three locks */
sealCalm(item){const b=this.a(1),rar=b.c.sp>=0?this.opt.species[b.c.sp].rar:2;return clamp(((b.c.g.sz&&b.c.g.sz[0]>1.35?.1:0)+([.1,.3,.5,.6][rar])+.46*b.c.hp/maxHp(b.c))*(b.status?.82:1)-ITEMS[item].hold-b.crumbs*.04,.03,1.15)/(this.opt.odds||1)}
  sealNeed(item){const D=this.sealCalm(item);return[.45+1.3*D,.6+1.6*D,.75+1.95*D]}
  flush(){const e=this.ev;this.ev=[];return e}
  *turnOf(p){
    this.turn++;const r=this.rng;const boss=this.a(1);if(this.opt.boss&&!this.bossUp&&this.alive(1).length===1&&boss.c.hp<maxHp(boss.c)*.6){this.bossUp=true;this.awaken(1)}
    const f=this.ai();
    for(const s of[0,1])this.a(s).guard=false;
    if(p.a==='run'){const q=yield{kind:'chase',side:0,odds:clamp(.65+(eff(this.a(0),'spd')-eff(this.a(1),'spd'))/120,.4,.98)};if(q&&q.ok){this.over='run';this.msg('You got away.');return}this.msg(`${nameOf(this.a(1).c)} caught you. Back to it!`)}
    if(p.a==='swap')this.swap(0,p.i);
    if(p.a==='item'){const b=this.s[0].team[p.on??this.s[0].i];if(p.id==='tonic'){if(b===this.a(0))this.heal(0,maxHp(b.c)*.6);else b.c.hp=Math.min(maxHp(b.c),b.c.hp+Math.round(maxHp(b.c)*.6));this.msg(`${nameOf(b.c)} drinks a Tonic.`)}if(p.id==='revive'){b.c.hp=Math.round(maxHp(b.c)/2);this.msg(`${nameOf(b.c)} is back on its feet.`)}}
    if(p.a==='ring'){const b=this.a(1);this.msg(`You throw a ${ITEMS[p.id].n}!`);const q=yield{kind:'seal',side:0,id:p.id,need:this.sealNeed(p.id),panic:.82+.5*this.sealCalm(p.id)};if(q.ok){if(this.tf&&tfSealNext(this))return;this.over='tame';this.msg(`${nameOf(b.c)}'s soul is sealed in the ring!`);return}b.crumbs+=1+q.lv;if(q.panic){b.brk=(b.brk||0)+1;if(b.brk>1&&!this.opt.mates){this.msg(`${nameOf(b.c)} tears out of the ring and bolts!`);this.e('flee',{side:1});this.over='fled';return}this.msg(this.opt.mates?`${nameOf(b.c)} panics and tears out of the ring!`:`${nameOf(b.c)} panics and tears out! Once more and it will run.`)}else this.msg(['The ring slips right off.','One lock held. Then the ring snapped.','Two locks held! It broke free on the third.'][q.lv]);const w=r.chance(.4)&&this.words('ringTaunt');if(w)this.msg(w)}
    const pr=(s,x)=>{if(x.a==='guard')return 90;/* a string of blows is one breath: nobody cuts into it. Being faster is worth AP instead, see dbReset */if(x.a==='chain'||x.a==='combo')return 95;if(!['move','chain','combo'].includes(x.a))return 99;const b=this.a(s),m=x.a==='move'?b.c.mv[x.i]:null;return(this.clPace?this.clPace(s,x):0)+(m&&m.fx.some(q=>q[0]==='first')?10:0)+(has(b,'warp')&&r.chance(.3)?20:0)+eff(b,'spd')/1e4+r()/1e6};
    const order=[[0,p],[1,f]].map(([s,x])=>[pr(s,x),s,x]).sort((a,b)=>b[0]-a[0]);
    for(const[,s,x]of order){
      const was=this.a(s);
      if(['move','guard','chain','combo'].includes(x.a))yield*this.act(s,x);
      this.downs();if(this.over)return;
      if(this.a(s)===was&&has(was,'chrono')&&(was.turns+1)%3===0&&x.a==='move'&&was.c.hp>0&&this.a(1-s).c.hp>0){this.msg(`${nameOf(was.c)} bends time!`);const m=was.c.mv[x.i];if(m)yield*this.useMove(s,m,{free:1,k:.8});this.downs();if(this.over)return}
    }
    for(const s of[0,1]){const b=this.a(s);if(b.c.hp<=0)continue;b.turns++;
      if(b.echo){const m=b.echo;b.echo=null;if(this.a(1-s).c.hp>0)yield*this.useMove(s,m,{free:1,echo:1,k:.5})}
      {const w=swordOf(b),D=this.a(1-s);if(w.drone&&D.c.hp>0){this.e('arm',{side:s,kind:'drone'});this.hurt(1-s,((2*b.c.lv/5+2)*60*eff(b,'atk')/eff(D,'def')/60+2)*w.drone,'arm');this.msg(`${SWORDS[b.c.w].n} takes a shot of its own.`);if(D.c.hp<=0)this.downs();if(this.over)return}}
      if(b.status==='burn'||b.status==='venom'){this.hurt(s,maxHp(b.c)*(b.status==='burn'?.06:.085),b.status);this.msg(`${nameOf(b.c)} is hurt by ${b.status==='burn'?'its burn':'poison'}.`)}
      if(b.seed&&b.c.hp>0){const n=this.hurt(s,maxHp(b.c)*b.seed.v/100,'venom');this.msg(`${nameOf(b.c)} is being sapped.`);if(this.a(1-s).c.hp>0)this.heal(1-s,n);if(--b.seed.t<=0)b.seed=null;if(b.c.hp<=0)continue}
      if(b.status&&--b.stT<=0){b.status=null;this.e('status',{side:s,s:null});this.msg(`${nameOf(b.c)} shakes it off.`)}
      if(b.c.hp>0&&has(b,'regrow'))this.heal(s,maxHp(b.c)*.055);
      b.en=Math.min(EN_MAX,b.en+3+(has(b,'battery')?1:0));this.e('energy',{side:s,en:b.en});
      if(b.aw&&--b.aw===0){this.e('awaken',{side:s,on:0});this.msg(`${nameOf(b.c)} settles down.`)}
    }
    for(const q of[...this.bombs]){if(--q.t>0){this.e('bomb',{side:1-q.side,t:q.t,m:q.m,tick:1});continue}this.bombs.splice(this.bombs.indexOf(q),1);this.e('bomb',{side:1-q.side,t:0,m:q.m});if(this.a(q.side).c.hp>0&&this.a(1-q.side).c.hp>0){this.msg(`${q.m.n} goes off!`);yield*this.useMove(q.side,q.m,{free:1,boom:1,k:q.k})}}
    if(this.wx&&--this.wx.t<=0){this.msg({heat:'The heat breaks.',rain:'The rain stops.',gale:'The wind drops.',dusk:'The light comes back.',aurora:'The aurora fades.'}[this.wx.k]);this.wx=null;this.e('weather',{k:null})}
    this.downs();return;
  }
  words(k,n){return typeof quip==='function'?quip(k,this.a(1).c,n):''}
  downs(){
    /* the foe is checked twice: your own monster's last blast can take it down */
    for(const s of[1,0,1]){const b=this.a(s);if(b.c.hp>0||b.down)continue;
      if(has(b,'phoenix')&&!b.phoenix){b.phoenix=true;b.status=null;b.c.hp=Math.round(maxHp(b.c)*.4);this.e('hp',{side:s,hp:b.c.hp,amt:b.c.hp});this.e('status',{side:s,s:null});this.msg(`${nameOf(b.c)} rises from the ashes!`);continue}
      b.down=true;this.e('faint',{side:s});this.msg(`${nameOf(b.c)} is worn out!`);
      if(has(b,'volatile')&&this.a(1-s).c.hp>0){this.msg(`${nameOf(b.c)} explodes!`);this.hurt(1-s,maxHp(this.a(1-s).c)*.25,'boom')}
      if(s===1)this.reward(b.c);
    }
    if(!this.alive(1).length){if(!this.alive(0).length)this.alive0=0;this.over='win';return}
    if(!this.alive(0).length){this.over='lose';return}
    if(this.a(1).c.hp<=0){const s=this.s[1];let i=s.team.findIndex(b=>b.c.hp>0);if(this.opt.smart&&!this.opt.queen){let best=-1;s.team.forEach((b,j)=>{if(b.c.hp<=0)return;const v=Math.max(...b.c.mv.map(m=>this.raw(b,this.a(0),m).d));if(v>best){best=v;i=j}})}this.swap(1,i,true)}
    if(this.a(0).c.hp<=0)this.needSwap=true;
  }
  reward(foe){
    if(this.opt.spectate)return;
    for(const[i,b]of this.s[0].team.entries()){const c=b.c;if(c.hp<=0)continue;
      let x=(16+8.5*foe.lv)*(this.seen.has(i)?1:.7)*(this.opt.trainer?1.3:1)*(foe.sp<0?1.15:1);if(foe.lv>c.lv)x*=1+Math.min(1.2,(foe.lv-c.lv)*.13);else x*=Math.max(.25,1-(c.lv-foe.lv)*.1);
      if(c.love>=200)x*=1.15;if(typeof battleLove==='function')battleLove(c);const up=gainXp(c,Math.round(x));this.e('xp',{i,x:Math.round(x)});for(const u of up)this.e('level',{i,...u});
    }
  }
  ai(side=1){
    const A=this.a(side),D=this.a(1-side),r=this.rng,hp=A.c.hp/maxHp(A.c),sm=this.opt.smart?1:.35;let best={a:'guard'},bs=A.en<=2?14:4;
    A.c.mv.forEach((m,i)=>{if(costOf(A,m)>A.en)return;let s;
      if(m.p){const d=this.raw(A,D,m).d*m.acc/100;s=Math.min(1.15,d/Math.max(1,D.c.hp))*100-m.c*1.4;if(d>=D.c.hp)s+=25;for(const[k,v]of m.fx){if(k==='drain')s+=(1-hp)*18;if(FOE_FX.includes(k)&&!D.status)s+=v*.08;if(k==='bomb')s=s*.72-(this.bombs.some(q=>q.side===side)?25:0);if(k==='recoil')s-=(1-hp)*v*.6;if(k==='seed'&&!D.seed)s+=5;if(k==='tire'&&D.en>1)s+=5;if(k==='counter')s+=5}}
      else{s=0;for(const[k,v]of m.fx){if(k==='heal'||k==='shield')s+=(k==='shield'&&A.shield)?0:(1-hp)*v*1.5;if(k.endsWith('Up'))s+=hp>.6&&A.st[k.slice(0,3)]<1?20*v:0;if(k.endsWith('Dn'))s+=D.st[k.slice(0,3)]>-1?.14*v:0;if(['burn','venom','chill','shock'].includes(k))s+=!D.status?.26*v:0;const S=b=>b.st.atk+b.st.def+b.st.spd;if(k==='counter')s+=.4*v;if(k==='seed'&&!D.seed)s+=3*v;if(k==='focus')s+=A.focus||hp<.4?0:.24*v;if(k==='cleanse')s+=A.status||S(A)<0||A.seed?24:0;if(k==='swapSt')s+=(S(D)-S(A))*14;if(k==='copySt')s+=Math.max(0,S(D))*12;if(WEATHER[k]&&(!this.wx||this.wx.k!==k))s+=typesOf(A.c).some(t=>WEATHER[k].up.includes(t))?16:4}}
      // In long team bouts stop scoring a full heal above every damaging move.
      if(this.tf&&this.turn>30&&!m.p&&m.fx.some(([k])=>k==='heal'))s-=Math.min(65,(this.turn-30)*2);
      s+=r()*30*(1.2-sm);if(s>bs){bs=s;best={a:'move',i}}});
    return best;
  }
}
function gainXp(c,x){
  const ups=[];c.xp+=x;while(c.xp>=xpNeed(c.lv)&&c.lv<unCap()){c.xp-=xpNeed(c.lv);const o=maxHp(c);c.lv++;c.hp+=maxHp(c)-o;const got=[],chip=[];
    if(c.lv>=22&&!c.sig){c.sig=1;const g=sigOf(typesOf(c)[0]);if(g&&!c.mv.some(k=>k.n===g.n))c.learn.push([c.lv,g.n])}
    c.learn=c.learn.filter(([l,n])=>{if(l>c.lv)return true;const m=baseMove(n);if(c.mv.some(k=>k.n===n))return false;if(c.mv.length<4){c.mv.push(m);got.push(n)}else chip.push(m);return false});ups.push({lv:c.lv,got,chip})}
  return ups;
}
/* teams for people you meet */
function trainerTeam(w,species,n){
  const r=makeRng(w.seed+n.id),pool=wildPool(species,w.biome(n.x,n.y)),t=[];
  for(let i=0;i<n.size;i++){const id=+r.weighted(pool);let c=spawn(species[id],Math.max(3,n.lv-(i<n.size-1?1:0)),r);if(n.hyb&&i===n.size-1){const o=spawn(species[+r.weighted(pool)],n.lv,r);c=breed(c,o,r,.3).c;c.lv=n.lv}if(n.sw&&i===n.size-1){c.w=r.pick(['gladius','jian','shamshir','rapier','khopesh']);if(n.lv>7&&hashStr(w.seed+n.id+'arm')%4)c.w=armFor(w.seed+n.id,n.lv)}c.hp=maxHp(c);t.push(c)}
  return t;
}
const unCap=()=>typeof S!=='undefined'&&S&&S.un&&S.un.f>0?60:50;   /* level 60 once you have seen the second round of the Underneath */
function boostMoves(c,r,k){for(let i=0;i<k;i++){const a=r.pick(c.mv),b=r.pick(c.mv.filter(m=>m!==a));if(!b)return;const f=fuseMoves(a,b,r,.4).move;if(f.p||!c.mv.some(m=>m.p>0&&m!==a&&m!==b)){c.mv=c.mv.filter(m=>m!==a);c.mv.push(f)}}}
const CUP_STYLE=['Champion','Alchemist','Beast Whisperer','Gene Baron','Storm Rider','Night Gardener','Iron Chef','Ringmaster'];
function cupRival(species,seed,round,cup){
  const r=makeRng(seed+'|cup'+cup+'r'+round),lv=[12,14,16][round]+cup*5,t=[];const n=3;
  const pool=species.filter(s=>!s.queen&&!s.titan&&s.rar<=(round===2?3:2)&&(round||s.rar<2));
  for(let i=0;i<n;i++){let c=spawn(r.pick(pool),lv,r);const fusing=round===2?i>=1:round===1?i===2:false;if(fusing||cup>0&&i>0){const k=[c,spawn(r.pick(pool),lv,r)];if(round===2)k.push(spawn(r.pick(pool),lv,r));c=fuse(k,autoPick(k),r,.3+round*.1).c}c.lv=lv+(i===2?1:0);c.learn=[];if(round||cup)boostMoves(c,r,round+cup>2?2:1);if(i===2||cup>0&&i>0)c.w=r.pick(round===2?['claymore','flamberge','katana']:['rapier','khopesh','ida','macuahuitl']);if(c.w&&i<2)c.w=armFor(seed+cup+round+i,lv);c.hp=maxHp(c);t.push(c)}
  return{team:t,lv};
}
