"""The plates: words over a fight, doors, and nothing left behind. python3 tests/plates.py [folder]"""
import sys,os
D=sys.argv[1] if len(sys.argv)>1 else '';sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.argv=['x','/tmp/x.png','x']
from film import *
import film;from cbase import start as st0
film.start=lambda p,W,H:st0(p,1280,720);no=[]
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,str(x)[:300]);v or no.append(n)
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate
    E("()=>{window.SAW=[];new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)SAW.push(n.tagName==='CANVAS'?'BREAK':n.className+':'+n.textContent)}).observe(vqFx,{childList:true,subtree:true})}")
    for m in('brawl','classic'):
        E("m=>{SAW.length=0;FT(m,20,41)}",m);pg.wait_for_timeout(6500);E("m=>{if(m==='brawl'){callOut(0,'COUNTER!','#fff04a')}else callOut(1,'BLOCK','#fff')}",m);pg.wait_for_timeout(350);m=='brawl' and E("()=>{BW.combo[0]=5}");pg.wait_for_timeout(120);D and pg.screenshot(path=f'{D}/tag_{m}.png')
        if m=='brawl':E("()=>{B.b.a(1).c.hp=0}")
        else:E("()=>{B.b.a(1).c.hp=1;const k=document.querySelector('#acts .mv');k&&k.click()}")
        if m=='classic':
            for i in range(60):
                pg.keyboard.press('z');pg.wait_for_timeout(180)
                if E("()=>SAW.includes('BREAK')"):D and pg.screenshot(path=f'{D}/ko_classic.png');break
        else:pg.wait_for_timeout(1500)
        pass;s=E("()=>SAW");ok(m+': the call',any('FIGHT' in q for q in s),s[:8]);ok(m+': a tag',any(q.startswith('tag') for q in s));ok(m+': the last one breaks',s.count('BREAK')==1,s.count('BREAK'))
        pg.wait_for_timeout(2500);E("()=>{for(let i=0;i<4;i++)$('talk').hidden||$('talk').click()}");pg.wait_for_timeout(3500);E("()=>{if(B)try{OFF()}catch(e){}}");pg.wait_for_timeout(900);ok(m+': nothing left on the screen',E("()=>vqFx.querySelectorAll('.big,.call,.tag,.hits,canvas').length")==0)
    E("()=>{mode='world';$('hud').hidden=false;for(let i=0;i<8;i++){bagPanel();closePanel();teamPanel();closePanel()}}");pg.wait_for_timeout(1200)
    ok('open and shut quickly',E("()=>[document.querySelectorAll('.vq-bit,.vq-flash,.vq-bg').length,$('sheet').hidden]")==[0,True],E("()=>[document.querySelectorAll('.vq-bit,.vq-flash,.vq-bg').length,$('sheet').hidden]"))
    x=E("()=>new Promise(r=>{let h=0;const t=performance.now();wipe(()=>{h=performance.now()-t});setTimeout(()=>r([Math.round(h),mode]),900)})");ok('a door still opens on time',150<x[0]<700 and x[1]=='world',x)
    ok('no errors',not bad,bad[:3]);b.close()
print('ALL GOOD' if not no else no);sys.exit(bool(no))
