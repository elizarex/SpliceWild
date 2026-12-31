import sys;sys.path.insert(0,'tests')
from cbase import *
with sync_playwright() as p:
    b,pg=start(p,960,540);er=set();pg.on('pageerror',lambda e:er.add((e.stack or str(e))[:300]));E=pg.evaluate;W=pg.wait_for_timeout
    st=lambda:E("()=>[mode,!!room,'sheet',!$('sheet').hidden,'fit',!!document.querySelector('#wr-room'),wrFit().o&&wrFit().o.n,(document.activeElement.className||document.activeElement.id||'').slice(0,20)]")
    E("()=>{window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP]}")
    def b_(i,n=1):
        for _ in range(n):
            E("i=>{FP.timestamp++;FP.buttons[i]={pressed:true,value:1}}",i);W(140);E("i=>{FP.timestamp++;FP.buttons[i]={pressed:false,value:0}}",i);W(200)
    E("()=>{S.coins=99000;enterRoom({id:'lt9',k:'hl_tailor',town:'c',dx:S.x,dy:S.y-1})}");pg.wait_for_function("()=>room&&mode==='world'",timeout=20000);W(600)
    E("()=>{const re=()=>HL_SH.tailor.open(re);re()}");W(700);print('counter',st());pg.click('.wr-door');W(900);print('fit',st())
    for n,i in(('right',15),('A',0),('A',0),('B',1),('B',1)):b_(i);print(n,st())
    print(er);b.close()
