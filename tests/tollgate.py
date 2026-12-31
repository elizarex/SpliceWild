"""The toll gate: really shut, no way round, lose and wake up in your last rest house, win and it is open for good. With a controller too.
   python3 tests/tollgate.py [folder for pictures]"""
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[];out=sys.argv[1] if len(sys.argv)>1 else ''
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260],flush=True);v or bad.append(n)
FLOOD="""()=>{const t=TG.t,seen=new Uint8Array(WW*WH),q=[W.I(W.start.x,W.start.y)];seen[q[0]]=1;let inn=0;for(let h=0;h<q.length;h++){const i=q[h],x=i%WW,y=i/WW|0;if(Math.abs(x-t.x)<=t.hw&&Math.abs(y-t.y)<=t.hh)inn++;for(const o of[1,-1,WW,-WW])if(!seen[i+o]&&!W.solid[i+o]){seen[i+o]=1;q.push(i+o)}}return[inn,q.length]}"""
from playwright.sync_api import Page
_g=Page.goto;Page.goto=lambda s,u,**k:_g(s,u,**{"timeout":120000,"wait_until":"domcontentloaded",**k})
with sync_playwright() as p:
    b,pg=start(p,1100,620);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;n=[0]
    def pic(k):
        if out:n[0]+=1;pg.screenshot(path=f'{out}/toll{n[0]:02d}_{k}.png')
    def until(js,s=40,press=True):
        t=time.time()
        while time.time()-t<s:
            if E(js):return True
            if press and E("()=>!$('talk').hidden&&!$('choices').children.length||!!(RS&&!RS.paused&&!$('choices').children.length)"):pg.keyboard.press('Space')
            pg.wait_for_timeout(120)
        return False
    choice="()=>$('choices').children.length>0"
    def settled():return until("()=>mode==='world'&&!TG.busy&&!RS&&isFree()",60)
    E("()=>{S.party=[spawn(SP[20],24,makeRng('t')),spawn(SP[7],22,makeRng('u'))];S.coins=1000;S.timing='auto';bootWorld()}")
    ok('it is shut',E("()=>!!TG.shut&&TG.gates.length>0"),E("()=>[TG.t.n,TG.gates,TG.ring.length]"));f=E(FLOOD);ok('nobody can walk in anywhere',f[0]==0,f)
    ok('the train does not stop there',E("()=>{S.visited.c=1;return !mtOpen('d')}"))
    E("()=>{const g=TG.gates[0];place(g.x+g.s*9,g.y+1);S.dir=g.s>0?1:2;VW.yaw=VW.to=0}");pg.wait_for_timeout(2500);pic('map')
    for a in(1.57,-1.57):E("a=>{VW.yaw=VW.to=a}",a);pg.wait_for_timeout(700);pic('map')
    E("()=>{VW.yaw=VW.to=0}");E("()=>{S.sg.flag.tg_open=0;travel(TG.t)}");pg.wait_for_timeout(500);ok('travelling there stops outside',E("()=>!W.townAt(S.x,S.y)&&Math.abs(S.x-TG.gates[0].x)<10"),E("()=>[S.x,S.y]"))
    def pieces(w):
        D=E("()=>S.tg.drop.map(d=>[...d,solidAt(d[1],d[2]),!!W.townAt(d[1],d[2])])");ok(w+'five pieces lie about, where you can walk',len(D)==5 and not any(d[3] for d in D) and len({(d[1],d[2]) for d in D})==5,D)
        pg.wait_for_timeout(2500);E("()=>{const g=TG.gates.find(g=>Math.abs(g.x-S.tg.drop[0][1])<20);place(g.x+g.s*9,g.y+1);VW.yaw=VW.to=g.s>0?1.57:-1.57}");pg.wait_for_timeout(1500);pic('pieces')
        y=E("()=>Object.entries(TG.bm).map(([k,m])=>[k,+(m.position.y-heightAt(m.position.x,m.position.z)).toFixed(2)])");ok(w+'on the ground, not in it and not over it',len(y)==5 and all(abs(q[1])<.06 for q in y),y)
        for k,x,z,*_ in D:E("([x,z])=>{place(x,z);arrive()}",[x,z]);pg.wait_for_timeout(120)
        r=E("()=>[Object.keys(S.tg.bits).length,S.tg.drop.length]");ok(w+'all of them picked up',r==[5,0],r)
        E("()=>{closePanel();mode='world';S.coins=5000;fusionPanel({D:[S.party[1]],pick:{},mut:false});const b=[...$('pbody').querySelectorAll('button')].find(b=>/donor/i.test(b.textContent));b.click()}");n=E("()=>[...$('pbody').querySelectorAll('.pick')].filter(b=>/Toll/.test(b.textContent)).length");ok(w+'the Fusion Lab offers them',n==5,n);pic('lab')
        E("()=>[...$('pbody').querySelectorAll('.pick')].find(b=>/fists/.test(b.textContent)).click()");pg.wait_for_timeout(400);pic('lab');r=E("()=>[...$('pbody').querySelectorAll('.part')].map(q=>[...q.querySelectorAll('button')].filter(b=>!b.hidden).length)");ok(w+'fists only give arms',r==[1,1,2,1,1],r)
        E("()=>{const b=[...$('pbody').querySelectorAll('button.coral')].pop();b.click();b.click()}");pg.wait_for_timeout(2600);r=E("()=>[!!S.tg.bits.arms,S.party.some(c=>c.sp<0&&c.g.arms[0]===tgGiant().g.arms[0]),S.made.lost.some(x=>/fists/.test(x)),S.party.length]");ok(w+'and are used up',r==[False,True,False,2],r)
        E("()=>{for(const k of SLOT_KEYS)S.tg.bits[k]=1;closePanel();const D=SLOT_KEYS.map(tgBit);const st={D,pick:tgPicks(D),mut:false};fusionPanel(st);doFuse(st)}");pg.wait_for_timeout(2600);r=E("()=>[S.box[0]&&S.box[0].nick,Object.keys(S.tg.bits).length]");ok(w+'all five make him again',r==['Toll',0],r);pic('back')
        r=E("()=>{const s=JSON.parse(JSON.stringify(S));s.tg={bits:{head:1,x:2},drop:[['arms',50,50],['arms','a',1],['head',9,9]]};return cleanSave(s).tg}");ok(w+'a save keeps the pieces, and only those',r=={'bits':{'head':1},'drop':[['arms',50,50]]},r);E("()=>{closePanel();S.box=[];S.party=S.party.slice(0,1).concat([spawn(SP[7],22,makeRng('u'))]);delete S.tg;const f=S.sg.flag;delete f.tg_dead;delete f.tg_back;mode='world'}")
    # the first time, on foot
    E("()=>{const g=TG.gates[0];place(g.x+g.s*8,g.y+1);P.path=findPath(g.x+g.s*3,g.y+1).p}")
    ok('approach waits for interaction',until("()=>!P.path.length&&P.t>=1&&!TG.busy&&!!isFree()",20,False))
    E("()=>{const g=TG.gates[0];place(g.x+g.s,g.y+1);S.dir=g.s>0?1:2;tryStep(S.dir)}")
    ok('bump does not start the film',E("()=>!TG.busy&&!RS&&!!tgKeeper()"))
    E("()=>{interact();0}")
    ok('Bridget has five answers',until(choice,40) and E("()=>$('choices').children.length===5"));E("()=>{const c=$('choices');c.children[1].click();c.replaceChildren()}")
    ok('Bridget starts the scene',until("()=>TG.busy===1",20))
    for i in range(16):
        pg.wait_for_timeout(1100);pic('first')
        if E(choice):break
        pg.keyboard.press('Space')
    ok('there is a choice',until(choice));pic('ask');C=E("()=>[...$('choices').children].map(b=>b.textContent)");ok('three of them',len(C)==3,C)
    E("()=>$('choices').children[2].click()");ok('you can leave it',settled() and E("()=>!!TG.shut"))
    ok('nobody was hurt by it',E("()=>S.coins===1000"))
    E("()=>closePanel()")
    for mode in(['classic'] if '-q' in sys.argv else('classic','death','brawl')):
        for win in(0,1):
            E("m=>{S.bmode=m;S.sg.flag.tg_open=0;S.rest='a';S.coins=1000;healAll();S.party.forEach(c=>c.hp=maxHp(c));const g=TG.gates[0],[x,y]=tgFront(g);place(W.start.x,W.start.y);bootWorld();place(x,y);S.dir=g.s>0?1:2;TG.cool=0}",mode);pg.wait_for_timeout(300)
            E("()=>{const g=TG.gates[0];S.x=g.x+g.s;Object.assign(P,{fx:S.x,t:1,path:[]});S.dir=g.s>0?1:2;tryStep(S.dir);interact();0}")
            w=f'{mode}, {"win" if win else "lose"}: '
            if not until(choice,30):ok(w+'the scene',0,E("()=>[TG,mode].map(String)"));continue
            E("()=>$('choices').children[0].click()")
            if not until("()=>B&&(BW?BW.t>.4:B.wait)",60,True):ok(w+'the fight starts',0,E("()=>[mode,!!B,!!RS,TG.busy]"));continue
            r=E("()=>[pzCtx(),B.b.a(1).c.lv,maxHp(B.b.a(1).c),B.b.a(0).c.lv,maxHp(B.b.a(0).c),!!B.opt.trainer]");ok(w+'the buttons belong to the fight',r[0]in('cmd','fight'),r)
            if win and mode!='brawl':pg.wait_for_timeout(600);pic('fight')
            E("w=>{const s=w?1:0;for(const q of B.b.s[s].team)q.c.hp=0;if(BW){BW.ko=0;B.b.over=w?'win':'lose';bwEnd(B.b.over)}else{B.b.over=w?'win':'lose';const x=B;x.res&&(noButtons(),leaveArena?.call?0:0)}}".replace('leaveArena?.call?0:0','0'),win)
            if mode!='brawl':
                E("()=>{if(typeof go==='function')go({a:'guard'});else{const b=$('acts').querySelector('button:not(:disabled)');b&&b.click()}}")
                for i in range(200):
                    if E("()=>!B||mode!=='battle'"):break
                    if E("()=>!!(B&&B.wait)"):E("()=>{const b=$('acts').querySelector('button:not(:disabled)');b&&b.click()}")
                    pg.keyboard.press('Space');pg.wait_for_timeout(120)
            if win:
                kill=mode=='classic';ok(w+'he is on his back, and you are asked',until("()=>!!RS&&RS.ev.id==='tg.down'&&!$('talk').hidden&&$('choices').children.length===2&&/hand up/.test($('choices').textContent)",40));mode=='classic' and pic('down');ok(w+'and he really lies there',E("()=>{const r=RS.act.toll.e.m.userData.rig;return r.clip&&r.clip.n==='tgflat'}"))
                E("k=>$('choices').children[k].click()",1 if kill else 0)
                for i in range(18 if kill else 0):
                    pg.wait_for_timeout(700);pic('dead')
                    if E("()=>TG.lift>.9"):break
                    if i%3==2:pg.keyboard.press('Space')
                for i in range(7):
                    pg.wait_for_timeout(900);mode=='classic' and pic('won')
                    if E("()=>TG.lift>.9"):break
            done=settled();E("()=>closePanel()");s=E("()=>[mode,!!TG.shut,W.townAt(S.x,S.y)&&W.townAt(S.x,S.y).id,S.coins,S.party.every(c=>c.hp>0),!!B,TG.lift]")
            if win:ok(w+'the gate is up',done and not s[1] and s[3]>=1000,s);kill and pieces(w);f=E(FLOOD);ok(w+'and you can walk in',f[0]>100,f)
            else:ok(w+'you wake up in your rest house, and it is still shut',done and s[1] and s[2]=='a' and s[3]==900 and s[4],s)
    pg.wait_for_timeout(2500);E("()=>{const g=TG.gates[0];place(g.x+g.s*7,g.y+1);VW.yaw=VW.to=0}");pg.wait_for_timeout(1800);pic('open')
    E("()=>{const g=TG.gates[0];P.path=findPath(g.x-g.s*4,g.y+1).p}");ok('through the gate',until("()=>!!S.visited.d",25),E("()=>[S.x,S.y]"))
    r=E("()=>{const s=JSON.parse(JSON.stringify(S));S=cleanSave?cleanSave(s)||s:s;bootWorld();return[!!TG.shut,!!S.sg.flag.tg_open]}");ok('still open after loading',r==[False,True],r)
    r=E("()=>{S.sg.flag.tg_open=0;place(TG.t.x,TG.t.y+1);bootWorld();const a=!!TG.shut;place(W.start.x,W.start.y);S.rest='d';bootWorld();const b=!!TG.shut;S.rest='a';bootWorld();return[a,b,!!TG.shut]}");ok('nobody is shut in',r==[False,False,True],r)
    ok('no errors',not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
