"""Pictures of every main screen. python3 tests/uilook.py <folder> [names,...]"""
import sys,os;sys.argv=[sys.argv[0]]+sys.argv[1:];D=sys.argv[1];ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.argv=['x','/tmp/x.png','x']
from film import *
from cbase import start as st0
import film;film.start=lambda p,W,H:st0(p,1280,720)
want=lambda n:not ONLY or n in ONLY;er=[]
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;shot=lambda n:pg.screenshot(path=f'{D}/{n}.png')
    def do(n,js,wait=1300,after="()=>{$('sheet').hidden||$('pclose').click()}"):
        if not want(n):return
        try:E(js);pg.wait_for_timeout(wait);shot(n);after and E(after);pg.wait_for_timeout(350)
        except Exception as e:print(n,str(e)[:220])
    do('hud',"()=>{toast('Saved. The island remembers.')}",700,None)
    do('talk',"()=>{mode='talk';say('Constable Pellow',['Evening. Mind the fountain, it has opinions.'])}",1500,"()=>{for(let i=0;i<4;i++)$('talk').hidden||$('talk').click()}")
    for n,i in(('team',0),('guide',2),('ribbons',5)):do(n,"()=>{mode='world';document.querySelectorAll('#menu button')[%d].click()}"%i)
    do('bag',"()=>bagPanel()");do('map',"()=>mapPanel()");do('shop',"()=>shopPanel(W.buildings.find(b=>b.k==='shop'))");do('opts',"()=>{mode='world';[...document.querySelectorAll('#menu button')].at(-1).click()}",1300,None)
    if want('opts'):pg.keyboard.press('Escape');pg.wait_for_timeout(700)
    if want('pause'):E("()=>{mode='world'}");pg.keyboard.press('Escape');pg.wait_for_timeout(1300);shot('pause');pg.keyboard.press('Escape');pg.wait_for_timeout(600)
    for m in('classic','death','brawl'):
        if want(m):E("m=>FT(m,20,41)",m);pg.wait_for_timeout(5500);shot(m);E("()=>{window.OFF()}");pg.wait_for_timeout(500)
    def key(n,k,w=1500):
        if not want(n):return
        E("()=>{mode='world';$('hud').hidden=false}");pg.keyboard.press(k);pg.wait_for_timeout(w);shot(n);pg.keyboard.press('Escape');pg.wait_for_timeout(700)
    do('clothes',"()=>{mode='world';wrRoom(null,()=>{})}",2500,None)
    if want('clothes'):pg.keyboard.press('Escape');pg.wait_for_timeout(800)
    do('setup',"()=>{mode='world';const r=makeRng('x'),t=[20,60,90].map(i=>spawn(SP[i],30,r)),f=[41,70].map(i=>spawn(SP[i],30,r));tfSetup(t,{ixPair:1,trainer:1,foeName:'Pellow'},f)}",2200,"()=>{const d=document.querySelector('dialog.tf-setup');d&&d.remove()}")
    do('team3',"()=>{mode='world';const r=makeRng('x');while(S.party.length<4)S.party.push(spawn(SP[30+S.party.length*20],20,r));teamPanel()}",1700)
    do('modes',"()=>{mode='world';cbModes()}",1300,None)
    if want('modes'):pg.keyboard.press('Escape');pg.wait_for_timeout(700)
    do('snap',"()=>{mode='world';document.querySelectorAll('#menu button')[4].click()}",1300,None)
    if want('snap'):pg.keyboard.press('Escape');pg.wait_for_timeout(900)
    if want('bpause'):E("m=>FT(m,20,41)",'classic');pg.wait_for_timeout(5500);pg.keyboard.press('Escape');pg.wait_for_timeout(2600);shot('bpause');pg.keyboard.press('Escape');E("()=>{window.OFF()}");pg.wait_for_timeout(500)
    do('creator',"()=>{mode='world';ccOpen()}",2500,None)
    if want('title'):pg.reload();pg.wait_for_timeout(2500);shot('title')
    print('errors',bad[:5]);b.close()
