"""The city bus, from the depot to the last stop. python3 tests/bus.py [folder for pictures]
Most of it runs on a clock that the test winds by hand (Z.go), so it does not depend on how fast this computer draws."""
import sys,os,re;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else ''
bad=[];n_ok=[0]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260] if x!='' else '',flush=True)
    if v:n_ok[0]+=1
    else:bad.append(n)
SETUP="""()=>{window.Z={};const u=update,d=drawWorld;let hand=0;
Z.hand=v=>{hand=v};update=dt=>hand&&!Z.in?undefined:u(dt);drawWorld=(n,dt)=>hand&&!Z.in?undefined:d(n,dt);
/* one step of the game without the picture */
Z.step=dt=>{Z.in=1;try{update(dt);bzTick(dt);if(CT.on&&!room)ctTraffic(dt);if(mode!=='pause')S.clock+=dt}finally{Z.in=0}};
Z.go=(s,f,dt=.05)=>{const n=Math.round(s/dt);for(let i=0;i<n;i++){Z.step(dt);if(f&&f(i*dt))return i*dt}return f?-1:s};
Z.quiet=()=>{for(let i=0;i<30&&!$('talk').hidden;i++){const c=$('choices').lastElementChild;if(c)c.click();else if(talkNext)talkNext()}closePanel();for(const n of CT.CW.npcs)n.wander=0};
/* stand next to the post of stop k. With a time, wind the clock to that many seconds before a bus leaves */
Z.at=(k,before)=>{const R=bzRoute(CT.c),s=R.stops[k];if(BZ.on)bzEnd(1);CT.go(s.kx,s.ky);S.x=P.fx=s.kx-CT.ox;S.y=P.fy=s.ky-CT.oy;P.t=1;P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};S.dir=s.r[0]<0?2:s.r[0]>0?1:s.r[1]<0?0:3;if(before!==undefined)S.clock+=((R.D[k]-before-bzNow())%25+25)%25;ctCars.length=0;Z.step(.001);return s.n};
Z.idx=()=>BZ.b.map(b=>b.k);Z.pick=t=>{const b=[...document.querySelectorAll('#choices button,#pbody button')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
}"""
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    def talk(t,ms=60):
        """press on until there is a button with these words, and press that"""
        for i in range(60):
            if E("t=>{const b=[...document.querySelectorAll('#choices button')].find(b=>b.textContent.includes(t));if(b){b.click();return 1}if(!$('talk').hidden&&talkNext)talkNext();return 0}",t):pg.wait_for_timeout(ms);return True
            pg.wait_for_timeout(ms)
        return False
    def hush():
        for i in range(60):
            if E("()=>$('talk').hidden"):return
            E("()=>talkNext&&talkNext()");pg.wait_for_timeout(50)
    E("()=>{CT.enter('c');S.coins=500;S.clock=100;S.text='instant'}");pg.wait_for_timeout(1500);E(SETUP);E("()=>{Z.hand(1);Z.quiet()}")
    # ---------- the road ----------
    r=E("""()=>{const out=[],M=BZ_M,o={},b={s:0};for(const c of Object.keys(BZ_NO)){const R=bzRoute(c);let bad=0,off=0,n=0,wet=0;for(let s=0;s<R.L;s+=.5){b.s=s;bzPlace(R,b);const S_=Math.sin(b.yaw),C_=Math.cos(b.yaw);
      for(const e of[-3.3,-2.2,-1.1,0,1.1,2.2,3.3])for(const w of[-.92,0,.92]){const x=Math.floor(b.x+S_*e+C_*w),y=Math.floor(b.z+C_*e-S_*w),q=ctBlock(c,x/96|0,y/96|0),i=(y%96)*96+x%96;n++;if(q.s[i])bad++;if(!q.g[i])wet++;if(q.g[i]!==G.PATH)off++}}
      let jump=0,last=null;for(let s=0;s<R.L+1;s+=.5){bzAt(R,s,o);if(last&&(Math.hypot(o.x-last[0],o.z-last[1])>.52||o.hx*last[2]+o.hz*last[3]<.985))jump++;last=[o.x,o.z,o.hx,o.hz]}
      out.push([c,R.stops.length,Math.round(R.L),bad,wet,off,jump,n])}return out}""")
    ok('all eight cities: the whole loop, every half tile, no wall and no water under the bus',all(q[3]==0 and q[4]==0 for q in r),[q[:6] for q in r]);ok('  it stays on tarmac',all(q[5]==0 for q in r));ok('  the line has no breaks',all(q[6]==0 for q in r));ok('  eight stops each',all(q[1]==8 for q in r))
    r=E("""()=>{const out=[];for(const c of Object.keys(BZ_NO)){const R=bzRoute(c),bad=[];for(const s of R.stops){for(const[x,y]of[...s.tiles,[s.kx,s.ky]]){const q=ctBlock(c,x/96|0,y/96|0),X=x%96,Y=y%96,i=Y*96+X;if(q.s[i]||!q.g[i]||q.g[i]===G.PATH||q.B.some(b=>b.dx===X&&b.dy+1===Y)||q.Si.some(z=>z.x===X&&z.y===Y))bad.push(s.n)}
      const l=R.legs[s.i];if(l.vc>17||l.vc<8)bad.push('speed '+l.vc)}if(new Set(R.stops.map(s=>s.n)).size!==8)bad.push('names');if(Math.abs(R.D[7]+R.legs[7].T+BZ_DW-125)>1e-6)bad.push('sum');if(R.D.some(d=>Math.abs(bzMins(d)-Math.round(bzMins(d)))>1e-6))bad.push('minutes');out.push([c,...bad])}return out}""")
    ok('stops stand on free pavement, clear of doors and signs, with sane speeds and whole minutes',all(len(q)==1 for q in r),r)
    r=E("""()=>{const R=bzRoute('c'),s0=R.stops[0];CT.go(s0.kx,s0.ky);const N=WW*WH,flood=()=>{const seen=new Uint8Array(N),q=[(s0.ky-CT.oy)*WW+s0.kx-CT.ox];seen[q[0]]=1;for(let k=0;k<q.length;k++)for(const e of[1,-1,WW,-WW]){const j=q[k]+e;if(j<0||j>=N||seen[j]||CTB.s[j]&&!W.npcs.some(n=>n.x===j%WW&&n.y===(j/WW|0)))continue;seen[j]=1;q.push(j)}return seen};
      const a=flood(),lost=R.stops.filter(s=>!a[(s.ky-CT.oy)*WW+s.kx-CT.ox]).map(s=>s.n);const tiles=R.stops.flatMap(s=>[...s.tiles,s.wait]).map(([x,y])=>(y-CT.oy)*WW+x-CT.ox),was=tiles.map(i=>CTB.s[i]);tiles.forEach(i=>CTB.s[i]=0);const z=flood();tiles.forEach((i,k)=>CTB.s[i]=was[k]);
      const doors=W.buildings.map(b=>(b.dy+1)*WW+b.dx);return{lost,shut:doors.filter(i=>z[i]&&!a[i]).length,doors:doors.filter(i=>a[i]).length,solid:was.filter(Boolean).length}}""")
    ok('every stop can be reached on foot',not r['lost'],r);ok('  and the shelters shut nobody in',r['shut']==0 and r['doors']>200)
    # ---------- the clock ----------
    r=E("""()=>{const R=bzRoute('c'),K=8;let worst=0,n=0,o={};for(let i=0;i<5;i++){let was=null;for(let t=0;t<=600;t+=.02){bzState(R,i,t,o);if(was!==null&&was>=0&&o.k<0){/* left stop was. Does the timetable know? */const L=bzNext(R,was,t-.3,1)[0];worst=Math.max(worst,Math.abs(L[0]-bzMins(t)));if(L[1]!==i)worst=99;n++}was=o.k}}return[n,worst]}""")
    ok('a whole day: 24 departures from each of 8 stops, all on the minute',r[0]>=190 and r[1]<.1,f'{r[0]} departures, worst {r[1]:.3f} minutes')
    r=E("""()=>{Z.at(4,3);S.coins=500;const late=[];let was=Z.idx(),four=0,wrong=0;Z.go(600,()=>{for(const b of BZ.b){if(was[b.i]>=0&&b.k<0){late.push(b.lag*2.4);if(was[b.i]===4)four++;if(b.lag<.3){const L=bzNext(bzRoute('c'),was[b.i],bzNow()-.6,1)[0];if(L[1]!==b.i||Math.abs(L[0]-bzMins(bzNow()))>1.6)wrong++}}}was=Z.idx()});late.sort((a,b)=>a-b);return[four,late.length,late.filter(v=>v<1).length,late[late.length-1],wrong]}""")
    ok('watching one stop for a day, with cars and people about: 24 buses, and they leave on time',r[0] in(24,25) and r[2]>=r[1]*.94 and r[3]<40 and r[4]==0,f'{r[2]} of {r[1]} departures within a minute, the worst {r[3]:.0f} minutes late (that is {r[3]/2.4:.0f} s)')
    r=E("""()=>{const o={},R=bzRoute('c'),a=[];for(const t of[12.3,250,599]){S.clock=t;Z.step(.0001);a.push(BZ.b.map(b=>[b.x,b.z].map(v=>Math.round(v*50)).join()).join('|'))}const again=[];for(const t of[599,12.3,250]){S.clock=t;Z.step(.0001);again.push(BZ.b.map(b=>[b.x,b.z].map(v=>Math.round(v*50)).join()).join('|'))}return a[0]===again[1]&&a[1]===again[2]&&a[2]===again[0]}""");ok('where the buses are depends on the clock and nothing else',r)
    # ---------- the timetable on the post ----------
    good=0;why=[]
    for k in range(8):
        E("k=>{Z.at(k,14);interact()}",k);pg.wait_for_timeout(60)
        T=E("()=>({t:$('ptitle').textContent,rows:[...document.querySelectorAll('.bzt tr')].map(r=>[...r.children].map(c=>c.textContent)),stops:[...document.querySelectorAll('.bzl span')].map(s=>s.textContent),lead:document.querySelector('#pbody p').textContent,h:$('sheet').hidden})")
        E("()=>closePanel()")
        q=E("""([k,m])=>{const t0=bzNow();const s=Z.go(26,()=>BZ.b.some(b=>b.k===k&&b.w>BZ_DW-.06));return bzHM(bzMins(bzNow())+.6)}""",[k,0])
        v=not T['h'] and len(T['rows'])==3 and len(T['stops'])==8 and T['rows'][0][0]==q and q[3:] in T['lead']
        good+=v
        if not v:why.append([k,q,T])
        if k==0:print('    ',T['t'],'|',T['lead'],'|',T['rows'])
    ok('the timetable at all eight stops says what the bus then does',good==8,why[:1])
    # ---------- there and back ----------
    res=[];coins0=E("()=>S.coins")
    for k in range(8):
        to=(k+1+k%3)%8
        E("k=>{Z.quiet();Z.at(k,3)}",k);c0=E("()=>S.coins");E("()=>{const d=Z.go(3,()=>bzDoor()&&bzDoor().open>.7);interact()}");
        t0=E("()=>S.clock");a=talk('Get on');pg.wait_for_timeout(120);clk=E("()=>S.clock");on=E("()=>[BZ.on,S.bz.on,S.coins,$('sheet').hidden]")
        nm=E("k=>bzRoute('c').stops[k].n",to);pk=E("t=>Z.pick(t)",nm)
        r=E("""to=>{const R=bzRoute('c');let far=0;const s=Z.go(140,()=>{if(BZ.on)far=Math.max(far,Math.abs(S.x+CT.ox-BZ.b[BZ.i].x),Math.abs(S.y+CT.oy-BZ.b[BZ.i].z));return !BZ.on});const z=R.stops[to],x=S.x+CT.ox,y=S.y+CT.oy;const at=Math.hypot(x-z.kx,y-z.ky),solid=!!CTB.s[S.y*WW+S.x],road=W.ground[W.I(S.x,S.y)]===G.PATH;let steps=0;const x0=S.x,y0=S.y;for(const d of[0,1,2,3,0,1,2,3]){if(tryStep(d,true)){steps++;P.t=1;P.fx=S.x;P.fy=S.y;arrive()}}return{s,at,solid,road,steps,far,on:BZ.on,free:isFree()}}""",to)
        res.append(a and on[0]==1 and on[1]==1 and on[2]==c0-3 and not on[3] and pk and r['s']>0 and r['at']<3 and not r['solid'] and not r['road'] and r['steps']>=2 and r['far']<2 and not r['on'] and r['free'])
        if not res[-1]:print('    ',k,to,a,on,c0,pk,r,E("()=>[mode,$('talk').hidden,BZ.b.map(b=>[b.k,b.w,b.open])]"))
        if k==0:ok('  the clock waits while you look for change',abs(clk-t0)<.06,clk-t0)
    ok('on at every stop, three coins, off at another one, and you can walk away',all(res),res)
    # ---------- the bell, the long way round, skipping ----------
    def board(k):
        E("k=>{Z.quiet();Z.at(k,3);Z.go(3,()=>bzDoor()&&bzDoor().open>.7);interact()}",k);v=talk('Get on') or talk('Show your');pg.wait_for_timeout(120);E("()=>closePanel()");return v and E("()=>BZ.on")==1
    board(2);E("()=>Z.go(4)");pg.keyboard.press('h');r=E("()=>[BZ.wantOff,BZ.b[BZ.i].next]");s=E("()=>[Z.go(20,()=>!BZ.on),Math.round(S.x+CT.ox),bzRoute('c').stops[3].kx]");ok('H rings the bell, and you are off at the next stop',r[0]==3 and r[1]==3 and s[0]>0 and abs(s[1]-s[2])<3,[r,s])
    board(5);t=E("()=>{const t0=S.clock;let n=0,l=BZ.b[BZ.i].k;Z.go(136,()=>{const k=BZ.b[BZ.i].k;if(k!==l&&k>=0)n++;l=k});return[BZ.on,n]}");ok('you may ride all the way round and nobody throws you out',t[0]==1 and t[1]>=8,t)
    ok('  the view changes with V',(pg.keyboard.press('v'),E("()=>BZ.view"))[1]==1);pg.keyboard.press('v')
    pg.keyboard.press(' ');pg.wait_for_timeout(60);ok('Space opens the list of stops',E("()=>!$('sheet').hidden&&document.querySelectorAll('.bzl button').length")==8);nm=E("()=>bzRoute('c').stops[1].n");E("t=>Z.pick(t)",nm);pg.keyboard.press(' ');pg.wait_for_timeout(60);E("()=>{Z.pick('Shut your eyes');}");pg.wait_for_timeout(700)
    r=E("()=>{const o={},b=BZ.b[BZ.i];const k=b.k,s=Z.go(4,()=>!BZ.on),q=bzRoute('c').stops[1];return[k,s,Math.abs(S.x+CT.ox-q.kx)+Math.abs(S.y+CT.oy-q.ky)]}");ok('shut your eyes and it is your stop',r[0]==1 and r[1]>=0 and r[2]<4,r)
    ok('X gets off as well',board(6) and (E("()=>Z.go(3)"),pg.keyboard.press('x'),E("()=>BZ.wantOff"))[2]==7 and E("()=>Z.go(25,()=>!BZ.on)")>0)
    # ---------- no money, season ticket ----------
    for word in('Sing','windscreen'):
        E("()=>{S.coins=1;Z.quiet();Z.at(3,3);Z.go(3,()=>bzDoor()&&bzDoor().open>.7);interact()}");v=talk(word);pg.wait_for_timeout(80);hush();pg.wait_for_timeout(120);ok(f'no money: {word.lower()}, and you are on',v and E("()=>BZ.on&&S.coins")==1);E("()=>{closePanel();bzEnd(0,3)}")
    E("()=>{S.coins=1;Z.quiet();Z.at(3,3);Z.go(3,()=>bzDoor()&&bzDoor().open>.7);interact()}");talk('I will walk');pg.wait_for_timeout(80);ok('  or you walk, and everything still works',E("()=>!BZ.on&&BZ.hold===null&&isFree()"))
    E("()=>{S.got.mtPass=1;Z.quiet();Z.at(3,3);Z.go(3,()=>bzDoor()&&bzDoor().open>.7);interact()}");talk('Show your season');pg.wait_for_timeout(120);ok('the season ticket covers it',E("()=>BZ.on&&S.coins")==1);E("()=>{closePanel();bzEnd(0,3);delete S.got.mtPass;S.coins=300}")
    # ---------- saving ----------
    E("()=>{Z.quiet();Z.at(6,12)}");r=E("""()=>{const me=[S.x+CT.ox,S.y+CT.oy],t=S.clock;save(true);const d=JSON.parse(JSON.stringify(readLocal()));loadGame(d);Z.quiet();Z.step(.0001);return[Math.max(...BZ.b.map(b=>{const o=bzState(bzRoute('c'),b.i,bzNow(),{});const d=Math.abs(o.s-b.s);return Math.min(d,bzRoute('c').L-d)}))<.2,CT.on,Math.abs(S.x+CT.ox-me[0])+Math.abs(S.y+CT.oy-me[1]),!BZ.on,Math.abs(S.clock-t)]}""");ok('saved and loaded at the stop: same place, every bus where the timetable wants it',r[0] and r[1] and r[2]<=1 and r[3] and r[4]<.1,r)
    ok('  and the bus still comes',E("()=>Z.go(26,()=>!!bzDoor())")>=0)
    board(0);E("()=>{bzAsk(3);Z.go(9)}");r=E("""()=>{const i=BZ.i;save(true);const d=JSON.parse(JSON.stringify(readLocal()));loadGame(d);const on=BZ.on;Z.quiet();Z.step(.0001);const b=BZ.b[BZ.i];return[on,BZ.i===i,Math.max(...BZ.b.map(b=>{const o=bzState(bzRoute('c'),b.i,bzNow(),{});const d=Math.abs(o.s-b.s);return Math.min(d,bzRoute('c').L-d)}))<.2?0:9,BZ.wantOff,!!BZ.hud]}""");s=E("()=>{const s=Z.go(260,()=>!BZ.on),q=bzRoute('c').stops[3];return[s,Math.hypot(S.x+CT.ox-q.kx,S.y+CT.oy-q.ky)]}");ok('saved and loaded on the bus: still on it, and it still lets you off',r[0]==1 and r[1] and r[2]<1 and r[3]==3 and r[4] and s[0]>0 and s[1]<4,[r,s])
    r=E("""()=>{const o=JSON.parse(JSON.stringify(readLocal()));delete o.bz;const a=cleanSave(o);const bad=[null,5,'x',{on:1,c:'zz',i:99,to:'q'},{on:1,c:'c',i:-4,to:55,n:1e99,lp:null},[]].map(v=>{const q=cleanSave({...o,bz:v}).bz;return q&&q.i>=0&&q.i<5&&q.to>=-1&&q.to<8&&(!q.on||q.c==='c')&&Number.isFinite(q.n)});return[a.bz===undefined,bad]}""");ok('a save from before the bus loads, and a broken one is mended',r[0] and all(r[1]),r)
    # ---------- fights, doors, cabs ----------
    E("()=>{Z.quiet();Z.at(4,13);S.party=[spawn(SP[20],40)];healAll();window.RR=0;Z.t0=bzNow();startBattle(S.party,[spawn(SP[30],5)],{biome:'meadow'}).then(r=>RR=r)}");pg.wait_for_timeout(900)
    for i in range(80):
        if E("()=>!!RR"):break
        E("()=>{const q=B&&B.b;if(q)for(const s of q.s[1].team)s.c.hp=1;const c=$('acts').querySelector('.moves button:not(:disabled)');if(typeof bwEnd==='function'&&BW){B.b.over='win';bwEnd('win')}else if(B&&B.wait&&c)c.click();else if(!$('talk').hidden&&talkNext)talkNext()}");pg.wait_for_timeout(200)
    r=E("()=>{const w=!!RR;if(!w){mode='world'}mode='world';$('hud').hidden=false;Z.quiet();Z.step(.001);const o={},b=BZ.b.map(q=>{bzState(bzRoute('c'),q.i,bzNow(),o);return Math.abs(o.s-q.s)<.2});return[w,b,Z.go(26,()=>!!bzDoor())]}");ok('a fight next to the stop, and the bus comes as if nothing had happened',r[0] and all(r[1]) and r[2]>=0,r)
    r=E("""()=>{Z.quiet();Z.at(2,20);const q=W.buildings.filter(b=>Math.hypot(b.x-S.x,b.y-S.y)<60&&b.g)[0];enter(q);return !!room}""");pg.wait_for_timeout(700);r2=E("()=>{const r=!!room;if(room)for(let i=0;i<40;i++)Z.step(.05);S.clock+=77;closeRoom(true);Z.quiet();mode='world';Z.step(.001);const o={};return[r,!room,BZ.b.every(q=>{bzState(bzRoute('c'),q.i,bzNow(),o);return Math.abs(o.s-q.s)<.2}),Z.go(30,()=>BZ.b.some(b=>b.near))]}");ok('indoors for a while and out again: the buses went on without you',r2[0] and r2[1] and r2[2] and r2[3]>=0,r2)
    board(1);r=E("()=>{Z.go(3);const A=CT.at('c','clinic');CT.go(A.x,A.y+5);Z.go(1);return[BZ.on,S.bz.on,!!BZ.hud,Math.hypot(S.x+CT.ox-A.x,S.y+CT.oy-A.y)<20]}");ok('a cab from the top deck: you are where the cab took you, and off the bus',r==[0,0,False,True],r)
    r=E("()=>{Z.at(1,3);Z.go(1);CT.leave();Z.step(.05);return[CT.on,BZ.shown,ctCars.length]}");ok('back on the island there is no bus',r==[False,0,0],r);E("()=>{CT.enter('c');Z.quiet()}")
    # ---------- standing in the road ----------
    r=E("""()=>{const R=bzRoute('c'),q={};Z.at(0,16);bzAt(R,R.stops[0].s-34,q);S.x=P.fx=Math.floor(q.x)-CT.ox;S.y=P.fy=Math.floor(q.z)-CT.oy;P.t=1;P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};S.party=S.party.slice(0,1);const x=S.x,y=S.y;let near=99,honk=0,stopped=0;const n0=bzNoise;const s=Z.go(40,()=>{ctCars.length=0;for(const b of BZ.b){const m=bzMe(b);if(Math.abs(m[0])<BZ_M.W+.3&&m[1]>0)near=Math.min(near,m[1]-BZ_M.L);if(b.why===1&&b.r<.05&&b.lag>1)stopped=b.lag;if(b.nag)honk=b.nag}});
      const held=stopped;return{near,stopped,honk,same:S.x===x&&S.y===y}}""");ok('stand in the road: it stops short, honks, and does not touch you',.15<r['near']<4 and r['stopped']>5 and r['honk']>=2 and r['same'],r)
    r=E("""()=>{const b=BZ.b.reduce((a,q)=>q.lag>a.lag?q:a);const l0=b.lag;const s=bzRoute('c').stops[0];S.x=P.fx=s.kx-CT.ox;S.y=P.fy=s.ky-CT.oy;P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};Z.go(3);const l1=b.lag;const t=Z.go(120,()=>b.lag<.01);return[l0,l1,t]}""");ok('  step aside and it drives on and makes up the time',r[2]>=0,r)
    r=E("""()=>{/* jump out right in front of it, again and again */const R=bzRoute('c');let worst=9,hits=0;for(let t=0;t<24;t++){Z.at(4,3);ctCars.length=0;Z.go(BZ_DW-.5+1.2+t%8*.35);const b=BZ.b.filter(q=>q.near&&q.k<0).sort((a,c)=>Math.hypot(a.x-S.x-CT.ox,a.z-S.y-CT.oy)-Math.hypot(c.x-S.x-CT.ox,c.z-S.y-CT.oy))[0];if(!b)continue;const d=BZ_M.L+1.1+(t%5)*.9,q={};bzAt(R,b.s+d,q);const X=Math.floor(q.x)-CT.ox,Y=Math.floor(q.z)-CT.oy;if(solidAt(X,Y))continue;S.x=P.fx=X;S.y=P.fy=Y;P.trail={x:X,y:Y,fx:X,fy:Y,ox:X,oy:Y};hits++;Z.go(1.5,()=>{ctCars.length=0;const m=bzMe(b);if(Math.abs(m[0])<BZ_M.W+.25)worst=Math.min(worst,Math.abs(m[1])-BZ_M.L)})}return[hits,worst]}""");ok('  jump out in front of a moving bus: it never gets to you',r[0]>10 and r[1]>0,r)
    r=E("""()=>{const R=bzRoute('c');Z.at(4,3);Z.go(2);const b=bzDoor();if(!b)return'no bus';S.x=P.fx=Math.floor(b.x)-CT.ox;S.y=P.fy=Math.floor(b.z)-CT.oy;P.t=1;Z.step(.001);const m=bzMe(b);return[Math.abs(m[0])>BZ_M.W||Math.abs(m[1])>BZ_M.L,!!CTB.s[S.y*WW+S.x],W.ground[W.I(S.x,S.y)]===G.PATH]}""");ok('  appear inside one and you are put on the pavement, not in a wall',r==[True,False,False],r)
    r=E("""()=>{Z.at(4,3);Z.go(1.5);const b=bzDoor();let n=0,t=0;for(let x=Math.floor(b.x)-4;x<b.x+5;x++)for(let z=Math.floor(b.z)-4;z<b.z+5;z++){const dx=x+.5-b.x,dz=z+.5-b.z,s=Math.sin(b.yaw),c=Math.cos(b.yaw);if(Math.abs(dx*s+dz*c)<3.1&&Math.abs(dx*c-dz*s)<.6){t++;if(!solidAt(x-CT.ox,z-CT.oy))n++}}return[t,n]}""");ok('nobody can walk through it',r[0]>8 and r[1]==0,r)
    r=E("""()=>{/* a townsperson in the lane */const R=bzRoute('c'),q={};Z.at(5,14);bzAt(R,R.stops[5].s-12,q);const x=Math.floor(q.x)-CT.ox,y=Math.floor(q.z)-CT.oy,n=W.npcs.find(n=>!n.up&&!n.trainer&&!String(n.id).startsWith('bz')&&!String(n.id).startsWith('cz'));if(!n)return'nobody';W.solid[W.I(n.x,n.y)]=0;n.x=n.fx=x;n.y=n.fy=y;n.hx=x;n.hy=y;n.t=1;n.wander=0;W.nb=null;W.solid[W.I(x,y)]=1;let hit=0;Z.go(14,()=>{ctCars.length=0;for(const b of BZ.b){const dx=(n.fx??n.x)+.5+CT.ox-b.x,dz=(n.fy??n.y)+.5+CT.oy-b.z,s=Math.sin(b.yaw),c=Math.cos(b.yaw);if(Math.abs(dx*s+dz*c)<BZ_M.L&&Math.abs(dx*c-dz*s)<BZ_M.W)hit++}});return[hit,W.ground[W.I(n.x,n.y)]===G.PATH,!!bzDoor()||BZ.b.some(b=>b.k===5)||BZ.b.every(b=>b.lag<4)]}""");ok('somebody in the lane hops onto the pavement and is not run over',r[0]==0 and r[1] is False,r)
    r=E("""()=>{/* your own car, left in the lane, and then you at the wheel in front of one */const R=bzRoute('c'),q={};Z.at(5,16);bzAt(R,R.stops[5].s-14,q);const m=new THREE.Group();WV.park={m,gx:q.x,gz:q.z,id:'bike',ct:'c'};Z.go(16,()=>{ctCars.length=0});const x=Math.floor(WV.park.gx)-CT.ox,y=Math.floor(WV.park.gz)-CT.oy,moved=W.ground[W.I(x,y)]!==G.PATH,came=BZ.b.some(b=>b.lag<9&&(b.k===5||b.near));WV.park=null;return[moved,came]}""");ok('a car left in the lane is moved to the pavement, with a note',r[0] and r[1],r)
    r=E("""()=>{const R=bzRoute('c'),q={};Z.at(5,16);bzAt(R,R.stops[5].s-14,q);S.got.labThanks=1;const w=whS();w.o.moped=0;S.x=P.fx=Math.floor(q.x)-CT.ox;S.y=P.fy=Math.floor(q.z)-CT.oy;P.t=1;Z.quiet();whOn('moped');const on=WV.on;let hit=9;const x0=WV.gx,z0=WV.gz;Z.go(20,()=>{ctCars.length=0;for(const b of BZ.b){const dx=WV.gx-b.x,dz=WV.gz-b.z,s=Math.sin(b.yaw),c=Math.cos(b.yaw);if(Math.abs(dx*c-dz*s)<1.1)hit=Math.min(hit,Math.abs(dx*s+dz*c)-BZ_M.L)}});const same=Math.hypot(WV.gx-x0,WV.gz-z0)<.5,no=bzDoor()===null;whOff(1);return[on,hit,same,no]}""");ok('sitting on a moped in front of it: it waits, and the moped is not shoved',r[0]==1 and r[1]>.2 and r[2] and r[3],r)
    r=E("""()=>{/* traffic: ten minutes of it */Z.at(2,3);let deep=0,n=0,most=0;Z.go(600,()=>{n+=ctCars.length;most=Math.max(most,...BZ.b.map(b=>b.lag));for(const q of ctCars)if(!q.bz&&Math.hypot(q.x-P.fx,q.z-P.fy)<45)for(const b of BZ.b)if(b.near)for(const e of[-2.6,0,2.6]){const dx=q.x+CT.ox-b.x-Math.sin(b.yaw)*e,dz=q.z+CT.oy-b.z-Math.cos(b.yaw)*e;if(Math.abs(dx)<(q.v?1.3:1.9)&&Math.abs(dz)<(q.v?1.9:1.3))deep++}});return[Math.round(n/12000),deep,most]}""");ok('a day of traffic: cars and buses keep out of each other',r[1]<60 and r[2]<12,f'{r[0]} cars, {r[1]} of 12000 moments too close, most late {r[2]:.1f} s')
    # ---------- a controller ----------
    E("()=>{Z.hand(0);Z.quiet();S.coins=300;Z.at(3,3.4);window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP]}")
    def tap(i,ms=160,after=400):
        E("i=>{FP.buttons[i]={pressed:true,value:1};FP.timestamp++}",i);pg.wait_for_timeout(ms);E("i=>{FP.buttons[i]={pressed:false,value:0};FP.timestamp++}",i);pg.wait_for_timeout(after)
    pg.wait_for_timeout(500);tap(7);E("()=>{Z.quiet();Z.at(3,4.2)}")
    for i in range(20):
        if E("()=>!!bzDoor()"):break
        pg.wait_for_timeout(300)
    pg.wait_for_timeout(300);lab=E("()=>$('act').hidden?'':$('act').textContent");tap(0)
    for i in range(12):
        if E("()=>BZ.on"):break
        tap(13 if E("()=>document.querySelectorAll('#choices button').length>0&&!document.activeElement.closest('#choices')") else 0,140,260)
    ok('A gets you on the bus',E("()=>BZ.on")==1,E("()=>[pzCtx(),$('ptitle').textContent,$('talk').hidden,[...document.querySelectorAll('#choices button')].map(b=>b.textContent),document.activeElement.textContent.slice(0,30),bzDoor()&&bzDoor().w]"));ok('  the button on screen said so',lab=='Get on',lab)
    pg.wait_for_timeout(300);tap(13);print('    on',E("()=>document.activeElement.textContent.slice(0,60)"));tap(0);ok('  the cross and A pick a stop',E("()=>$('sheet').hidden&&BZ.wantOff>=0"),E("()=>[$('sheet').hidden,BZ.wantOff]"));E("()=>{bzAsk(-1);if(!BZ.on)bzOn(0,-1);S.clock+=((bzRoute('c').D[2]+3+BZ.i*25-bzNow())%125+125)%125}");pg.wait_for_timeout(300);tap(2);ok('  X rings the bell',E("()=>BZ.wantOff")>=0);tap(11);ok('  the right stick, pressed, looks out of the window',E("()=>BZ.view")==1);shot('bus_pad_window');tap(0);ok('  A opens the list',E("()=>!$('sheet').hidden"));tap(1);ok('  B closes it',E("()=>$('sheet').hidden&&BZ.on")==1)
    E("()=>{navigator.getGamepads=()=>[];BZ.view=0;bzEnd(0,3);Z.quiet()}")
    # ---------- speed ----------
    r=E("""()=>{Z.hand(1);const med=a=>a.sort((x,y)=>x-y)[a.length>>1],run=f=>{const a=[];for(let i=0;i<400;i++){const t=performance.now();f();a.push(performance.now()-t)}return a.reduce((x,y)=>x+y,0)/a.length};Z.at(4,4);Z.go(1);const near=run(()=>{bzTick(.016);S.clock+=.016});bzOn(BZ.b.find(b=>b.near).i,-1);const ride=run(()=>{bzTick(.016);S.clock+=.016});bzEnd(1);const g=BZ.b.find(b=>b.g).g;let tri=0,calls=0;g.traverse(m=>{if(m.isMesh){calls++;tri+=m.geometry.attributes.position.count/3}});return{near,ride,tri,calls}}""");ok('the bus costs well under a millisecond of thinking per frame',r['near']<1 and r['ride']<1.5,{k:round(v,3) for k,v in r.items()})
    r=E("""()=>{Z.at(4,4);Z.hand(0);const go=(f,n)=>{let s=0;Z.in=1;for(let i=0;i<n;i++){const t=performance.now();f();const q=new Uint8Array(4);R3.getContext().readPixels(0,0,1,1,6408,5121,q);s+=performance.now()-t}Z.in=0;return s/n};const c=S.clock,one=()=>{S.clock=c;drawWorld(performance.now(),.016)};go(one,12);const w=go(one,14),t=bzTick;bzTick=()=>{};for(const b of BZ.b)if(b.g)b.g.visible=false;for(const g of bzStops_)g.visible=false;const wo=go(one,14);bzTick=t;const w2=go(one,14);return[wo,(w+w2)/2]}""");print('     one whole frame on this machine, drawn by the processor: without the bus %.1f ms, with it %.1f ms'%tuple(r))
    ok('no errors on the page',not er,er[:3]);b.close()
print(f'{n_ok[0]} passed, {len(bad)} failed',bad)
sys.exit(1 if bad else 0)
