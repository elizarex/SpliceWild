"""Every kind of film and picture that the studio promises: made here with ffmpeg, opened in the studio, read, and put on a monster.
python3 tests/studioformats.py [folder]     needs ffmpeg"""
import sys,os,math,subprocess,http.server,threading,functools,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):0
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(H)));threading.Thread(target=srv.serve_forever,daemon=True).start();os.environ['BASE']=f'http://127.0.0.1:{srv.server_port}'
from cbase import *
from PIL import ImageDraw
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/fmt';os.makedirs(D,exist_ok=True);bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260] if x!='' else '',flush=True);v or bad.append(n)
# a stick fighter: guard, a punch at 1.0 s, a kick at 2.4 s, rest. Forward is to the right
def pose(t):
    b=lambda c,w:max(0,1-abs(t-c)/w)**.7
    p,k=b(1.0,.22),b(2.4,.3);return dict(rx=.1+.25*p-.4*k,aR=.7+.95*p-.5*k,eR=1.9*(1-p)+.05,aL=.8,eL=1.7,lA=.3+1.2*k,kA=.5*(1-k)+.05,lB=-.3,kB=.25)
def draw(t,W=320,HH=240,a=0):
    im=Image.new('RGBA',(W,HH),(0,0,0,0) if a else (236,232,220,255));d=ImageDraw.Draw(im);o=pose(t)
    def man(x,f,o,c):
        L=lambda p,a,l:(p[0]+math.sin(a)*l*f,p[1]+math.cos(a)*l)
        hip=(x,HH*.6);ch=(hip[0]+math.sin(o['rx'])*52*f,hip[1]-math.cos(o['rx'])*52);hd=(ch[0]+math.sin(o['rx'])*22*f,ch[1]-22)
        for s,A,E in((ch,o['aL'],o['eL']),(ch,o['aR'],o['eR'])):e=L(s,A,30);h=L(e,A+E,28);d.line([s,e,h],fill=c,width=8,joint='curve');d.ellipse([h[0]-6,h[1]-6,h[0]+6,h[1]+6],fill=c)
        for s,A,E in((hip,o['lB'],o['kB']),(hip,o['lA'],o['kA'])):e=L(s,A,40);h=L(e,A-E,40);d.line([s,e,h],fill=c,width=9,joint='curve')
        d.line([hip,ch],fill=c,width=14);d.ellipse([hd[0]-13,hd[1]-13,hd[0]+13,hd[1]+13],fill=c)
    man(W*.36,1,o,(190,40,40,255))
    if not a:man(W*.78,-1,dict(rx=.05,aL=.6,eL=1.6,aR=.7,eR=1.7,lA=.25,kA=.3,lB=-.25,kB=.2),(40,60,170,255))
    return im
F=30;N=int(3.4*F);S=D+'/src';os.makedirs(S,exist_ok=True)
for i in range(N):draw(i/F).convert('RGB').save(f'{S}/f_{i+1}.png');draw(i/F,a=1).save(f'{S}/a_{i+1}.png')
ff=lambda *a:subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True);src=['-framerate',str(F),'-i',f'{S}/f_%d.png'];al=['-framerate',str(F),'-i',f'{S}/a_%d.png']
ff(*src,'-c:v','libx264','-pix_fmt','yuv420p',f'{D}/film.mp4');ff(*src,'-c:v','libvpx-vp9','-b:v','1M',f'{D}/film.webm');ff(*src,'-c:v','libx264','-pix_fmt','yuv420p',f'{D}/film.mov');ff(*src,'-c:v','libx264','-pix_fmt','yuv420p',f'{D}/film.mkv');ff(*src,'-c:v','mjpeg','-q:v','3',f'{D}/film.avi');ff(*src,'-c:v','libx264','-pix_fmt','yuv420p','-bf','0',f'{D}/film_h264.avi');ff(*src,'-c:v','mpeg4',f'{D}/film_old.avi')
ff(*src,'-filter_complex','fps=25,split[a][b];[a]palettegen[p];[b][p]paletteuse',f'{D}/film.gif');A=[Image.open(f'{S}/a_{i+1}.png') for i in range(0,N,2)];A[0].save(f'{D}/clear.gif',save_all=True,append_images=A[1:],duration=66,loop=0,disposal=2);ff(*al,'-c:v','libwebp_anim','-lossless','1','-loop','0',f'{D}/film.webp');ff(*al,'-c:v','apng','-plays','0','-f','apng',f'{D}/film.png')
try:ff(*src,'-c:v','libaom-av1','-cpu-used','8','-crf','30','-f','avif',f'{D}/film.avif');avif=1
except Exception:avif=0
sh=Image.new('RGBA',(8*160,4*120),(0,0,0,0))
for i in range(29):sh.paste(draw(.7+i/29*.7,a=1).resize((160,120)),(i%8*160,i//8*120))
sh.save(f'{D}/sheet.png')
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;U="document.querySelector('.axVideo').shadowRoot"
    E("()=>{S.party=[spawn(SP[20],20,makeRng('st'))];settingsPanel()}");pg.click('#axLaunch');pg.wait_for_timeout(1200);say=lambda:E(f"()=>{U}.querySelector('small').textContent")
    def load(f):
        pg.locator('.axVideo input[type=file]').set_input_files(f);t=0
        while t<600:
            q=say();r=E(f"()=>{{const v={U}.querySelector('video');return[v.readyState,v.duration||0,v.videoWidth,v.videoHeight,+{U}.querySelector('#fps').value,{U}.querySelector('#moves').children.length,{U}.querySelector('#find').disabled,{U}.querySelector('#ask').hidden,!!v.src&&{U}.querySelector('#moves').dataset.done===v.src]}}")
            if not r[7] or r[8] or t>5 and not r[0] and not q.startswith(('Opening','Taking')):return r,q
            pg.wait_for_timeout(100);t+=1
        return r,q
    for f,fps in(('film.mp4',30),('film.webm',30),('film.mov',30),('film.mkv',30),('film.avi',30),('film_h264.avi',30),('film.gif',25),('clear.gif',15),('film.webp',30),('film.png',30))+((('film.avif',30),) if avif else ()):
        r,q=load(f'{D}/{f}');ok(f'{f}: it opens, at its own length, with its moves',r[0]>=1 and abs(r[1]-3.4)<.2 and r[5]==2 and abs(r[4]-fps)<=2,[r[:6],E(f"()=>[...{U}.querySelectorAll('#moves button')].map(b=>b.title.split(',')[0])")])
    r,q=load(f'{D}/film_old.avi');ok('an AVI that nobody can read says so',not r[0] and 'MP4' in q,q)
    pg.locator('.axVideo input[type=file]').set_input_files(f'{D}/sheet.png');pg.wait_for_function(f"()=>!{U}.querySelector('#ask').hidden",timeout=9000);g=E(f"()=>[...{U}.querySelectorAll('#ask input')].map(i=>+i.value)");ok('a sprite sheet is cut where it should be',g[:3]==[8,4,29],g);pg.screenshot(path=D+'/sheet_ask.png')
    E(f"()=>[...{U}.querySelectorAll('#ask button')][0].click()");pg.wait_for_function(f"()=>{U}.querySelector('video').readyState>=2",timeout=20000);ok('and becomes a film',abs(E(f"()=>{U}.querySelector('video').duration")-29/12)<.1);pg.wait_for_timeout(1500)
    pg.locator('.axVideo input[type=file]').set_input_files([f'{S}/f_{i}.png' for i in range(1,41)]);pg.wait_for_function(f"()=>!{U}.querySelector('#ask').hidden",timeout=9000);E(f"()=>[...{U}.querySelectorAll('#ask button')][0].click()");pg.wait_for_function(f"()=>{U}.querySelector('video').readyState>=2",timeout=20000);ok('forty pictures become a film',abs(E(f"()=>{U}.querySelector('video').duration")-40/24)<.1);pg.wait_for_timeout(1500)
    # one move out of a long clip, read, and compared with the truth
    for f in('film.mp4','clear.gif'):
        load(f'{D}/{f}');E(f"()=>{U}.querySelector('#moves').children[0].click()");pg.wait_for_timeout(400);a,z=E(f"()=>['start','end'].map(k=>parseFloat({U}.querySelector('#'+k).textContent.replace(/[^0-9.]/g,'')))");ok(f'{f}: the first move is the punch',a<.85 and 1.1<z<1.9,[a,z]);E(f"()=>{U}.querySelector('#detect').click()")
        for i in range(500):
            q=say()
            if 'Followed' in q or 'Nobody' in q:break
            pg.wait_for_timeout(100)
        ok(f'{f}: it is followed',int(q.split('%')[0].split()[-1])>85 if 'Followed' in q else False,q);E(f"()=>{U}.querySelector('#apply').click()");pg.wait_for_timeout(300)
        n=int(q.split(' frames')[0].split()[-1]) if 'frames' in q else 0;ok(f'{f}: every frame of it was read',n>=(z-a)*(28 if 'mp4' in f else 13),n)
        # the truth: at the punch the arm is straight, before it the elbow is bent
        r=E("()=>{const d=JSON.parse(localStorage.getItem('splicewild.studio.draft')||'null');return axVideo.last||null}");c=[]
        if r:
            f1=lambda ch,t:(lambda L:next((L[i][1]+(L[i+1][1]-L[i][1])*(t-L[i][0])/max(1e-6,L[i+1][0]-L[i][0]) for i in range(len(L)-1) if L[i][0]<=t<=L[i+1][0]),L[-1][1]))(sorted([k[0],k[2]] for k in r if k[1]==ch))
            chans={k[1] for k in r};arm=max((x for x in('L','R') if 'e'+x in chans),key=lambda x:f1('e'+x,.02)-min(k[2] for k in r if k[1]=='e'+x),default=None);lo=min((k for k in r if k[1]=='e'+arm),key=lambda k:k[2]);c=[arm,'elbow',round(f1('e'+arm,.02),2),'to',lo[2],'at',round(a+lo[0]*(z-a),2)]
            ok(f'{f}: the elbow opens at the punch, and at the right moment',lo[2]<.75 and f1('e'+arm,.02)>1 and abs(a+lo[0]*(z-a)-1.0)<.12,c)
        pg.screenshot(path=f'{D}/{f}.shot.png')
    ok('no errors',not er,er[:4]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
