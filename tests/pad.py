"""A pretend controller plays: walks, talks, opens menus, fights, changes keys. python3 tests/pad.py [folder for pictures]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else ''
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if x!='' else '')
    if not v:bad.append(n)
FAKE="""()=>{window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:()=>{window.RUMB=(window.RUMB||0)+1;return Promise.resolve()}}};navigator.getGamepads=()=>[window.FP]}"""
with sync_playwright() as p:
    b,pg=start(p);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;pg.set_viewport_size({'width':1536,'height':730});shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    E(FAKE);pg.wait_for_timeout(300)
    def set_(i,v):E("([i,v])=>{FP.buttons[i]={pressed:!!v,value:v};FP.timestamp++}",[i,v])
    def tap(i,ms=140,after=220):set_(i,1);pg.wait_for_timeout(ms);set_(i,0);pg.wait_for_timeout(after)
    def stick(x,y,ms,s=0):
        E("([s,x,y])=>{FP.axes[s]=x;FP.axes[s+1]=y;FP.timestamp++}",[s,x,y]);pg.wait_for_timeout(ms);E("s=>{FP.axes[s]=0;FP.axes[s+1]=0;FP.timestamp++}",s);pg.wait_for_timeout(160)
    ok('Xbox is known',E("()=>[PZ.fam,mode]")==['xbox','world'],E("()=>[PZ.fam,pzCtx(),mode]"))
    a=E("()=>[S.x,S.y]");mv=[]
    for x,y in((1,0),(-1,0),(0,1),(0,-1)):
        q=E("()=>[S.x,S.y]");stick(x,y,900);mv.append(E("()=>[S.x,S.y]")!=q)
    ok('the stick walks',sum(mv)>=3,mv);ok('and lets go',E("()=>keys.size")==0)
    y0=E("()=>VW.to");stick(.9,0,400,2);ok('the right stick turns the view',abs(E("()=>VW.to")-y0)>.1)
    for i,t in((12,'Team'),(14,'Bag'),(15,'Field guide'),(8,None)):
        tap(i,after=500);T=E("()=>[$('sheet').hidden,$('ptitle').textContent]");ok(f'button {i} opens',not T[0] and (t is None or T[1]==t),T);tap(1,after=450);ok('  and back closes',E("()=>$('sheet').hidden"))
    tap(9,after=600);ok('Menu pauses',E("()=>!!document.getElementById('wpause')"));shot('pad_pause');tap(13);tap(13);ok('the cross moves down the ladder',E("()=>[...document.querySelectorAll('.cb-ladder button')].findIndex(b=>b.classList.contains('chosen'))")==2,E("()=>document.querySelector('.cb-ladder .chosen').textContent"));tap(1,after=500);ok('back leaves the pause',E("()=>mode==='world'&&!document.getElementById('wpause')"))
    # panels: walk round with the cross
    tap(14,after=500);f=[]
    for i in(13,13,15,12):tap(i);f.append(E("()=>document.activeElement.textContent.slice(0,20)"))
    ok('the cross walks round a panel',len(set(f))>=2,f);b4=E("()=>document.querySelector('#pbody>.tabs .on').textContent");tap(5,after=350);ok('RB turns the page',E("()=>document.querySelector('#pbody>.tabs .on').textContent")!=b4);tap(1,after=400)
    # the controls screen
    E("()=>gpRoom()");pg.wait_for_timeout(700);shot('controls_walk');n=E("()=>document.querySelectorAll('.cp-r').length");ok('all walking actions are listed',n==20,n)
    tap(15);ok('right goes into the list',E("()=>document.activeElement.matches('.cp-k,.cp-b')"));
    E("()=>document.querySelectorAll('.cp-r[data-id=hug] .cp-b')[0].focus()");tap(0);pg.wait_for_timeout(200);ok('it waits for a button',E("()=>!!PZ.ear"));tap(3,after=300);ok('hug moved to Y, ride took X',E("()=>[pzBtn('walk','hug'),pzBtn('walk','ride')]")==[3,2])
    pg.click('.cp-r[data-id=talk] .cp-k');pg.keyboard.press('j');pg.wait_for_timeout(150);ok('talk moved to J',E("()=>GP.key.walk")=={'j':' ',' ':'j'},E("()=>GP.key.walk"))
    pg.click('.cp-r[data-id=map] .cp-k');pg.keyboard.press('ArrowUp');pg.wait_for_timeout(100);ok('arrows cannot be taken',E("()=>gpKeyOf('walk','m')")=='m')
    for k in('fight','drive','games','gun','pad'):pg.locator(f'.cb-ladder [data-k={k}]').focus();pg.wait_for_timeout(350);shot('controls_'+k)
    ok('nothing sticks out of the card',E("()=>{let bad=[];for(const b of document.querySelectorAll('#cp-room .cb-ladder button')){b.focus();const c=document.querySelector('#cp-room .cb-card').getBoundingClientRect();for(const r of document.querySelectorAll('#cp-room .cp-r,#cp-room .cp-end'))if(r.getBoundingClientRect().bottom>c.bottom+1)bad.push(b.textContent)}return [...new Set(bad)]}")==[],E("()=>innerHeight"))
    pg.keyboard.press('Escape');pg.wait_for_timeout(400);ok('Esc leaves, the walk goes on',E("()=>mode==='world'&&!document.getElementById('cp-room')"),E("()=>mode"))
    E("()=>{window.HIT=0;const o=interact;interact=function(...a){HIT++;return o(...a)}}");pg.keyboard.press('j');pg.wait_for_timeout(150);h=E("()=>HIT");ok('J talks now',h==1,h);
    for i in range(12):
        if E("()=>isFree()"):break
        E("()=>{closePanel();const c=$('choices').lastElementChild;if(!$('talk').hidden&&c)c.click();else if(!$('talk').hidden&&talkNext)talkNext()}");pg.wait_for_timeout(200)
    ok('the talk is over',E('()=>isFree()'))
    ok('it is remembered',E("()=>JSON.parse(localStorage.getItem('splicewild-controls')).key.walk.j")==' ');E("()=>{GP.key.walk={};GP.pad={};gpSave()}")
    # a fight in each system
    for bm in('classic','death','brawl'):
        E("m=>{for(let i=0;i<8&&!$('talk').hidden&&talkNext;i++)talkNext();S.bmode=m;S.party=[spawn(SP[20],40),spawn(SP[60],40)];healAll();mode='talk';window.R=0;startBattle(S.party,[spawn(SP[30],12)],{biome:'meadow'}).then(r=>R=r,e=>R='ERR '+e)}",bm);pg.wait_for_timeout(1500);pg.wait_for_function("()=>BW&&BW.t>.5&&!(BW.wait>0)||B&&B.wait",timeout=60000);pg.wait_for_timeout(400);c=E("()=>pzCtx()");hp0=E("()=>B&&B.b.a(1).c.hp")
        if bm=='brawl':
            ok('brawl is read as a fight',c=='fight',c);x0=E("()=>[BW.f[0].x,BW.f[0].z]");stick(1,0,600);ok('  the stick moves the fighter',E("()=>BW?[BW.f[0].x,BW.f[0].z]:0")!=x0);y=0
            for q in range(6):
                set_(0,1);pg.wait_for_timeout(160);y=E("()=>BW?BW.f[0].y:9");set_(0,0);pg.wait_for_timeout(500)
                if y>0:break
            ok('  A jumps',y>0,y);pg.wait_for_timeout(600);set_(5,1);pg.wait_for_timeout(200);g=E("()=>BW?BW.f[0].in.v:9");set_(5,0);ok('  RB guards',bool(g));shot('pad_brawl');tap(9,after=500);ok('  Menu pauses',E("()=>typeof bpHold!=='undefined'&&!!bpHold||!!(BW&&BW.pause)"));tap(1,after=500);ok('  back goes on',E("()=>!(bpHold)&&!(BW&&BW.pause)"))
        else:
            ok(f'{bm}: the orders are a menu',c=='cmd',c);n0=E("()=>{const c=$('acts').querySelector('.cur');return c&&c.textContent}");tap(13,after=250);ok('  the cross picks another',E("()=>{const c=$('acts').querySelector('.cur')||document.activeElement;return c&&c.textContent}")!=n0 or bm=='death');shot('pad_'+bm)
            for i in range(26):
                tap(2 if bm=='death' and i%3 else 0,90,150)
                if E("()=>R||!B"):break
            ok('  A gives an order and hits',E("h=>!!R||!B||B.b.a(1).c.hp<h",hp0),E("()=>B&&B.b.a(1).c.hp"))
        E("()=>{if(typeof bpHold!=='undefined'&&bpHold)bpResume();if(BW){BW.pause=0;B.b.over='run';bwEnd('run')}}");
        for i in range(60):
            if E("()=>!!R"):break
            E("()=>{const q=B&&B.b;if(q)for(const s of q.s[1].team)s.c.hp=1}");tap(0,60,120)
        ok('  the fight ends',E("()=>!!R"),str(E("()=>JSON.stringify(R&&R.over||R)"))[:80]);E("()=>{mode='world'}");pg.wait_for_timeout(700)
    # the ways in which a real Xbox pad misbehaves
    E("()=>{const o=FP;window.FP2={...o,index:1,buttons:o.buttons.map(b=>({...b})),axes:[0,0,0,0],timestamp:0};navigator.getGamepads=()=>{FP2.timestamp=performance.now()+(Math.random()-.5);o.timestamp=performance.now();return[o,FP2]};window.SWPS=0;let l=PZ.ix;const t=()=>{if(PZ.ix!==l){SWPS++;l=PZ.ix}requestAnimationFrame(t)};t()}");pg.wait_for_timeout(900);ok('one pad shown twice does not flicker',E("()=>SWPS")==0,E("()=>SWPS"))
    E("()=>{FP2.buttons[0]={pressed:true,value:1}}");pg.wait_for_timeout(250);ok('  the twin that is pressed takes over',E("()=>PZ.ix")==1);E("()=>{navigator.getGamepads=()=>[FP]}");pg.wait_for_timeout(200)
    E("()=>{FP.mapping='';FP.id='Xbox Wireless Controller (Vendor: 045e Product: 0b13)';FP.axes=[0,0,0,0,0,0,0,0,0,1.28]}");pg.wait_for_timeout(200)
    ok('an unsorted Xbox pad rests quietly',E("()=>!PZ.now.some(Boolean)"));got=[]
    for v in(-1,.14,.71,-.43):E("v=>{FP.axes[9]=v}",v);pg.wait_for_timeout(90);got.append(E("()=>PZ.now.map((q,i)=>q?i:0).filter(Boolean).join()"))
    E("()=>{FP.axes[9]=1.28;FP.axes[2]=-1}");pg.wait_for_timeout(90);got.append(E("()=>PZ.now.map((q,i)=>q?i:0).filter(Boolean).join()"));ok('  its cross and trigger are right',got==['12','13','14','15','7'],got);E("()=>{FP.axes=[0,0,0,0];FP.mapping='standard'}")
    # others
    for id,fam in(('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)','ps'),('Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)','ns'),('Generic Bluetooth Pad','any')):
        E("i=>{FP.id=i}",id);pg.wait_for_timeout(250);ok(f'{fam} is known',E("()=>PZ.fam")==fam)
        if fam=='ns':ok('  the right button says yes there',E("()=>[pzYes(),pzLabel(pzYes())]")==[1,'A'])
        if fam=='ps':ok('  with its own signs',E("()=>pzLabel(pzYes())")=='✕')
    E("()=>{FP.mapping='';FP.id='Odd Pad';FP.axes=[0,0,0,0,0,0,0,0,0,1.28];gpRoom()}");pg.wait_for_timeout(500);pg.locator('.cb-ladder [data-k=pad]').focus();pg.wait_for_timeout(200);pg.click('.cp-r[data-id=teach] button');pg.wait_for_timeout(200)
    for i in range(12):
        j=(i+3)%12;set_(j,1);pg.wait_for_timeout(110);set_(j,0);pg.wait_for_timeout(110)
    for v in(-1,.14,.71,-.43):
        E("v=>{FP.axes[9]=v}",v);pg.wait_for_timeout(110);E("()=>{FP.axes[9]=1.28}");pg.wait_for_timeout(110)
    for i in range(4):E("i=>{FP.axes[i]=1}",i);pg.wait_for_timeout(110);E("i=>{FP.axes[i]=0}",i);pg.wait_for_timeout(110)
    ok('an unknown pad can be taught',E("()=>!!GP.raw['Odd Pad']&&GP.raw['Odd Pad'].length===20"),E("()=>PZ.teach&&PZ.teach.i"))
    pg.keyboard.press('Escape');pg.wait_for_timeout(400)
    set_(3,1);pg.wait_for_timeout(250);ok('  its bottom button is now A',E("()=>PZ.now[0]&&!PZ.now[3]"));set_(3,0);E("()=>{FP.axes[9]=.14}");pg.wait_for_timeout(250);ok('  and the cross points down',E("()=>PZ.now[13]&&!PZ.now[12]&&!PZ.now[14]"),E("()=>PZ.now"));E("()=>{FP.axes[9]=1.28}");pg.wait_for_timeout(200);E("()=>{closePanel();FP.connected=false}");pg.wait_for_timeout(200);ok('unplugging is no accident',E("()=>PZ.id===''&&!gpPadOn&&!Object.keys(PZ.keys).length"))
    ok('no errors',not er,er[:4]);b.close()
print(len(bad),'failed',bad)
