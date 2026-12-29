"""Contact sheet of story scenes as they are really played.  python3 tests/story_film.py c03.k1,c30.storm out.png 8 2.6   (ids, picture, frames each, seconds between)"""
import sys,time
from story_h import *
LIM=130
IDS=sys.argv[1].split(',');OUT=sys.argv[2];N=int(sys.argv[3]) if len(sys.argv)>3 else 8;GAP=float(sys.argv[4]) if len(sys.argv)>4 else 2.6
with sync_playwright() as p:
    b,pg=boot(p,1280,720);E=pg.evaluate;E("()=>{window.GFX_LOCK=1;RIB(4)}");fr=[]
    for ID in IDS:
        n=0;t=time.time();last=-9
        E("i=>{window.FN=0;const e=SAGA.find(e=>e.id===i);mode='talk';Promise.resolve(sgPlay(e)).then(()=>FN=1,x=>FN=String(x&&x.stack||x))}",ID)
        while time.time()-t<LIM and n<N:
            s=E("()=>[FN,$('subs')&&$('subs').textContent,$('subs')&&$('subs').className,mode,!!film,!!RS]")
            if s[0]:break
            if time.time()-last>GAP:last=time.time();n+=1;fr.append(shot(pg))
            if s[2] and 'ask' in s[2]:pg.keyboard.press('Enter')
            pg.wait_for_timeout(60)
        print(ID,s,n,E("()=>CN.hist.slice(0,14)"),flush=True)
        if ID!=IDS[-1]:
            for i in range(90):
                pg.keyboard.press('Escape')
                if E("()=>FN"):break
                E("()=>{try{const c=$('choices').children;if(c.length)c[0].click();else if(talkNext)talkNext()}catch(e){}}");pg.wait_for_timeout(150)
    sheet(fr,4,OUT,3);print('errors',pg.bad[:4]);b.close()
