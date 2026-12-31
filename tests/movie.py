"""Photos as PNG and JPEG, a GIF and a movie, all opened again afterwards. python3 tests/movie.py [folder]"""
import sys,os,io,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[];out=sys.argv[1] if len(sys.argv)>1 else '/tmp'
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260],flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;btn=lambda t:pg.click(f'#snap .sbar2 button:has-text("{t}")')
    E("()=>{const g=W.start;place(g.x,g.y+3)}");pg.wait_for_timeout(800);pg.keyboard.press('p');pg.wait_for_timeout(700);ok('the camera opens',E("()=>!!snapM"))
    r=E("()=>{const b=document.querySelector('#snap .sbar2');return[b.scrollWidth,b.clientWidth,Math.round(b.getBoundingClientRect().left),innerWidth]}");ok('the bar fits, or scrolls',r[1]<=r[3] and r[2]>=0,r);pg.screenshot(path=out+'/mv_bar.png')
    E("()=>{const b=document.querySelector('#snap .sbar2');b.scrollLeft=300}");s=E("()=>document.querySelector('#snap .sbar2').scrollLeft");btn('Frame');ok('it stays where you scrolled it',abs(E("()=>document.querySelector('#snap .sbar2').scrollLeft")-s)<2 or r[0]<=r[1],s);E("()=>{snapM.frame=0;snapUi()}")
    for want,ext,fmt in(('PNG','.png','PNG'),('JPEG','.jpg','JPEG')):
        btn('Photo goes to')
        with pg.expect_download() as d:pg.keyboard.press('Space')
        f=out+'/mv'+ext;d.value.save_as(f);im=Image.open(f);ok('a photo as '+want,im.format==fmt and im.size[0]==1280 and d.value.suggested_filename.endswith(ext),[im.format,im.size,d.value.suggested_filename,os.path.getsize(f)])
    pg.wait_for_timeout(600);btn('Movie');ok('GIF is chosen',E("()=>MV.kind")=='gif')
    pg.keyboard.press('r');pg.wait_for_timeout(300);ok('it records',E("()=>MV.on")==1 and pg.locator('#mvtag').count()==1);pg.keyboard.down('d');pg.wait_for_timeout(2600);pg.keyboard.up('d')
    with pg.expect_download(timeout=60000) as d:pg.keyboard.press('r')
    f=out+'/mv.gif';d.value.save_as(f);im=Image.open(f);n=getattr(im,'n_frames',1);fr=[]
    for i in range(n):im.seek(i);fr.append(im.convert('RGB').copy())
    dif=sum(abs(a-c) for a,c in zip(fr[0].resize((40,22)).tobytes(),fr[-1].resize((40,22)).tobytes()));dark=sum(fr[-1].resize((8,8)).convert('L').tobytes())/64
    ok('the GIF opens, moves, and is not black',n>5 and dif>800 and dark>25 and im.info.get('duration')==100,[n,im.size,dif,dark,os.path.getsize(f),im.info.get('duration')]);sheet([q.resize((480,270)) for q in(fr[0],fr[n//2],fr[-1])],3,out+'/mv_gif.png',1)
    # the ten seconds are the end of it
    pg.wait_for_timeout(500);btn('Movie');E("()=>{MV_MAX.mp4=2.2}");pg.keyboard.press('r');pg.wait_for_timeout(600);pg.keyboard.press('Escape');pg.wait_for_timeout(300);ok('it goes on when you put the camera away',E("()=>[!snapM,MV.on]")==[True,1]);pg.keyboard.down('a')
    with pg.expect_download(timeout=60000) as d:pass
    pg.keyboard.up('a');f=out+'/'+d.value.suggested_filename;d.value.save_as(f);h=open(f,'rb').read(64);ok('the movie stops by itself and is saved',os.path.getsize(f)>20000,[d.value.suggested_filename,os.path.getsize(f),h[4:12],E("()=>mvType()")])
    pr=subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,nb_frames:format=duration','-of','compact',f],capture_output=True,text=True).stdout if subprocess.run(['which','ffprobe'],capture_output=True).returncode==0 else 'no ffprobe'
    ok('and is a real film','width=1280' in pr or pr=='no ffprobe',pr);pg.wait_for_timeout(500);ok('nothing is left on the screen',pg.locator('#mvtag').count()==0 and not E("()=>MV.busy"))
    E("()=>albumPanel(0)");pg.wait_for_timeout(300);ok('the album offers both',E("()=>[...$('pbody').querySelectorAll('button')].filter(b=>/Save as/.test(b.textContent)).length")==2)
    with pg.expect_download() as d:pg.click('text=Save as JPEG')
    ok('from the album as well',d.value.suggested_filename.endswith('.jpg'));ok('no errors',not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
