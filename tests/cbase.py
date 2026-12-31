import os
from playwright.sync_api import sync_playwright
from PIL import Image
import io
R=lambda r:r.fulfill(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'node_modules/three/build/three.min.js'),content_type='text/javascript')
import os
ROOT=os.environ.get('ROOT',os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def start(p,W=900,H=640,**k):
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);cx=b.new_context(viewport={'width':W,'height':H},**k);cx.set_default_navigation_timeout(150000);pg=cx.new_page();(pg.route('**/three.min.js',R),pg.route('**fonts.g*/**',lambda r:r.abort()),pg.add_init_script('window.GFX_LOW=1'))
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300],(e.stack or '')[:500]));pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
    pg.goto(os.environ.get('BASE','file://'+ROOT)+'/index.html');pg.wait_for_timeout(600);pg.fill('#seed','demo');(pg.evaluate('()=>{window.SKIP_INTRO=1}'),pg.click('#btnNew'))
    for i in range(30):
        pg.wait_for_timeout(100)
        if pg.is_visible('.pick'):break
        if pg.is_visible('#talk'):pg.click('#talk')
    pg.click('.pick >> nth=1')
    for i in range(30):
        pg.wait_for_timeout(100)
        if not pg.is_visible('#talk'):break
        pg.click('#talk')
    return b,pg
# a wide patch of tall grass of an ordinary biome
MEADOW="""()=>{const w=W.I(0,1),n=W.tall.length;let best=null,bc=0;for(let i=w*8;i<n-w*8;i++){const x=i%w,y=Math.floor(i/w);if(x<9||x>w-9||solidAt(x,y)||W.biome(x,y)!=='meadow'||W.lvAt(x,y)>8)continue;let c=0;for(let j=-6;j<7;j++)for(let k=-6;k<7;k++)c+=W.tall[i+j*w+k]&&!solidAt(x+k,y+j)?1:0;if(c>bc){bc=c;best=[x,y]}}place(best[0],best[1]);return [best,bc]}"""
def shot(pg):return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).convert('RGB')
def sheet(fr,n,out,s=2):
    w,h=fr[0].size;w//=s;h//=s;c=Image.new('RGB',(w*n,h*((len(fr)+n-1)//n)))
    for i,f in enumerate(fr):c.paste(f.resize((w,h)),(i%n*w,i//n*h))
    c.save(out)
