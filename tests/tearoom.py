"""Tea at the Damp Biscuit, with every answer, and the backs of the houses. python3 tests/tearoom.py [folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260] if x!='' else '',flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    r=E("()=>['house','houselab','househome','rest','shop','smith','ranch','factory','arcade','fusion','nl_crumb'].map(k=>{const q=k.startsWith('house')?['house',k.slice(5)]:[k,''],a=buildMesh(...q).geometry.attributes,P=a.position,N=a.normal;let n=0;for(let i=0;i<P.count;i++)if(N.getZ(i)<-.8&&P.getZ(i)<.25)n++;return[k,n]}).filter(q=>q[1]<60)");ok('every house has a back',not r,r)
    E("()=>{S.goals.tame=S.goals.breed=1;hud()}");g=E("()=>[nextGoal()[0],$('goal').textContent]");ok('it is the next goal, and says where',g[0]=='tea' and 'teapot' in g[1],g)
    # behind the tea room and the houses, in town
    E("()=>{const h=W.buildings.find(b=>b.town==='a'&&b.k==='house'&&b.y<390&&!b.role)||W.buildings.find(b=>b.town==='a'&&b.k==='house');place(h.dx,h.y-3);S.dir=0;VW.yaw=VW.to=PI}");pg.wait_for_timeout(2500);shot('behind')
    E("""()=>{VW.yaw=VW.to=0;window.Q={k:0};setInterval(()=>{if(!Q.on)return;const d=document.querySelector('dialog.dn');if(d&&!d.classList.contains('dnc')){const b=d.querySelector('button'),n=parseFloat(d.querySelector(':scope>b').textContent);if(b.textContent==='Dunk'||n>=Q.at)b.click();return}if(d){if(!Q.card){Q.card=d.innerText;Q.hold=performance.now()}if(performance.now()-Q.hold>Q.w)d.querySelector('button').click();return}if($('talk').hidden)return;const c=[...$('choices').querySelectorAll('button')];if(c.length)c[Math.min(Q.k,c.length-1)].click();else if(talkNext)talkNext()},60)}""")
    for k,at in((0,3.0),(1,1.2),(2,9)):
        E("([k,at])=>{if(room)closeRoom(false);S.got.tea=0;delete S.goals.tea;const c=S.party[0];c.love=0;c.favKnown=0;Object.assign(Q,{k,at,on:0,card:'',w:k?0:1500});const b=dnDoor();S.x=b.dx;S.y=b.dy+1;enterRoom(b)}",[k,at]);pg.wait_for_function("()=>room&&room.dn&&!$('talk').hidden",timeout=20000);E("()=>{Q.on=1}")
        if k==0:
            pg.wait_for_selector('dialog.dn .dnb',timeout=60000);pg.wait_for_timeout(1500);shot('dunk');pg.wait_for_selector('dialog.dnc',timeout=60000);pg.wait_for_timeout(500);shot('card')
        try:pg.wait_for_function("()=>S.got.tea&&mode==='world'",timeout=90000);d=1
        except Exception:d=0
        E("()=>{Q.on=0}");r=E("()=>[S.party[0].love,S.party[0].favKnown,S.goals.tea,mode,!!document.querySelector('dialog.dn'),room&&!room.nlSat,Q.card.slice(0,60)]");ok(f'it ends well, whatever you answer ({k})',d and r[0]>=100 and r[1]==1 and r[2]==1 and not r[4] and r[5],r)
    x=E("()=>S.x+','+S.y");pg.keyboard.down('s');pg.wait_for_timeout(600);pg.keyboard.up('s');ok('and you can walk away',E("()=>S.x+','+S.y")!=x or E("()=>!room"))
    pg.wait_for_timeout(1500);ok('it does not start again',E("()=>mode")=='world' and not E("()=>!!document.querySelector('dialog.dn')"));ok('no errors',not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
