"""A controller always shows where it is: every window, even while the page does not have the focus. python3 tests/padcursor.py [folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:160]);v or bad.append(n)
FAKE="""()=>{window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP,null,null,null]}"""
SEE="""()=>{const c=document.getElementById('pzcur');if(!c||c.hidden)return null;const r=c.getBoundingClientRect();const a=document.activeElement,q=(document.querySelector('#acts .cur')&&mode==='battle'?document.querySelector('#acts .cur'):a).getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),a.textContent.trim().slice(0,18),c.matches(':popover-open')]}"""
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;E(FAKE);pg.wait_for_timeout(300)
    def tap(i,after=450):
        E("i=>{FP.buttons[i]={pressed:true,value:1}}",i);pg.wait_for_timeout(140);E("i=>{FP.buttons[i]={pressed:false,value:0}}",i);pg.wait_for_timeout(after)
    ok('none while walking',E(SEE) is None)
    for i,n in((12,'team'),(14,'bag'),(15,'guide'),(8,'map')):
        tap(i,700);s=E(SEE);ok(n+' opens with a cursor',s and s[2]>10 and s[5],s);OUT and pg.screenshot(path=f'{OUT}/cur_{n}.png');tap(13);t=E(SEE)
        if t and t[:2]==s[:2]:tap(12);t=E(SEE)
        ok('  it moves',t and t[:2]!=s[:2],t) if n!='map' else 0
        tap(1);ok('  gone when closed',E(SEE) is None,E(SEE))
    tap(9,800);s=E(SEE);ok('pause has a cursor',bool(s),s);OUT and pg.screenshot(path=OUT+'/cur_pause.png');tap(1,600)
    E("()=>settingsPanel()");pg.wait_for_timeout(600);tap(13);s=E(SEE);ok('options too',bool(s),s);E("()=>teamSetup?.()") if False else None
    tap(0,700);print('  A on',s and s[4],E("()=>document.querySelector('#ptitle')?.textContent"));E("()=>closePanel()")
    E("()=>{const q=()=>0;S.bmode='classic';S.party=[spawn(SP[20],30),spawn(SP[60],30)];mode='talk';startBattle(S.party,[spawn(SP[30],12)],{biome:'meadow'});0}");pg.wait_for_function("()=>B&&B.wait&&document.querySelector('#acts .mv')",timeout=120000);tap(13)
    ok('the fight keeps its one arrow',E("()=>!!document.querySelector('#acts .cur .hkpt')")and E(SEE) is None)
    pg.mouse.move(300,300);pg.keyboard.press('ArrowDown');pg.wait_for_timeout(300);ok('the keyboard puts it away',E(SEE) is None);ok('no errors',not er,er[:2]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
