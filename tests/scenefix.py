"""Postage Due and the framing guard. python3 tests/scenefix.py [outdir]. Sheets: postage.png, older.png"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
from playwright.sync_api import Page
_go=Page.goto;Page.goto=lambda s,u,**k:_go(s,u,**{"timeout":240000,**k})
_cl=Page.click;Page.click=lambda s,q,**k:_cl(s,q,**{"timeout":120000,**k})
out=sys.argv[1] if len(sys.argv)>1 else '/tmp/sf'
os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b,pg=start(p,720,440);E=pg.evaluate;bad=[];pg.on('pageerror',lambda e:bad.append(str(e)))
    ok=E("""()=>{const n=W.npcs.find(n=>n.q==='painter');if(!n)return 0;window.N=n;for(const[a,b]of[[0,1],[1,0],[-1,0],[0,-1]])if(!solidAt(n.x+a,n.y+b)){S.x=n.x+a;S.y=n.y+b;break}
      Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});window.B0=[S.x,S.y,JSON.stringify(S.bag),S.coins];window.J=sfPostageDue(n);return 1}""");assert ok,'no painter'
    fr=[];E("()=>{window.SFT=0}");pg.wait_for_function("()=>sfOn&&RS&&RS.cam&&RS.cam.k==='own'",timeout=120000)
    for t in(1,2.6,3.5,5.2,7.6,8.6):
        E("t=>{window.SFT=t}",t);pg.wait_for_timeout(2500);fr.append(shot(pg))
        print(t,E("()=>{const l=v=>{const x=v[0]-RS.cx,z=v[2]-RS.cz,c=Math.cos(RS.th),s=Math.sin(RS.th);return[x*c-z*s,v[1]-heightAt(RS.cx,RS.cz),x*s+z*c].map(n=>+n.toFixed(1))};return[l(cam3.position.toArray()),l(RS.cam.p),+cam3.fov.toFixed(0),+cnS.fo.toFixed(1),['me','sfLinus'].map(k=>{const a=RS.act[k];return l([a.x,0,a.z])})]}"))
    E("()=>{window.SFT=10}")
    E("async()=>{await J}");sheet(fr,3,out+'/postage.png',s=1)
    state="()=>[!RS,S.x===B0[0]&&S.y===B0[1],S.coins===B0[3]&&JSON.stringify(S.bag)===B0[2],!$('hud').hidden,!document.getElementById('film')&&!sfOn]"
    pg.wait_for_timeout(500);r=E(state);print('done',r);assert all(r)
    E("()=>{window.J=sfPostageDue(N)}");pg.wait_for_function("()=>sfOn&&sfOn.t>1",timeout=120000);pg.keyboard.press('Escape');E("async()=>{await J}");pg.wait_for_timeout(500);r=E(state);print('skip',r);assert all(r)
    # an older kind of scene: one long line, then the camera takes in the listener
    E("async()=>{await raOpen({cast:{ash:[1,0]}});raSay('ash',['I do not know why I do the watering. Somebody ought to.'])}")
    fr=[]
    def pic():
        fr.append(shot(pg));print('head',E("()=>{const w=cnWho(RS.sp),v=new THREE.Vector3(w.e[0],w.e[1]+w.hd*.6,w.e[2]).project(cam3),m=new THREE.Vector3(...w.e).project(cam3);return[RS.sp.id,+(.5-v.y*.5).toFixed(2),+(m.x*.5+.5).toFixed(2),sfG.alt]}"))
    pg.wait_for_function("()=>RS&&RS.words&&RS.sp&&sfG.key===RS.cam&&sfG.n>1")
    pic()
    # Advance just the held-shot clock before the actor finishes speaking.
    E("()=>{sfG.age=performance.now()-6100}")
    pg.wait_for_function("()=>sfG.alt===1",timeout=8000);pg.wait_for_timeout(250);pic()
    E("()=>{RS.cam={p:[RS.sp.x,.3,RS.sp.z+1.2],q:[RS.sp.x,.2,RS.sp.z],p2:[RS.sp.x,.3,RS.sp.z+1.2],q2:[RS.sp.x,.2,RS.sp.z],f:30,r:0,t:0,d:9}}");pg.wait_for_timeout(1500);pic()
    sheet(fr,3,out+'/older.png',s=1);print('errors',bad[:3]);b.close();assert not bad,bad[:3]
