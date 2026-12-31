"""The Night Line. Every stop, every event with every answer, winning, losing, saving, and the ride itself. python3 tests/nightline.py [folder for pictures]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:300] if x!='' else '',flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    ride=lambda q:(E("q=>{if(room)closeRoom(false);if(buV){worldScene.remove(buV.g);buV=null}const s=buAt('c','canal');CT.go(s.kerb[0],s.kerb[1]);const a=buAt(CT.c,q.k||'museum');buGo(s,{t:a,n:CT.anchors(CT.c)[q.k||'museum'].n,d:q.d||600,ev:q.ev})}",q),pg.wait_for_function("()=>room&&room.k==='bunight'&&mode==='world'",timeout=60000))
    r=E("""()=>{CT.enter('c');const o={};for(const c in BZ_NO){if(!isCity(c))continue;CT.enter(c);const A=CT.anchors(c),w=[];let n=0;for(const k in A){const s=buAt(c,k);if(!s){w.push(k);continue}CT.go(s.kerb[0],s.kerb[1]);const near=buNear.includes(s),d=Math.hypot(S.x+CT.ox-s.kerb[0],S.y+CT.oy-s.kerb[1]);if(!near||d>3||CTB.s[Math.round(s.bus[1]-CT.oy-.5)*WW+Math.round(s.bus[0]-CT.ox-.5)])w.push([k,near,d]);const t=s.tiles.every(([x,y])=>CTB.s[(y-CT.oy)*WW+x-CT.ox]);if(!t)w.push([k,'not solid']);n++}o[c]=[n,w]}return o}""")
    ok('a stop at every one of the 24 places, in every city with buses',all(v[0]>=24 and not v[1] for v in r.values()),r)
    r=E("""()=>{const o=[];for(const c in BZ_NO){if(!isCity(c))continue;let a=0,n=0;for(let y=0;y<14;y++)for(let x=0;x<14;x++){n++;let s=null;for(const[i,j]of[[4,4],[6,4],[4,6],[6,6],[2,4],[8,4]]){const X=x*CTD+i,Y=y*CTD+j;if(buIs(c,X,Y)&&(s=buOf(c,X,Y)))break}a+=s?1:0}o.push([c,a,n])}return o}""");ok('and in nearly every district',all(a>n*.9 for _,a,n in r),r)
    E("()=>{CT.enter('c')}")
    # at the stop, with the keyboard
    E("""()=>{const s=buAt('c','canal');CT.go(s.kerb[0],s.kerb[1]);const t=s.tiles[1];S.x=P.fx=t[0]-CT.ox-s.r[0];S.y=P.fy=t[1]-CT.oy-s.r[1];P.t=1;S.dir=s.r[0]>0?2:s.r[0]<0?1:s.r[1]>0?0:3}""");pg.wait_for_timeout(500);ok('the button says Night bus',E("()=>$('act').textContent")=='Night bus');pg.keyboard.press('Space');pg.wait_for_timeout(400);shot('panel');ok('Space opens the list',E("()=>document.querySelectorAll('.bug .bub').length")>23)
    E("()=>{S.coins=500}");pg.click('.bug button:has-text("Museum")');pg.wait_for_function("()=>buV&&buV.o>.6",timeout=60000);shot('street');pg.wait_for_function("()=>room&&room.k==='bunight'&&mode==='world'",timeout=60000);ok('it costs three coins',E("()=>S.coins")==497,E("()=>S.coins"));ok('and you are on it',E("()=>[room.T>20,room.pass.length>2]")==[True,True]);pg.wait_for_timeout(900);shot('inside')
    # walking and sitting
    E("()=>{room.ev=[];room.fight=[]}");x0=E("()=>S.x");pg.keyboard.down('a');pg.wait_for_timeout(1200);pg.keyboard.up('a');ok('you can walk about',E("()=>S.x")<x0,[x0,E("()=>S.x")]);E("()=>{room.sit=[5,7,3,9].find(i=>!room.pass.some(p=>p.i===i))}");pg.wait_for_timeout(2600);shot('sitting');ok('you sit',E("()=>room.sit!=null"));pg.keyboard.down('d');pg.wait_for_timeout(700);pg.keyboard.up('d');ok('and a step gets you up',E("()=>room.sit==null"))
    E("()=>{room.T=.4}");pg.wait_for_function("()=>!room&&CT.on",timeout=20000);pg.wait_for_timeout(900);r=E("()=>{const s=buAt('c','museum');return[Math.hypot(S.x+CT.ox-s.x,S.y+CT.oy-s.y),!!buV]}");shot('arrive');ok('you get off at the right stop, and the bus is there',r[0]<5 and r[1],r)
    try:pg.wait_for_function("()=>!buV",timeout=60000);ok('and then it leaves',True)
    except Exception:ok('and then it leaves',False,E("()=>buV&&[buV.ph,buV.d]"))
    # every event, every answer: the talking is clicked through by the page itself, fights are won or lost as told
    ids=E("()=>BU_EV.map(e=>e.id)");ok('twenty events and more',len(ids)>=20,len(ids))
    E("""()=>{window.Q={win:true,pick:0,log:[]};window.realFight=startBattle;startBattle=async()=>({over:Q.win?'win':'lose',b:null});setInterval(()=>{if(!Q.on||$('talk').hidden)return;const c=[...$('choices').querySelectorAll('button')];if(c.length){Q.max=Math.max(Q.max||0,c.length);c[Math.min(Q.pick,c.length-1)].click()}else if(talkNext)talkNext()},16)}""")
    ride({'ev':'maths'});stuck=[];cho={}
    for i in ids:
        for k in range(3):
            r=E("""async([id,k])=>{Q.pick=k;Q.max=0;Q.on=1;const e=BU_EV.find(e=>e.id===id),R=room,v={e,st:0};R.over_=0;S.coins=500;Object.assign(buS(),{umb:id==='duck'?1:0,pep:id==='winner'?1:0,last:0,n:9,fern:id==='fern2'?1:id==='fern3'?2:0});R.T=40;R.late=[];if(!e.if||e.if({S:buS(),S0:S})){const t=await Promise.race([buRun(R,v).then(()=>'done'),new Promise(r=>setTimeout(()=>r('stuck'),25000))]);for(const f of R.late.splice(0))await f();Q.on=0;return[t,v.st,Q.max,mode,room===R,R.dark_||R.twin_||R.mark_||R.bird_||R.slow_||0]}Q.on=0;return['not offered']}""",[i,k])
            cho[i]=max(cho.get(i,0),r[2] if len(r)>2 else 0)
            if r[0]!='done' or r[1]!=2 or r[3]!='world' or not r[4] or r[5]:stuck.append([i,k,r])
            if k>=1 and k+1>=max(1,cho[i]):break
    ok('every event ends, whatever you say',not stuck,stuck[:4])
    r=E("()=>[S.bag.ring>3,Object.keys(buS().seen).length,buS().fern]");ok('and they are remembered',r[1]==len(ids),r)
    # a rider
    r=E("""async()=>{Q.pick=0;Q.on=1;Q.win=true;const R=room,x=BU_RIDERS[0],p={x:6,y:2,mark:'!'},c=S.coins;R.T=40;await buDuel(R,x,p);Q.on=0;return[S.coins>c,buS().won.suit,p.done,room===R,mode]}""");ok('you beat a rider and ride on',r==[True,1,1,True,'world'],r)
    r=E("""async()=>{Q.pick=0;Q.on=1;Q.win=false;const x=BU_RIDERS[1],p={x:6,y:2};await buDuel(room,x,p);Q.on=0;await new Promise(r=>setTimeout(r,600));return[!room,CT.on,mode,!!buS().won.baker,W.solid[W.I(S.x,S.y)]]}""");ok('you lose and wake up where you always do',r[0] and r[2]=='world' and not r[3] and not r[4],r)
    # whole rides, left alone, with everything clicked through
    E("()=>{Q.win=true;Q.pick=0;if(!CT.on)CT.enter('c')}");got=[]
    for k in('gate','tower','docks'):
        ride({'k':k,'d':300});E("()=>{Q.on=1}")
        try:pg.wait_for_function("()=>!room",timeout=150000)
        except Exception:got.append([k,E("()=>[mode,room&&room.T,room&&room.ev.map(v=>[v.e.id,v.st])]")]);E("()=>{Q.on=0}");continue
        E("()=>{Q.on=0}");pg.wait_for_timeout(700);d=E("k=>{const s=buAt('c',k);return Math.hypot(S.x+CT.ox-s.x,S.y+CT.oy-s.y)}",k)
        if d>6:got.append([k,d])
    ok('three rides from start to end by themselves',not got,got)
    # saving on board, and rubbish in the save
    ride({'ev':'maths'});r=E("()=>{const q=snapshot(),s=buAt('c','canal');return[q.x===room.ox,!!cleanSave(JSON.parse(JSON.stringify(q))).bu,JSON.stringify(cleanSave({...JSON.parse(JSON.stringify(S)),bu:{n:'x',seen:[1],won:{suit:-3,evil:1},fern:99}}).bu)]}");ok('a save made on board is a save at the stop, and rubbish is thrown out',r[0] and r[1] and '"fern":3' in r[2] and 'evil' not in r[2],r)
    # no dashes
    r=E("()=>{const t=JSON.stringify([BU_RIDERS,BU_QUIET,BU_VIEW,BU_DRIVER,BU_ARRIVE])+BU_EV.map(e=>String(e.go)).join();return[/[\\u2013\\u2014]/.test(t),/seventh/i.test(t),[...new Set(BU_RIDERS.flatMap(x=>x.t))].filter(t=>!TYPES[t])]}");ok('words and types are right',r==[False,False,[]],r)
    ok('no errors',not er,er[:4]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
