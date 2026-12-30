"""Video to movement in the studio. python3 tests/studiovideo.py out_folder clip.webm [x0 y0 x1 y1 at] ...  A clip is followed by an optional box.
   Needs http, because a page opened from disk may not read the human model."""
import re,sys,os,http.server,threading,functools;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):0
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(H)));threading.Thread(target=srv.serve_forever,daemon=True).start();os.environ['BASE']=f'http://127.0.0.1:{srv.server_port}'
from cbase import *
out=sys.argv[1];jobs=[]
for a in sys.argv[2:]:
    if os.path.exists(a):jobs.append([a,[]])
    else:jobs[-1][1].append(float(a))
bad=0
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    E("()=>{S.party=[spawn(SP[20],20,makeRng('st'))];settingsPanel()}");pg.click('#axLaunch');pg.wait_for_timeout(1200);U="document.querySelector('.axVideo').shadowRoot"
    for f,bx in jobs:
        n=os.path.basename(f).split('.')[0];pg.locator('.axVideo input[type=file]').set_input_files(f);pg.wait_for_function(f"()=>{{const v={U}.querySelector('video');return v.readyState>=2&&v.duration>0}}");pg.wait_for_timeout(300)
        if bx:
            E(f"t=>{{const s={U}.querySelector('#seek');s.value=t;s.oninput()}}",bx[4]);pg.wait_for_timeout(500);E(f"()=>{U}.querySelector('#who').click()");r=E(f"()=>{{const r={U}.querySelector('canvas').getBoundingClientRect();return[r.left,r.top,r.width,r.height]}}")
            pg.mouse.move(r[0]+bx[0]*r[2],r[1]+bx[1]*r[3]);pg.mouse.down();pg.mouse.move(r[0]+bx[2]*r[2],r[1]+bx[3]*r[3],steps=4);pg.mouse.up();print('  box:',E(f"()=>{U}.querySelector('small').textContent"))
        E(f"()=>{U}.querySelector('#detect').click()");import time;t0=time.time();l=''
        while time.time()-t0<240:
            q=E(f"()=>{U}.querySelector('small').textContent")
            if q!=l and int(time.time()-t0)%3==0:print('   ..',int(time.time()-t0),q[:110])
            l=q
            if not re.search('%$|%\\.|Checking|Drag a|read the mov|Ready|Set In',q):break
            pg.wait_for_timeout(500)
        t=E(f"()=>{U}.querySelector('small').textContent");print(n+':',t);bad+='Followed' not in t
        E(f"()=>{U}.querySelector('#apply').click()");pg.wait_for_timeout(300);print('  ',E(f"()=>{U}.querySelector('small').textContent"),'| length',E("()=>document.querySelector('#axLen').value"))
        S=[]
        for i in range(8):
            u=(i+.5)/8;E(f"u=>{{const s={U}.querySelector('#seek');s.value=u*s.max;s.oninput();const t=document.querySelector('#axTime');t.value=u;t.oninput()}}",u);pg.wait_for_timeout(350);S.append(shot(pg))
        sheet(S,4,f'{out}/video_{n}.png',2)
    print('errors',er[:3]);b.close()
sys.exit(bool(bad or er))
