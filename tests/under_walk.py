import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from halls_lib import drive,upto
from under_base import *
import collections
REACH="""()=>{/* what can be walked to from here */const W_=W,s=W_.I(S.x,S.y),D=new Set([s]),Q=[s];for(let h=0;h<Q.length;h++)for(const o of[1,-1,WW,-WW]){const j=Q[h]+o;if(!D.has(j)&&!W_.solid[j]){D.add(j);Q.push(j)}}
 const near=(x,y,w=1,h=1)=>{for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++)if(D.has(W_.I(x+a,y+b)))return 1;return 0};const F=[0,0,0,0,0,0,0];for(const i of D)F[unFloor(i%WW,(i/WW)|0)]++;
 return{F,noNpc:W_.npcs.filter(n=>F[unFloor(n.x,n.y)]>50&&!near(n.x,n.y)).map(n=>n.id),noSign:[...new Set(W_.signs.filter(n=>F[unFloor(n.x,n.y)]>50&&!near(n.x,n.y)).map(n=>n.id))].filter(id=>!W_.signs.some(q=>q.id===id&&near(q.x,q.y))),noItem:W_.items.filter(n=>F[unFloor(n.x,n.y)]>50&&!near(n.x,n.y)).length}}"""
with sync_playwright() as p:
    b,pg=ub(p,1000,600);E=pg.evaluate;fr=[]
    E("()=>{S.timing='auto';S.bmode='classic';S.fast=true;const o=unTitle;unTitle=()=>{}}")
    w0=E("()=>[S.x,S.y,MOOD.bone.fog.join(),BIOMES.bone.n,gcol(BIOMES.bone.g).join(),gcol(0).join(),W.biome(S.x,S.y),BIOMES.bone.mu]")
    # the call, then the hole behind the desk
    E("()=>{unS().fl={};unCall();0}");s=drive(pg,lambda s:0,n=60);print('call',s['free'],E("()=>unGoal()"))
    E("()=>{enterRoom(W.buildings.find(b=>b.k==='league'))}");pg.wait_for_timeout(1500);fr.append(shot(pg));print('league',E("()=>[room.n,room.npcs.map(n=>n.n+(room.solid[room.I(n.x,n.y+1)]?' BLOCKED':'')).join(', '),room.furn.filter(f=>f.k==='unHole').length]"))
    E("()=>{unHole(1);0}");s=drive(pg,lambda s:0,n=80,log=False);pg.wait_for_timeout(1500);print('down',E("()=>[UN.on,S.x,S.y,mode,W===UN.W]"));fr.append(shot(pg))
    def talk(js,pick=0,n=140,until=None):
        E("j=>{const f=eval(j);Promise.resolve(typeof f==='function'?f():f).catch(e=>console.error(e));0}",js);pg.wait_for_timeout(120);return drive(pg,(lambda s:pick) if not callable(pick) else pick,n=n,until=until)
    for k in range(6):
        r=E(REACH);print('round',k,r)
        for q in E("k=>W.npcs.filter(n=>unFloor(n.x,n.y)===k&&!n.id.startsWith('un_lord')).map(n=>n.id)",k):
            s=talk(f"W.npcs.find(n=>n.id==='{q}').act",lambda s:len(s['ch'])-1);print('  ',q,s['free'],s['sheet'] and s['title'])
            if s['sheet']:E("()=>closePanel()")
        ids=E("k=>[...new Set(W.signs.filter(n=>unFloor(n.x,n.y)===k&&!/^(mem|lift|kdoor)/.test(n.id)).map(n=>n.id))]",k)
        bad=[]
        for q in ids:
            s=talk(f"W.signs.find(n=>n.id==='{q}').act",lambda s:0 if s['ch'] and ('Sit' in s['ch'][0] or 'Light' in s['ch'][0] or 'heard' in s['ch'][0] or 'queue' in s['ch'][0]) else len(s['ch'])-1)
            if s['sheet']:E("()=>closePanel()");pg.wait_for_timeout(60)
            elif not s['free']:bad.append((q,s))
        print('   things',len(ids),'bad',bad[:2])
        if k<5:
            E("()=>{window.US=unShadow;unShadow=async i=>true}");s=talk(f"()=>unMemDoor({k})",0);E("()=>{unShadow=US}")
            s=talk(f"()=>unLord({k})",0,n=300);pg.wait_for_timeout(400);fr.append(shot(pg));print('   lord',k,s['free'],s['mode'],E("()=>[S.un.lords,S.un.mem,S.coins,unGoal()[0]]"))
        else:
            s=talk("()=>unJudge()",0);print('   heard',E("()=>S.un.fl.heard"));s=talk("()=>unAnswer()",0,n=120);pg.wait_for_timeout(500);fr.append(shot(pg));print('   door',s['free'],E("()=>[S.un.lords,S.party.map(nameOf),S.box.map(nameOf)]"))
        if k==2:
            # save and load down here
            a=E("()=>{save(true);return [S.x,S.y,JSON.stringify(S.un)]}");pg.wait_for_timeout(300);pg.reload();pg.wait_for_timeout(1200);pg.click('#btnContinue');pg.wait_for_timeout(2500)
            E("()=>{window.SW=ms=>new Promise(r=>setTimeout(r,ms));unTitle=()=>{}}") if False else None
            c=E("()=>[S.x,S.y,JSON.stringify(S.un),UN.on]");print('RELOAD',a[:2],c[:2],c[3],a[2]==c[2] or (a[2],c[2]))
            E("()=>{unTitle=()=>{};S.timing='auto';window.SAYS=()=>({who:$('who').textContent,said:$('said').textContent,ch:[...$('choices').querySelectorAll('button')].map(b=>b.textContent),open:!$('talk').hidden,sheet:!$('sheet').hidden,title:$('ptitle').textContent,mode,free:isFree()})}")
        if k<6:
            E("k=>{unStand(...(k<5?unDoor(k+1):[UN_X,UN_Y+22]))}",k)
    print('ERR',pg.bad[:5]);sheet(fr,4,'/tmp/UN3.png',2);b.close()
