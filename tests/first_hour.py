"""A robot lives through the first hour: a new island, the normal opening, then ribbons 0 to 3 on foot. It writes down when each story person turns up, and where.
The walking, arrive(), raTick, sgStep, sgNext, the rooms and the innkeeper are the real ones. Fights are won at once, and a scene is over at once (its flags are set; first answers are taken).
  python3 tests/first_hour.py              all four players, then the probes
  python3 tests/first_hour.py quick,rusher only those     --log prints every event line     --real plays the scenes for real (slow)
quick, normal, slow: 250, 700 and 1700 steps of pottering about before each ribbon; they go to anybody they can see, one errand later.
rusher: 60 steps before each ribbon, and only stops for people in the way.   city: like normal, but spends its ribbons inside the big cities."""
import sys,json
from story_h import *
ROBOT=r"""()=>{
 const MARK='c60 c61 c62 c63'.split(' '),POST=new Set(['painter','court','brew','knight','fuse','shop']),w8=ms=>new Promise(r=>setTimeout(r,ms));
 window.R={log:[],near:{},max:{},stuck:0,busy:0,open:{},end:null,err:[],rib0:0};const L=R.log,where=()=>room?'in '+room.b.k+' '+room.b.town:CT.on?'city '+CT.c:(W.townAt(S.x,S.y)||{id:'road'}).id;
 window.CLEAN=()=>{for(const k in S.sg)delete S.sg[k];for(const k in S.ra)delete S.ra[k]};
 if(!window.REAL){const flags=(a,got)=>{if(!Array.isArray(a))return;if(a[0]==='flag'&&typeof a[1]==='string'){if(!got[a[1]]){got[a[1]]=1;sgS().flag[a[1]]=a[2]??1}return}for(const q of a)flags(q,got)};sgRun=async s=>{flags(s,{});await w8(1);return true}}
 const op=sgPlay;sgPlay=async(e,m)=>{const T=S.steps,q={id:e.id,ev:'start',s:T,rib:ribN(),at:where(),how:R.how||'self',mode0:mode,since:R.end==null?null:T-R.end,room:room?room.b.k:''};if(sgBusy)R.err.push('sgPlay while busy '+e.id);if(R.fight)R.err.push('sgPlay in a fight '+e.id);L.push(q);const r=await op(e,m);R.end=S.steps;R.how='';q.done=sgS().done[e.id]?1:0;return r};
 window.PICK=0;startBattle=async(p,t)=>{R.fight=1;await w8(5);R.fight=0;return{over:'win',b:{opt:{noScar:1},s:[{team:p.map(c=>({c}))},{team:t.map(c=>({c}))}]}}};
 setInterval(()=>{if(!window.PUMP)return;try{if(sgBusy)dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true}));for(let i=0;i<4&&NEXT();i++);if(mode==='world'&&!$('sheet').hidden)closePanel()}catch(e){}},12);
 const free=async()=>{const t=performance.now();while(!(mode==='world'&&$('talk').hidden&&$('sheet').hidden&&!sgBusy&&!R.fight)){await w8(8);if(performance.now()-t>(window.REAL?120000:15000)){R.err.push('stuck '+mode+' '+S.steps+' '+$('said').textContent.slice(0,60));mode='world';$('talk').hidden=true;return}}};
 /* who stands where, at every step */
 const look=()=>{
  if(!CT.on||S.steps%3===0){raT=0;raTick(1)}
  const open=raOpenList(),now=new Set(open.map(e=>e.id));if(raSum)now.add(raSum.e.id);for(const id of now)if(!R.open[id]){R.open[id]=1;const e=SAGA.find(e=>e.id===id),w=raSum&&raSum.e.id===id?raSum.n:raWhere(e);L.push({id,ev:'open',s:S.steps,rib:ribN(),at:where(),n:w.n,d:Math.round(Math.hypot(w.x-S.x,w.y-S.y)),since:R.end==null?null:S.steps-R.end})}
  R.count=(R.count||0)+1;if(now.size)R.busy++;
  const T=CT.on?null:W.townAt(S.x,S.y);if(open.length>1&&!CT.on&&open.every(e=>{const w=raWhere(e);return Math.hypot(w.x-S.x,w.y-S.y)>70}))R.stuck++;
  if(room){const M=room.npcs.filter(n=>n.ra&&n.mark);pairs(M,room.npcs,'room');return}
  const M=[...raList.values()].filter(n=>n.mark),by={};for(const n of M){const t=n.town||'road';by[t]=(by[t]||0)+1}for(const e of open){const w=raWhere(e);if(w.room)by[w.room.town]=(by[w.room.town]||0)+1}for(const t in by){const k=ribN();R.max[k]=Math.max(R.max[k]||0,by[t])}
  for(const e of open){const w=raWhere(e);if(!w.out&&!w.far&&!w.room&&Math.hypot(w.x-S.x,w.y-S.y)<55&&!(S.x===w.x&&S.y===w.y)&&!raList.get('ra_'+e.id))R.near['NOT THERE '+e.id]=(R.near['NOT THERE '+e.id]||0)+1}
  pairs(M,W.npcs,'')};
 const pairs=(M,N,t)=>{for(const m of M)for(const n of N){if(n===m||n.mark&&n.ra&&n.id<m.id)continue;const dx=Math.abs(n.x-m.x),dy=Math.abs(n.y-m.y),d=Math.max(dx,dy);if(d>(n.ra&&n.mark?3:1))continue;const kind=n.ra&&n.mark?'two marks':POST.has(n.q)?'midnight post':n.ra?'idle rival':n.trainer?'trainer':'townsperson',k=`${t}${kind}: ${m.id} / ${n.n} ${d} apart`;R.near[k]=(R.near[k]||0)+1}};
 const step=async d=>{const x=S.x,y=S.y;if(!tryStep(d,true)||S.x===x&&S.y===y)return false;P.t=1;P.fx=S.x;P.fy=S.y;arrive();look();if(mode!=='world'||sgBusy)await free();return true};
 const bfs=(tx,ty,near)=>{const w=W.I(0,1),from=new Map([[W.I(S.x,S.y),-1]]),q=[[S.x,S.y]];for(let h=0;h<q.length&&h<260000;h++){const[x,y]=q[h];if(Math.abs(x-tx)+Math.abs(y-ty)<=near){const p=[];let i=W.I(x,y);while(from.get(i)!==-1){p.unshift(i);i=from.get(i)}return p}for(const[u,v]of DIRS){const X=x+u,Y=y+v,i=W.I(X,Y);if(from.has(i)||solidAt(X,Y))continue;from.set(i,W.I(x,y));q.push([X,Y])}}return null};
 /* walk there. cb: asked at each step, true breaks off */
 const walk=async(tx,ty,near=0,cb)=>{for(let t=0;t<6;t++){const p=CT.on?findPath(tx,ty,near>0).p:bfs(tx,ty,near);if(!p||!p.length)return Math.abs(S.x-tx)+Math.abs(S.y-ty)<=Math.max(near,1);const w=W.I(0,1),ox=CT.ox,oy=CT.oy;let ok=1;for(const i of p){const x=i%w,y=Math.floor(i/w),d=DIRS.findIndex(([u,v])=>S.x+u===x&&S.y+v===y);if(d<0||!await step(d)){ok=0;break}if(CT.on&&(ox!==CT.ox||oy!==CT.oy)){tx-=CT.ox-ox;ty-=CT.oy-oy;ok=0;break}if(cb&&cb())return false}if(ok)return true;await w8(1)}return false};
 const goIn=async b=>{if(!await walk(b.dx,b.dy+1))return false;enterRoom(b);const t=performance.now();while(!room&&performance.now()-t<4000)await w8(10);if(!room)return false;await w8(1000);await free();if(room)look();return!!room};
 const goOut=async()=>{if(!room)return;const y=room.h;S.x=room.ex;S.y=y;P.t=1;closeRoom();await w8(5);await free();S.steps+=6;look()};
 const sleep=async()=>{const t=W.townAt(S.x,S.y),b=t&&!CT.on&&W.buildings.find(b=>b.town===t.id&&b.k==='rest');if(!b||!await goIn(b))return;await meetRoom();R.how='sleep';await restHouse();mode='world';await free();R.how='';R.slept=S.steps;await goOut()};
 const meetRoom=async()=>{const n=room&&room.npcs.find(n=>n.ra&&n.mark);if(!n)return false;S.steps+=6;R.how='talk';const q=n.act();await q;await free();return true};
 const seen=far=>{let b=null,bd=far;for(const n of raList.values()){if(!n.mark)continue;const d=Math.hypot(n.x-S.x,n.y-S.y);if(d<bd){bd=d;b={n}}}if(!CT.on)for(const e of raOpenList()){const w=raWhere(e);if(w.room){const d=Math.hypot(w.x-S.x,w.y-S.y);if(d<bd){bd=d;b={b:w.room}}}}return b};
 const meet=async far=>{const q=seen(far);if(!q)return false;if(q.b){if(await goIn(q.b)){await meetRoom();await goOut();return true}return false}const id=q.n.id;if(!await walk(q.n.x,q.n.y,1))return false;const n=raList.get(id);if(!n)return false;R.how=id.startsWith('ras_')?'came up':'talk';await n.act();await free();return true};
 const rng=makeRng('robot');
 /* pottering about: a door, a walk out of town and back, a door... */
 const potter=async(N,far,tid)=>{const end=S.steps+N;let k=0;while(S.steps<end){k++;if(await meet(far)&&S.steps>=end)break;if(S.steps-(R.slept||0)>330&&!CT.on&&W.townAt(S.x,S.y))await sleep();if(S.steps>=end)break;const s0=S.steps,stop=()=>S.steps>=end||far<20&&!!seen(far);
   if(CT.on){await walk(clamp(S.x+rng.int(-26,26),20,W.I(0,1)-20),clamp(S.y+rng.int(-26,26),20,200),1,stop)}
   else{const B=W.buildings.filter(b=>b.town===tid&&['shop','smith','arcade','ranch','factory','fusion','house','stadium'].includes(b.k)),t=W.towns.find(t=>t.id===tid);
    if(k%3){const b=rng.pick(B);await walk(b.dx,b.dy+1,0,stop)}else{let q=null;for(let i=0;i<300&&!q;i++){const x=t.x+rng.int(-52,52),y=t.y+rng.int(-42,42);if(W.inb(x,y)&&!solidAt(x,y)&&!W.townAt(x,y)&&W.dist[W.I(x,y)]>=0)q=[x,y]}if(q)await walk(q[0],q[1],0,stop)}}
   if(S.steps===s0){S.steps+=2;look();await w8(1)}}};
 const travel=async(id,far)=>{const b=W.buildings.find(b=>b.town===id&&b.k==='rest');for(let i=0;i<30;i++){if(await walk(b.dx,b.dy+2,1,()=>!!seen(far)&&R.skip!==S.steps))return;if(!await meet(far)){R.skip=S.steps;if(!await walk(b.dx,b.dy+2,1))return;return}}};
 const win=id=>{rib().won[id]=1;S.omen=0;L.push({id:'ribbon '+ribN(),ev:'ribbon',s:S.steps,rib:ribN(),at:where()});R.rib0=S.steps;hud()};
 window.LIVE=async(N,far,city)=>{window.PUMP=1;await free();L.push({id:'first free step',ev:'ribbon',s:S.steps,rib:0,at:where()});look();
  await potter(N,far,'a');const T=['b','c','e'];for(let i=0;i<3;i++){await travel(T[i],Math.min(far,24));await potter(city?20:N*.4,far,T[i]);if(city)CT.enter(T[i],'gate');if(city)await potter(N*.4,far,T[i]);while(S.party.length<Math.min(3,i+2))S.party.push(spawn(SP[[20,41,7][S.party.length]],8+i*4,makeRng('p'+i)));win(T[i]);await potter(N*.6,far,T[i]);if(city)CT.leave()}
  await potter(N,far,'e');window.PUMP=0;return 1};
 return 1}"""
PROBE=r"""async()=>{const w8=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ALL=SAGA.map(e=>e.id),b=W.buildings.find(b=>b.k==='shop'&&b.town==='a'),RB={'c60.lamb':0,'c61.bridge':1,'c62.well':2};
 let road=null;for(let r=30;r<60&&!road;r++)for(let a=0;a<64&&!road;a++){const x=Math.round(93+Math.cos(a/10)*r),y=Math.round(391+Math.sin(a/10)*r);if(W.inb(x,y)&&!solidAt(x,y)&&!W.townAt(x,y)&&W.dist[W.I(x,y)]>=0)road=[x,y]}
 let hit=[];const op=sgPlay;sgPlay=async e=>{hit.push(e.id)};
 for(const id of['c60.lamb','c61.bridge']){
  const set=()=>{const w=rib().won;for(const k in w)delete w[k];for(const k of['b','c'].slice(0,RB[id]))w[k]=1;for(const k of ALL)sgS().done[k]=1;delete sgS().done[id];place(road[0],road[1]);S.steps=Math.ceil(S.steps/5)*5+1000;sgS().T=S.bondT=S.steps-400;roam.length=0;mode='world';$('talk').hidden=true;$('sheet').hidden=true;hit=[];if(raSum){raTake(raSum.n.id);raSum=null}};
  const tryIt=async(n,f,g)=>{set();f();sgStep();await w8(300);out.push([id,n,raSum?'waits with a mark':hit.length?'STARTS':'no']);g&&g()};
  await tryIt('free, on the road',()=>{});await tryIt('somebody is talking',()=>{mode='talk';$('talk').hidden=false});await tryIt('a panel is open',()=>{$('sheet').hidden=false});await tryIt('in a battle',()=>{mode='battle'});
  await tryIt('in a shop',()=>{room=makeRoom(b)},()=>{room=null});await tryIt('10 steps after a scene',()=>{sgS().T=S.steps-10});await tryIt('40 steps after a scene',()=>{sgS().T=S.steps-40});await tryIt('in a town',()=>{place(b.dx,b.dy+2)})}
 const s=(T,mode_)=>{const w=rib().won;for(const k in w)delete w[k];w.b=w.c=1;for(const k of ALL)sgS().done[k]=1;delete sgS().done['c62.well'];sgS().flag.ev_well=1;S.steps+=1000;sgS().T=S.bondT=S.steps-T;return(sgNext(['sleep'],null)||{}).id||'no'};
 out.push(['c62.well','asleep, 10 steps after a scene',s(10)],['c62.well','asleep, 25 steps after a scene',s(25)]);delete sgS().done['c02.roof'];S.steps+=1000;const w=rib().won;w.e=1;out.push(['c62.well','c02.roof also ready',(sgNext(['sleep'],null)||{}).id]);sgPlay=op;return out}"""
WHO={'quick':(250,45,0),'normal':(700,45,0),'slow':(1700,45,0),'rusher':(60,9,0),'city':(700,45,1)}
def live(p,k,log,real):
    b,pg=boot(p,480,270,still=True);E=pg.evaluate;E("()=>{window.GFX_LOCK=1;setGfx({lines:120,aa:0})}");E("r=>{window.REAL=r}",real);E(ROBOT)
    N,far,city=WHO[k];E("a=>{window.OK=0;LIVE(...a).then(()=>OK=1,e=>OK=String(e&&e.stack||e))}",[N,far,city]);t=time.time()
    while time.time()-t<(560 if real else 240):
        pg.wait_for_timeout(400);o=E("()=>OK")
        if o:break
    r=E("()=>({R,steps:S.steps,rib:ribN(),done:Object.keys(sgS().done),flag:sgS().flag,ev:SAGA.filter(e=>/^c6[0-3]/.test(e.id)).map(e=>[e.id,e.if.rib,(e.if.has||[]).filter(h=>/^c|^ev/.test(h))])})");b.close();show_(k,o,r,time.time()-t,pg.bad,log);return r
def show_(k,ok,r,sec,bad,log):
    R=r['R'];L=R['log'];print(f"\n=== {k}: {'finished' if ok==1 else 'NOT FINISHED '+str(ok)[:300]}, {r['steps']} steps, {r['rib']} ribbons, {round(sec)} s")
    if log:
        for q in L:print('  ',q['s'],'r%s'%q['rib'],q['ev'],q['id'],q.get('how',''),q['at'],q.get('n') or '','d%s'%q['d'] if 'd' in q else '','since %s'%q['since'] if q.get('since') is not None else '')
    st=[q for q in L if q['ev']=='start'];op={q['id']:q['s'] for q in L if q['ev']=='open'};free=next(q['s'] for q in L if q['ev']=='ribbon')
    marks=[q for q in st if q['how'] in('talk','came up')];ol=[q for q in L if q['ev']=='open']
    print('  first person: waiting after',ol[0]['s']-free if ol else '-','steps,',(ol[0]['id'],ol[0]['d']) if ol else '','tiles off; met after',marks[0]['s']-free if marks else '-')
    for n in range(4):
        a=[q['s'] for q in marks if q['rib']==n];g=[y-x for x,y in zip(a,a[1:])];e=[q['s'] for q in L if q['ev']=='ribbon' and q['rib']==n][:1];x=[q['s'] for q in L if q['ev']=='ribbon' and q['rib']==n+1][:1] or [r['steps']]
        print(f"  ribbon {n}: {x[0]-e[0] if e else '-'} steps, {len(a)} people met, steps between them {g}",'median',sorted(g)[len(g)//2] if g else '-',', most marks in one town',R['max'].get(str(n),0))
    print('  self-started:',[(q['id'],'r%s'%q['rib'],q['at'],q['how'],'%s after the last scene'%q['since']) for q in st if q['id'] in('c60.lamb','c61.bridge','c62.well') or q['how'] not in('talk','came up')])
    d=set(r['done']);lost=[];can=lambda h:h in d or h in r['flag']
    for i,rb,has in r['ev']:
        if i not in d:lost.append(i+(' LOST' if rb[1]<r['rib'] or any(not can(h) for h in has) and i in LOSTBY(r,d) else ' still open'))
    print('  not seen yet:',lost);print('  nobody available:',round(100-100*R['busy']/max(1,R['count'])),'% of steps; both places held by people more than 70 tiles away:',R['stuck'],'steps')
    print('  too close:',R['near'] or 'never');print('  errors:',R['err'][:6],bad[:3])
FLAGBY={'ev_gold':'c60.gold','ev_photo':'c60.photo','ev_well':'c60.well'}
def LOSTBY(r,d):
    win={i:rb for i,rb,_ in r['ev']};has={i:h for i,_,h in r['ev']};out=set()
    for _ in range(3):
        for i in win:
            if i not in d and (win[i][1]<r['rib'] or any(FLAGBY.get(h,h) in out for h in has[i])):out.add(i)
    return out
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x[:2]!='--'];ks=a[0].split(',') if a else ['quick','normal','slow','rusher','city','probe']
    with sync_playwright() as p:
        for k in ks:
            if k=='probe':
                b,pg=boot(p,480,270,still=True);print('\n=== probes: may it start?')
                for q in pg.evaluate(PROBE):print('  ',q)
                b.close()
            else:live(p,k,'--log' in sys.argv,'--real' in sys.argv)
