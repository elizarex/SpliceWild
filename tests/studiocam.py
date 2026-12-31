"""The camera of the animation studio: mouse, keys, buttons and a pretend controller. python3 tests/studiocam.py [folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
D=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,str(x)[:200]);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;W=lambda n:pg.wait_for_timeout(n if n<150 else n*1.2)
    E("()=>{S.party=[spawn(SP[20],20,makeRng('st'))];settingsPanel()}");pg.click('#axLaunch');W(1500);C=lambda:E("()=>({...document.querySelector('#axStudio').axV.cam})");R=lambda:(pg.keyboard.press('0'),W(900));T=E("()=>{const r=document.querySelector('#axWorld').getBoundingClientRect();return[r.left+r.width/2,r.top+90]}")
    D and pg.screenshot(path=D+'/cam0.png')
    pg.mouse.move(*T);pg.mouse.down();pg.mouse.move(T[0]+60,T[1]);pg.mouse.move(T[0]+90,T[1])
    a=E("()=>{const v=document.querySelector('#axStudio').axV,o=document.querySelectorAll('#axWorld canvas')[1],r=o.getBoundingClientRect();let x=r.left+r.width/2+90,t=performance.now();for(let i=0;i<5;i++)o.onpointermove({pointerId:1,clientX:x+=12,clientY:r.top+90,timeStamp:t+=16});o.onpointerup({pointerId:1,timeStamp:t+5});return v.want.turn}");pg.mouse.up();W(900);c=C();ok('a drag turns it, and it runs on a little when let go',a<-.9 and a-1.6<c['turn']<a-.1,[a,c['turn']])
    x=C();W(400);ok('and then it rests',abs(C()['turn']-x['turn'])<.01);R();c=C();ok('0 brings it back',abs(math.remainder(c['turn'],6.28318))<.02 and abs(c['tilt']-.226)<.01 and abs(c['near']-1)<.01,c) if (math:=__import__('math')) else 0
    pg.mouse.move(*T);pg.mouse.down(button='right');pg.mouse.move(T[0]+120,T[1]+60,steps=5);pg.mouse.up(button='right');W(600);c=C();ok('the right button slides it',c['px']<-.3 and c['py']>.1 and abs(c['turn'])<.05,[c['px'],c['py']])
    pg.mouse.wheel(0,-300);W(600);n=C()['near'];ok('the wheel comes closer',n<.8,n);R()
    pg.keyboard.down('d');W(500);pg.keyboard.up('d');W(300);c=C();ok('held keys turn it',c['turn']>.4,c['turn']);W(300);ok('and stop with the key',abs(C()['turn']-c['turn'])<.05)
    pg.click('[data-cam=back]');W(1000);ok('the Back button',abs(abs(math.remainder(C()['turn'],6.28318))-3.1416)<.03);D and pg.screenshot(path=D+'/cam1.png');pg.keyboard.press('5');W(1000);ok('5 looks down from above',C()['tilt']>1.45);R()
    pg.click('[data-cam=close]');W(1000);c=C();ok('close-up goes to the one you pose',c['g']>.99 and c['bx']<-1,c['bx']);D and pg.screenshot(path=D+'/cam2.png');pg.keyboard.press('c');W(900);ok('and back',C()['g']<.01)
    E("()=>{window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP]}");W(400)
    def btn(i,v):E("([i,v])=>{FP.buttons[i]={pressed:v>.4,value:v}}",[i,v])
    R();E("()=>{FP.axes=[0,0,.9,-.5]}");W(500);D and pg.screenshot(path=D+'/cam3.png');E("()=>{FP.axes=[0,0,0,0]}");W(400);c=C();ok('the right stick looks round',c['turn']>.4 and c['tilt']<.15,[c['turn'],c['tilt']])
    E("()=>{FP.axes=[.9,0,0,0]}");W(400);E("()=>{FP.axes=[0,0,0,0]}");btn(7,1);W(400);btn(7,0);W(400);c=C();ok('the left stick slides, the trigger zooms',c['px']>.2 and c['near']<.85,[c['px'],c['near']])
    btn(11,1);W(120);btn(11,0);W(900);c=C();btn(5,1);W(120);btn(5,0);W(900);d=C();ok('pressing the stick resets, the shoulder goes to the next view',abs(c['near']-1)<.02 and abs(d['turn']-c['turn']-1.571)<.05,[c['near'],d['turn']-c['turn']])
    r=E("()=>document.querySelector('#axRole').value");btn(13,1);W(120);btn(13,0);W(200);ok('the cross changes who you pose',E("()=>document.querySelector('#axRole').value")!=r)
    E("()=>{FP.axes=[0,0,.9,0]}");W(200);E("()=>{navigator.getGamepads=()=>[]}");W(500);x=C();W(500);ok('a controller that drops out does not leave it spinning',abs(C()['turn']-x['turn'])<.03)
    pg.click('#axClose');W(200);ok('it closes, no errors',pg.locator('#axStudio').count()==0 and not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
