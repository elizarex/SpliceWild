"""The game as it runs on the page: in a frame, with the typing somewhere else. A controller has to work in every fight.
   python3 tests/padframe.py   (ROOT=another copy to compare)"""
import sys,os,http.server,threading,functools,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);ROOT=os.environ.get('ROOT',os.path.dirname(H))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):0
    def do_GET(s):
        if s.path=='/frame.html':
            s.send_response(200);s.send_header('content-type','text/html');s.end_headers();s.wfile.write(b'<body style="margin:0;background:#222"><input id=chat style="height:30px"><iframe id=g src="/index.html" sandbox="allow-scripts allow-same-origin" allow="gamepad" style="border:0;width:1280px;height:680px;display:block"></iframe>');return
        super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
R=lambda r:r.fulfill(path=H+'/node_modules/three/build/three.min.js',content_type='text/javascript');bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:200]);v or bad.append(n)
FAKE="""()=>{window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP,null,null,null]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1280,'height':720});pg.route('**/three.min.js',R);pg.route('**fonts.g*/**',lambda r:r.abort());er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/frame.html');g=[f for f in pg.frames if f.url.endswith('index.html')][0];g.wait_for_selector('#seed');pg.wait_for_timeout(800);E=g.evaluate
    g.fill('#seed','demo');E("()=>{window.SKIP_INTRO=1}");g.click('#btnNew')
    for i in range(80):
        pg.wait_for_timeout(120)
        if g.is_visible('.pick'):g.click('.pick >> nth=1')
        elif g.is_visible('#talk'):g.click('#talk')
        elif E("()=>mode==='world'"):break
    E(FAKE)
    def set_(i,v):E("([i,v])=>{FP.buttons[i]={pressed:!!v,value:v}}",[i,v])
    def tap(i,after=250):set_(i,1);pg.wait_for_timeout(140);set_(i,0);pg.wait_for_timeout(after)
    def stick(x,y,ms):E("([x,y])=>{FP.axes[0]=x;FP.axes[1]=y}",[x,y]);pg.wait_for_timeout(ms);E("()=>{FP.axes[0]=FP.axes[1]=0}");pg.wait_for_timeout(150)
    for typing in(False,True):
        w='typing in the chat: ' if typing else 'playing: ';E("()=>{S.bmode='brawl';S.party=[spawn(SP[20],40),spawn(SP[60],40)];mode='talk';window.R=0;startBattle(S.party,[spawn(SP[30],40)],{biome:'meadow'}).then(r=>R=r,e=>R='ERR '+e.message);0}")
        g.wait_for_function("()=>BW&&BW.t>0.3",timeout=120000)
        pg.click('#chat') if typing else g.click('#view',position={'x':640,'y':300},force=True);pg.wait_for_timeout(500)
        s=lambda:E("()=>[pzCtx(),!!BW.pause,gpPadOn,document.hasFocus(),+BW.t.toFixed(1),[...BWK.down],Object.keys(PZ.keys)]");tap(0,300);print('  ',s())
        for i in range(3):
            if E("()=>pzCtx()")=='fight':break
            tap(0,700);print('   after A',s())
        ok(w+'in the fight',E("()=>pzCtx()")=='fight',s());a=E("()=>[BW.f[0].x,BW.f[0].z]");stick(0,1,700);stick(1,0,700);c=E("()=>[BW.f[0].x,BW.f[0].z]");ok(w+'the stick moves',a!=c,[a,c])
        # losing the focus in the middle, with the stick held
        E("()=>{FP.axes[0]=-1}");pg.wait_for_timeout(300);pg.click('#chat') if E("()=>document.hasFocus()") else g.evaluate("()=>window.dispatchEvent(new Event('blur'))");pg.wait_for_timeout(300);print('   focus lost',s());x=E("()=>[BW.f[0].x,BW.f[0].z,BW.t]");pg.wait_for_timeout(700);y=E("()=>[BW.f[0].x,BW.f[0].z,BW.t]");E("()=>{FP.axes[0]=0}");ok(w+'goes on when the focus goes',x!=y and E("()=>!BW.pause"),[x,y])
        E("()=>{if(typeof bpHold!=='undefined'&&bpHold)bpResume();BW.pause=0}")
        h=E("()=>BWK.n||0");n0=E("()=>B.b.a(1).c.hp");
        for i in range(10):stick(E("()=>Math.sign(BW.f[1].x-BW.f[0].x)"),0,260);tap(2,60);tap(3,60)
        ok(w+'hits land',E("n=>!BW||B.b.a(1).c.hp<n",n0),[n0,E("()=>B?B.b.a(1).c.hp:0")])
        E("()=>{if(BW){BW.pause=0;B.b.over='run';bwEnd('run')}}")
        for i in range(60):
            pg.wait_for_timeout(200)
            if E("()=>R||!B"):break
        E("()=>{closePanel();for(let i=0;i<8&&!$('talk').hidden&&talkNext;i++)talkNext()}");pg.wait_for_timeout(500)
    ok('no errors',not er,er[:2]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
