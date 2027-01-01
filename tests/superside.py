"""Side-on supers, the rush mix-up, partners, the ring. usage: python3 superside.py [folder for pictures]"""
import sys,os;OUT=sys.argv[1] if len(sys.argv)>1 else '';sys.argv=['x','o','i','w=640']
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from film import *
from playwright.sync_api import Page
_g=Page.goto;Page.goto=lambda q,u,**k:_g(q,u,timeout=150000,wait_until='domcontentloaded')
bad_=[];pics=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x);bad_.append(n) if not v else 0
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate
    E('()=>{const o=draw;window.SZSEE=1;draw=(...a)=>{if(SZSEE)o(...a)}}')  # the picture is only painted when somebody looks
    def pic():
        if OUT:E("()=>{SZSEE=1}");step(pg,1);pics.append(shot(pg));E("()=>{SZSEE=0}")
    pg.set_default_timeout(20000)
    def go(u,n=300,k=5):
        for _ in range(n):
            if E(u):return True
            step(pg,k)
        return False
    def fight():
        E("()=>{STEP=null;if(B)OFF()}");pg.wait_for_timeout(200);E("()=>{S.party.length=1;const g=spawn(SP[55],30,makeRng('z'));g.hp=maxHp(g);S.party.push(g);FT('brawl',20,41);window.SZH=[];if(!window.SZK){window.SZK=1;const h=CXP.hurt;CXP.hurt=function(s,n,w){const r=h.call(this,s,n,w);SZH.push([s,w,r]);return r};const u=CXP.useMove;window.SZU=[];CXP.useMove=function(s,m,o){SZU.push([s,m.n,o&&o.k]);return u.call(this,s,m,o)}}}")
        E("async()=>{const t=performance.now();while(!BW&&performance.now()-t<20000)await new Promise(r=>setTimeout(r,40));bwThink=()=>{};STEP=0;SZSEE=0;BW.wait=0;SZU.length=0;Object.assign(BW.f[0],{x:-1.2,z:0});Object.assign(BW.f[1],{x:1.2,z:0,inv:0});for(const s of[0,1])B.b.a(s).sp=100}")
    key=lambda k:E("k=>{gpSend('keydown',k);gpSend('keyup',k)}",k)
    K={'z':'z','x':'x','c':'c','jump':' '}
    why=lambda:E("()=>BW&&[BW.cine&&BW.cine.k,!!document.getElementById('szui'),$('battle').className,BW.props.filter(p=>!p.dead&&!p.o.visible).length,BW.f.map(f=>f.st+f.stun),Object.hasOwn(B.b,'useMove'),JSON.stringify(BW.szLast)]")
    free=lambda:E("()=>BW&&!BW.cine&&!document.getElementById('szui')&&!$('battle').classList.contains('cine')&&BW.props.filter(p=>!p.dead&&!p.o.visible).length<3/* the camera hides what stands in front of it */&&BW.f.every(f=>f.st!=='cine')&&!Object.hasOwn(B.b,'useMove')")
    # 1 a super of yours connects
    fight();E("()=>{PZ.fam='xbox';gpPadOn=true;const m=B.b.a(0).c.mv.findIndex(m=>m.p);bwSpecial(BW.f[0],m)}")
    ok('duel starts',go("()=>BW.cine&&BW.cine.k==='szd'"));E("()=>BW.cine.acc=0")
    ok('pad labels',E("()=>document.querySelectorAll('#szui .low .k').length>3&&[...document.querySelectorAll('#szui .low .k')].every((e,i)=>e.textContent===({z:'X',x:'Y',c:'B',jump:'A'})[BW.cine.keys[i]])"))
    pg.wait_for_timeout(400);ok('prompts inside, no overlap',E("()=>{const r=[...document.querySelectorAll('#szui .low .k')].map(e=>e.getBoundingClientRect());return r.length>3&&r.every((q,i)=>q.left>0&&q.right<innerWidth&&q.bottom<innerHeight&&(!i||q.left>=r[i-1].right-1))&&[...document.querySelectorAll('.plate')].every(e=>getComputedStyle(e).opacity<.1||getComputedStyle(e).visibility==='hidden'||getComputedStyle(e).display==='none'||e.getBoundingClientRect().bottom<=0||e.getBoundingClientRect().top>=innerHeight)}"))
    n=0;t0=E("()=>BW.t")
    while E("()=>BW.cine.k==='szd'&&BW.cine.ph<2") and n<200:
        n+=1
        if E("()=>BW.cine.ph===1&&!BW.cine.me"):
            if E("()=>BW.cine.i===1"):pic()
            key(K[E("()=>BW.cine.keys[BW.cine.i]")])
        step(pg,2)
    ok('all right wins',E("()=>BW.cine.w===0&&BW.cine.pos>.5"),E("()=>BW.cine.pos"));step(pg,16);pic();go("()=>!BW.cine||BW.cine.k!=='szd'");step(pg,20);pic()
    ok('one useMove',E("()=>SZU.length")==1,E("()=>SZU"));go("()=>!BW.cine",500,4);step(pg,3);ok('given back',free());ok('still one',E("()=>SZU.length")==1);ok('it hurt',E("()=>B.b.a(1).c.hp<maxHp(B.b.a(1).c)"))
    # 2 theirs, keyboard, held
    fight();E("()=>{gpPadOn=false;bwSpecial(BW.f[1],B.b.a(1).c.mv.findIndex(m=>m.p))}");ok('their duel',go("()=>BW.cine&&BW.cine.k==='szd'"));ok('key labels',E("()=>document.querySelectorAll('#szui .low .k').length>3&&[...document.querySelectorAll('#szui .low .k')].every((e,i)=>e.textContent===({z:'Z',x:'X',c:'C',jump:'Space'})[BW.cine.keys[i]])"));E("()=>{const c=BW.cine;c.ph=1;c.pos=-.9;c.bt=0;c.ai.ok=false}");step(pg,1)
    key(K[E("()=>BW.cine.keys[BW.cine.i]")]);go("()=>BW.cine.ph===2");go("()=>!BW.cine");step(pg,3);ok('turned back',E("()=>BW.szLast.win===0&&SZU.length===1&&SZU[0][2]<.35"),E("()=>SZU"));ok('given back 2',free(),why())
    # 3 two supers, then skipped
    fight();E("()=>{bwSpecial(BW.f[1],B.b.a(1).c.mv.findIndex(m=>m.p))}");step(pg,6);sp=E("()=>B.b.a(0).sp");key('c');ok('answered',E("()=>!!(BW.cine.k==='szd'&&BW.cine.meet)"));ok('answer costs',E("()=>B.b.a(0).sp")<sp);go("()=>BW.cine.ph===1");key('Escape');ok('pause hides it',E("()=>BW.pause===1"));step(pg,3);E("()=>bwResume()");step(pg,3);key('Shift');ok('skip',E("()=>BW.cine.ph===2"));go("()=>!BW.cine",600,4);step(pg,3);ok('meet: one useMove',E("()=>SZU.length")==1);ok('given back 3',free(),why())
    # 4 rush, yours and theirs
    fight();E("()=>{BW.t=20;gpPadOn=true;BW.f[1].x=.1;bwLand(0,{...BW_ATK.rush,n:'rush'});SZH.length=0}");ok('rush starts',E("()=>BW.cine&&BW.cine.k==='szr'"));step(pg,8);pic()
    for i in range(3):
        k=E("()=>[,'x',' ','c'][BW.cine.q.pattern[BW.cine.q.index]%3+1]");go("()=>BW.cine&&BW.cine.ph===0&&BW.cine.t>.12");k=E("()=>[,'x',' ','c'][BW.cine.q.pattern[BW.cine.q.index]%3+1]");key(k);step(pg,16);pic();go("()=>!BW.cine||BW.cine.ph===0")
    ok('three exchanges, three hurts',E("()=>BW.szLast.n===3&&SZH.filter(h=>h[0]===1).length===3"),E("()=>SZH"));ok('given back 4',free(),why())
    fight();E("()=>{BW.t=20;BW.f[1].x=.1;bwLand(1,{...BW_ATK.rush,n:'rush'})}");go("()=>BW.cine.t>.12");key(E("()=>[,'x',' ','c'][BW.cine.q.pattern[0]]"));go("()=>!BW.cine");ok('read ends it',E("()=>BW.szLast.hit===false&&BW.f[1].st==='hurt'"),why());ok('given back 5',free(),why())
    fight();E("()=>{BW.t=20;BW.f[1].x=.1;bwLand(1,{...BW_ATK.rush,n:'rush'})}");go("()=>BW.cine.t>.15");key('Shift');step(pg,1);ok('rush skip',free(),why())
    # 5 partners
    for sp_,want in((55,None),(20,None),(41,None)):
        fight();E("i=>{const c=spawn(SP[i],30,makeRng('q'+i));c.hp=maxHp(c);const T=B.b.s[0].team;T[1]={...T[0],c};BW.t=30;SZH.length=0}",sp_);E("()=>{BW.f[1].x=2;cxbAssist(0,1,'hit')}");j=E("()=>cxAl&&cxAl.job");n=0
        while E("()=>!!cxAl") and n<200:
            step(pg,2);n+=1
            if n==17:pic()
        ok('partner '+str(j),E("()=>SZH.filter(h=>h[0]===1).length")==1 and E("()=>!cxAl"),E("()=>SZH"))
    ok('chip',E("()=>{const c=document.getElementById('szchip');return c&&!c.hidden&&/\\d+ s/.test(c.textContent)}"),E("()=>{const c=document.getElementById('szchip');return [c&&c.outerHTML.slice(0,200),B.b.cxBench(0),cxbX().ac[0]-BW.t]}"));fight();E("()=>{const c=spawn(SP[55],30,makeRng('q'));c.hp=maxHp(c);const T=B.b.s[0].team;T[1]={...T[0],c};BW.t=30;cxbAssist(0,1,'shield')}");go("()=>!cxAl");ok('shield',E("()=>B.b.a(0).shield>0"))
    # 6 the ring
    for win in (0,1):
        fight()
        E("""win=>{
          STEP=null;B.opt.trainer=0;S.bag.ring=3;S.timing=win?'auto':'normal';
          const foe=B.b.a(1);
          if(win){foe.c.hp=1;foe.crumbs=20}
          window.szBeat=0;window.SZQ=0;window.ringResult=null;
          const original=szBeats;
          window.szBeats=(how,z,H)=>{window.ringResult=how;return original(how,z,H)};
          bwRing().then(()=>window.SZQ=1,e=>{window.SZQ=-1;console.error(e)});
        }""",win)
        seen=0
        for _ in range(500):
            pg.wait_for_timeout(60);q=E("()=>[szBeat,SZQ]")
            if q[0]>seen:seen=q[0];pic()
            if q[1]:break
        ok('real ring result',E("()=>ringResult")==('ok' if win else 'dry'),E("()=>ringResult"))
        ok('one ring spent',E("()=>S.bag.ring===2"))
        ok('ring: three beats, over',seen==3 and q[1]==1,[q,E("()=>[BW?'broke free':'sealed or fled',BW&&BW.say,BW&&BW.szRingErr]")]);pg.wait_for_timeout(300);E("()=>{if($('talk')&&!$('talk').hidden&&talkNext)talkNext()}")
    ok('no errors',not bad,bad[:3])
    if pics:sheet(pics,4,os.path.join(OUT,'superside.png'),2)
    b.close()
print(len(bad_),'failed',bad_);sys.exit(bool(bad_))
