import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cbase import *
import time
def ub(p,w=1280,h=720):
    b,pg=start(p,w,h);bad=[];pg.on('pageerror',lambda e:bad.append(str(e)[:200]+(e.stack or '')[:500]));pg.bad=bad
    pg.evaluate("""()=>{for(const k of['momHug','dadCoins','labThanks'])S.got[k]=1;S.text='instant';S.coins=20000;S.end='hold';for(const t of ['b','c','e','f','h','i','k'])rib().won[t]=1;S.told={vale:1,mom:1,dad:1,lab:1};const r=makeRng('hl');S.party.length=0;for(const i of[20,41,61])S.party.push(spawn(SP[i],48,r));for(const c of S.party){c.hp=maxHp(c);c.love=60}sgS().T=1e9;S.bondT=1e9;unS().fl.call=1;window.SAYS=()=>({who:$('who').textContent,said:$('said').textContent,ch:[...$('choices').querySelectorAll('button')].map(b=>b.textContent),open:!$('talk').hidden,sheet:!$('sheet').hidden,title:$('ptitle').textContent,mode,free:isFree()})}""")
    return b,pg
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg=ub(p);E=pg.evaluate;fr=[]
    t=time.time();print(E("()=>{const t=performance.now();const r=unEnter(0);return [r,Math.round(performance.now()-t),S.x,S.y,UN.reach]}"));pg.wait_for_timeout(1500);fr.append(shot(pg));pg.wait_for_timeout(4500);fr.append(shot(pg))
    for k in range(1,7):
        E("k=>{unS().f=Math.max(unS().f,k);unStand(...(k<6?unDoor(k):[UN_X,UN_Y+22]))}",k);pg.wait_for_timeout(1600);fr.append(shot(pg))
    sheet(fr,3,'/tmp/UN1.png',2);print(pg.bad[:3]);b.close()
