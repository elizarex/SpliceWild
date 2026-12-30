"""The pause menu while walking: keys, every button, four window sizes, one to four monsters, indoors.  python3 tests/walkpause.py [folder for pictures]"""
import sys
from story_h import *
OUT=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    b,pg=boot(p,1920,1080);E=pg.evaluate;K=pg.keyboard.press;bad=[]
    def ok(n,v):
        print('PASS' if v else 'FAIL',n);v or bad.append(n)
    W=pg.wait_for_timeout;snap=lambda n:OUT and pg.screenshot(path=f'{OUT}/walkpause_{n}.png');at=lambda:E("()=>[(document.activeElement.textContent||'').slice(0,8),document.querySelectorAll('#wpause .chosen').length,mode]")
    E("()=>{window.GFX_LOCK=1;setGfx({lines:240});RIB(2);S.party[1].hp=Math.floor(maxHp(S.party[1])*.45);S.t=Date.now()-245000;hud()}");W(800)
    K('Escape');W(300);snap('town');ok('opens on Carry on',at()==['Carry on',1,'pause']);ok('says when it saved','4 minutes ago' in E("()=>$('wpause').textContent"))
    K('s');K('ArrowDown');ok('two down is Options',at()[0]=='Options');K('w');K('w');K('ArrowUp');ok('it goes round',at()[0].startswith('Title'))
    q=E("()=>[S.x,S.y]");K('d');W(400);ok('nobody walks',q==E("()=>[S.x,S.y]"));K('Escape');W(150);ok('Escape goes back',E("()=>!$('wpause')&&mode==='world'"))
    pg.mouse.move(5,5);K('Escape');W(150);pg.hover("#wpause button:has-text('Save')");ok('the mouse chooses',at()[0].startswith('Save') and at()[1]==1);ok('and the words stay readable',E("()=>{const c=getComputedStyle(document.querySelector('#wpause button.chosen'));return !/255, 2[0-9][0-9]/.test(c.backgroundImage.slice(0,60))&&c.color==='rgb(241, 240, 234)'}"));snap('hover');t=E("()=>S.t");pg.click("#wpause button:has-text('Save')");W(200);ok('Save saves',E("()=>S.t")>t and E("()=>mode==='world'&&!$('wpause')"))
    K('Escape');W(150);K('s');K('s');K('Enter');W(300);ok('Options opens',E("()=>!$('wpause')&&/Options/.test($('panel').textContent)"));K('Escape');W(300)
    K('Escape');W(150);K('s');K('Enter');W(500);ok('the camp button does something and lets go',E("()=>!$('wpause')&&mode!=='pause'"));E("()=>{$('toasts').replaceChildren()}");K('Escape');W(300);E("()=>{if($('wpause'))document.querySelector('#wpause button').click()}")
    K('Escape');W(200);c=E("()=>S.clock");W(1500);ok('the clock stands still',E("()=>S.clock")==c)
    K('Shift+Tab');ok('Shift and Tab stay inside',at()[0].startswith('Title'));K('Tab');ok('and Tab comes back',at()[0]=='Carry on')
    E("()=>{window.K1=0;const b=[...document.querySelectorAll('#wpause button')].find(b=>/^K$/.test((b.querySelector('kbd')||{}).textContent));b.addEventListener('click',()=>K1++)}");K('x');ok('other letters do nothing',E("()=>!!$('wpause')&&!K1"));K('k');W(400);ok('K presses the camp button',E("()=>K1===1&&!$('wpause')&&mode!=='pause'"));E("()=>$('toasts').replaceChildren()")
    c=E("()=>S.clock");W(600);ok('and then it goes on',E("()=>S.clock")>c)
    for n in(1,2,3,4):
        E("n=>{window.P0=window.P0||S.party.slice();S.party.splice(0,9,...Array.from({length:n},(_,i)=>({...P0[i%P0.length],hp:i===3?0:P0[i%P0.length].hp})))}",n);E("()=>skPause()");W(200);ok(f'{n} in the team',E("()=>document.querySelectorAll('#wpause .bp-card').length")==n);n in(1,4) and snap(f'team{n}');K('Escape');W(100)
    E("()=>{S.party.splice(0,9,...P0)}")
    for w,h in((1280,720),(1366,650),(960,600),(2560,1080)):
        pg.set_viewport_size({'width':w,'height':h});W(200);E("()=>skPause()");W(200)
        o=E("()=>[...document.querySelectorAll('#wpause *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1}).map(e=>e.className||e.tagName)");ok(f'{w} x {h} fits',not o);K('Escape');W(100)
    pg.set_viewport_size({'width':1280,'height':720});E("()=>skPause()");W(150);pg.click("#wpause button:has-text('Title')");W(700);ok('Title screen',E("()=>mode==='title'&&!$('wpause')"))
    ok('no page errors '+str(pg.bad[:3]),not pg.bad);b.close();print(len(bad),'failed');sys.exit(bool(bad))
