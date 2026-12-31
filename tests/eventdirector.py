"""The event director: automatic scenes wait, are offered, begin when you answer, and never twice. And the toll gate by talk.
   python3 tests/eventdirector.py [folder for pictures]"""
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[];out=sys.argv[1] if len(sys.argv)>1 else ''
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,str(x)[:240],flush=True);v or bad.append(n)
from playwright.sync_api import Page
_g=Page.goto;Page.goto=lambda s,u,**k:_g(s,u,**{"timeout":120000,"wait_until":"domcontentloaded",**k})
with sync_playwright() as p:
    b,pg=start(p,1000,600);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    def pic(k):
        if out:pg.screenshot(path=f'{out}/xd_{k}.png')
    def until(js,s=25,press=False):
        t=time.time()
        while time.time()-t<s:
            if E(js):return True
            if press:
                if E("()=>$('choices').children.length>0"):E("()=>$('choices').children[0]?.click()")
                elif E("()=>!isFree()"):pg.keyboard.press('Space')
            pg.wait_for_timeout(110)
        return False
    ok('a new game has its first monster',until("()=>S.party.length>0&&isFree()",15,True),E("()=>[S.party.length,mode,S.story]"))
    ok('and its first task',E("()=>{hud();return $('goal').textContent.length>8&&!XD.o}"),E("()=>$('goal').textContent"))
    # nell in the square: due, but only when it is allowed
    STEP="()=>{S.steps=600;S.bondT=-999;sgS().T=-999;bdOutside();return[!!raSum,XD.o&&XD.o.id,xdWhy()]}"
    E("()=>{S.party=[spawn(SP[20],12,makeRng('t'))];xdS().rest=0;roam.length=0}")
    E("()=>bagPanel()");ok('it waits in a shop or menu',E(STEP)==[False,None,'busy'],E(STEP));E("()=>closePanel()")
    r=E("()=>{B={b:{}};try{return("+STEP+")()}finally{B=null}}");ok('it waits in a fight',r==[False,None,'battle'],r)
    r=E("()=>{const o=WV.on;WV.on=1;try{return("+STEP+")()}finally{WV.on=o}}");ok('it waits in a car',r==[False,None,'vehicle'],r)
    E("()=>{xdS().rest=100;0}");r=E(STEP);ok('it rests after a big scene',r[0]==False and r[2]=='',r);ok('rest is saved',E("()=>cleanSave(JSON.parse(JSON.stringify(S))).xd.rest>90"))
    E("()=>{xdS().rest=0;const t=W.towns.find(t=>t.id==='a');0}");r=E(STEP);ok('then somebody stands there',r[0] and not E("()=>sgBusy"),r)
    pg.wait_for_timeout(1500);pic('offer');ok('the goal box says who and why',E("()=>{hud();return/Nell.*rhyme/.test($('goal').textContent)}"),E("()=>$('goal').textContent"))
    ok('nothing starts by itself',E("()=>!sgBusy&&!!raSum&&isFree()"))
    E("()=>{raSum.n.act();0}");ok('talking starts it',until("()=>!!sgBusy",8));ok('it ends',until("()=>!sgBusy&&isFree()",60,True))
    r=E("()=>[sgS().done['c01.rhyme'],Math.round(xdS().rest)]");ok('done, and a long rest',r[0]==1 and r[1]>150,r)
    E("()=>{xdS().rest=0;0}");E(STEP);ok('never twice',E("()=>!raSum||raSum.e.id!=='c01.rhyme'"),E("()=>raSum&&raSum.e.id"))
    ok('also after save and load',E("()=>cleanSave(JSON.parse(JSON.stringify(S))).sg.done['c01.rhyme']===1"))
    # your own monster shows it
    E("()=>{if(raSum){raTake(raSum.n.id);raSum=null}XD.o=xdBond(LORE.bonds.find(b=>b.id==='lead_half'));hud();0}");pg.wait_for_timeout(500);pic('lead')
    ok('own monster: a button and a line',until("()=>/found|Talk|Enter|Look/.test($('act').textContent)",5) and E("()=>/show you/.test($('goal').textContent)"),E("()=>[$('act').textContent,$('goal').textContent]"))
    E("()=>{XD.other=0;xdBegin(XD.o);0}");until("()=>!isFree()",5);until("()=>isFree()&&!sgBusy",40,True);ok('and it is over',E("()=>!!S.bond.lead_half&&!XD.o"))
    # a room
    E("()=>{sgS().done['c01.man']=1;S.vane=0;xdS().rest=0;S.steps=1200;S.bondT=-999;sgS().T=-999;rib().won.b=1;enterRoom(W.buildings.find(b=>b.k==='rest'));0}");ok('in a room it is offered too',until("()=>!!XD.rm",12) and E("()=>!sgBusy"),E("()=>[XD.rm&&XD.rm.id,ribN(),xdWhy(),$('act').textContent]"));pic('room')
    E("()=>{xdBegin(XD.rm);0}");ok('and begins',until("()=>!!sgBusy||mode==='talk'",8));until("()=>isFree()&&!sgBusy",70,True)
    # the omen is not lost
    E("()=>{if(room)closeRoom(false);S.omen=4;mode='world';bagPanel();omen();0}");ok('an omen waits for the menu',E("()=>S.omen===4"));E("()=>{closePanel();S.omen=0;0}")
    # the toll
    E("()=>{rib().won={};delete S.xd.toll;S.party=[spawn(SP[20],24,makeRng('t'))];S.rest='a';const g=TG.gates[0],[x,y]=tgFront(g);bootWorld();place(x,y);g.k=1;VW.yaw=VW.to=0;0}");pg.wait_for_timeout(2500)
    r=E("()=>[!!TG.shut,XT.p.map(q=>q.k+q.x+','+q.y),XT.near]");ok('three things and a lamp on each side',r[0] and len(r[1])==8,r);pic('toll')
    E("()=>{const q=XT.p.find(q=>q.k==='car');place(q.x,q.y+1);hud();0}");pg.wait_for_timeout(1300);pic('car');ok('look at the car',E("()=>$('act').textContent==='Look'&&(interact(),true)"));until("()=>isFree()&&!!xdT().car",12,True);ok('it is remembered',E("()=>xdT().car===1"))
    TALK="()=>{const g=TG.gates[0];S.x=g.x+g.s;S.y=g.y+1;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});S.dir=g.s>0?1:2;TG.cool=0;interact();0}"
    def pick(i):E("i=>{const c=$('choices');c.children[i].click();c.replaceChildren()}",i)
    def menu():
        t=time.time()
        while time.time()-t<60 and not E("()=>$('choices').children.length>0"):E("()=>!$('talk').hidden") and pg.keyboard.press('Space');pg.wait_for_timeout(110)
        return E("()=>[$('talk').textContent.slice(0,160),$('choices').children.length]")
    E(TALK);r=menu();ok('five answers, and she saw you at the car',r[1]==5,r);pic('bridget')
    pick(3);r=menu();ok('the noise',r[1]==5,r)
    pick(4);pg.wait_for_timeout(500);ok('later really leaves',until("()=>isFree()&&!TG.busy",15,True) and E("()=>!!TG.shut&&!S.sg.flag.tg_met"))
    E(TALK);r=menu();ok('she knows you',r[1]==5,r);pick(1);ok('the big scene',until("()=>TG.busy===1",10))
    r=0
    if until("()=>!!RS",15):
        r=menu();ok('his face at the gate, three answers',r[1]==3,r);E("()=>$('choices').children[0]?.click()")
        if until("()=>B&&(BW?BW.t>.4:B.wait)",60,True):
            E("()=>{S.sg.flag.tg_t=1;for(const q of B.b.s[1].team)q.c.hp=0;if(BW){BW.ko=0;B.b.over='win';bwEnd('win')}else{B.b.over='win';const b=$('acts').querySelector('button:not(:disabled)');typeof go==='function'?go({a:'guard'}):b&&b.click()}}")
            t=time.time()
            while time.time()-t<100 and not E("()=>!TG.busy&&isFree()&&!!S.sg.flag.tg_open"):
                if E("()=>$('choices').children.length>0"):E("()=>$('choices').children[0]?.click()")
                elif E("()=>!!(B&&B.wait)"):E("()=>{const b=$('acts').querySelector('button:not(:disabled)');b&&b.click()}")
                else:pg.keyboard.press('Space')
                pg.wait_for_timeout(120)
    r=E("()=>[S.sg.flag.tg_open,S.sg.flag.tg_end,TG.shut,mode]");ok('settled',r[0]==1 and r[2]==0,r)
    ok('she stands there afterwards',until("()=>W.npcs.some(n=>n.id==='xdstile')",10));pic('after')
    ok('no errors',not er,er);b.close()
print('\n%d failed'%len(bad),bad);sys.exit(bool(bad))
