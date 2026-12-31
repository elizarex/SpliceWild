"""The motion of the menus, one picture every N frames of 1/30 s, on a clock that we turn by hand. python3 tests/uimotion.py out.jpg what step count [from]"""
import sys,os
OUT,WHAT,ST,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);F0=int(sys.argv[5]) if len(sys.argv)>5 else 0
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.argv=['x','/tmp/x.png','x']
from film import *
import film;from cbase import start as st0
film.start=lambda p,W,H:st0(p,1280,720)
OPEN={'pause':"()=>{mode='world';dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}",
 'bag':"()=>{mode='world';bagPanel()}",'shut':"()=>{bagPanel();for(const a of document.getAnimations())a.finish();vqT.t0-=4000;$('pclose').click()}",'wipe':"()=>{$('wipe').classList.remove('go');void $('wipe').offsetWidth;$('wipe').classList.add('go')}",
 'ko':"()=>vqKO()",'break':"()=>vqBreak()",'call':"()=>vqCall('Constable Pellow','FIGHT!')",'tag':"()=>{vqTag(0,'COUNTER!','#ffdd1c');vqTag(1,'3 HITS','#fff')}"}
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;pg.wait_for_timeout(700)
    # our own clock
    E("""()=>{window.NOW=performance.now();performance.now=()=>NOW;const R=[];let id=1;window.requestAnimationFrame=f=>{R.push([++id,f]);return id};window.cancelAnimationFrame=i=>{const k=R.findIndex(r=>r[0]===i);if(k>=0)R.splice(k,1)};
      const seen=new WeakSet();window.TURN=ms=>{for(let t=0;t<ms-.01;t+=1000/60){NOW+=1000/60;for(const a of document.getAnimations()){if(!seen.has(a)){seen.add(a);a.pause();a.currentTime=0}try{const e=a.effect.getComputedTiming().endTime,n=(a.currentTime||0)+1000/60;if(n>=e&&isFinite(e)){a.currentTime=e;a.finish()}else a.currentTime=n}catch(x){}}for(const r of R.splice(0))r[1](NOW)}}}""")
    E(OPEN[WHAT]);E("()=>{for(const a of document.getAnimations()){a.pause();a.currentTime=0}}");fr=[]
    if F0:E("ms=>TURN(ms)",F0*1000/30)
    for i in range(N):
        im=shot(pg);ImageDraw.Draw(im).text((10,690),'frame %d'%(F0+i*ST),fill=(255,0,0));fr.append(im);E("ms=>TURN(ms)",ST*1000/30)
    print(bad[:3]);sheet(fr,4,OUT,3 if N>8 else 2);b.close()
