"""The book shop: the shelf, every page of every book, buying, reading to the end, and getting out again. python3 tests/library.py [folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:300] if x!='' else '',flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png');T=pg.wait_for_timeout
    r=E("()=>Object.fromEntries(LB_IDS.map(id=>[id,lbPages(id).length]))");ok('fourteen books, all of 20 to 60 pages',len(r)==14 and all(20<=v<=60 for v in r.values()),r)
    r=E("""()=>{const o=[],pr=document.createElement('div');document.body.append(pr);for(const id of LB_IDS)lbPages(id).forEach((q,i)=>{if(!q.h)return;pr.innerHTML=`<div class="lb-page lb-probe ${q.c||''}"><div class="lb-body">${q.h}</div></div>`;const d=pr.querySelector('.lb-body');if(d.scrollHeight>d.clientHeight+3)o.push([id,i,d.scrollHeight,d.clientHeight]);if(q.n&&!d.textContent.trim())o.push([id,i,'empty'])});pr.remove();return o}""");ok('no page runs over, none is empty',not r,r[:6])
    r=E("()=>{const o=[];for(const id of LB_IDS){for(const m of LB_TEXT[id].t.matchAll(/^! (\\w+)/gm))if(!LB_INK[m[1]])o.push(m[1]);if(/[\\u2013\\u2014]/.test(LB_TEXT[id].t))o.push(id)}return o}");ok('every drawing is there, and no long dashes',not r,r)
    E("()=>{S.coins=300;enterRoom({id:'lbt',k:'hl_books',town:'c',dx:S.x,dy:S.y-1})}");pg.wait_for_function("()=>room&&room.lb&&mode==='world'",timeout=20000);T(700)
    E("()=>{const f=room.furn.find(f=>f.k==='lbCase');f.act()}");pg.wait_for_selector('.lb-bar',timeout=30000);T(2200);shot('shelf');ok('you look into the shelf',E("()=>LBR.k>.9&&$('hud').hidden"))
    a=E("()=>LBR.i");pg.keyboard.press('ArrowRight');pg.keyboard.press('ArrowDown');ok('the arrows choose',E("()=>LBR.i")==(a+8)%14);q=E("()=>{const m=room.lb[2],q=project(cam3,m.position.x,m.position.y+.18,m.position.z),r=GLC.getBoundingClientRect();return[q.x+r.left,q.y+r.top]}");pg.mouse.move(*q);T(200);ok('so does the mouse',E("()=>LBR.i")==2,[q,E("()=>LBR.i")])
    E("()=>{for(;LBR.i!==LB_IDS.indexOf('nap');)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))}");pg.click('.lb-bar button:has-text("Buy it")');ok('you can buy one',E("()=>[S.coins,hlS().books.nap]")==[292,0])
    pg.keyboard.press('Enter');seen=set()
    for i in range(600):
        s=E("()=>LBR?LBR.st:''");
        if s not in seen:seen.add(s);T(300);shot('go_'+s)
        if E("()=>!!document.querySelector('.lb-read')"):break
        T(40)
    ok('it comes off the shelf, over to the table, and open',{'reach','take','carry','down','open'}<=seen,seen);T(800);ok('you sit',E("()=>LBR.sit")==1);shot('read')
    n=E("()=>lbPages('nap').length")
    for i in range(n//2+1):pg.keyboard.press('ArrowRight');T(120);pg.wait_for_function("()=>!document.querySelector('.lb-leaf')",timeout=5000)
    ok('read to the end, and what was inside is yours',E("()=>[lbS().fin.nap,S.got.hlbnap,hlS().books.nap]")==[1,1,1],E("()=>[lbS(),S.got.hlbnap,hlS().books]"));shot('end');pg.keyboard.press('Escape')
    pg.wait_for_selector('.lb-bar',timeout=60000);ok('back to the shelf',E("()=>LBR.st==='shelf'&&!LBR.mesh"));T(500)
    # a borrowed one, in a hurry, half read
    E("()=>{for(;LBR.i!==LB_IDS.indexOf('ghost');)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))}");pg.keyboard.press('Enter');T(200)
    for i in range(80):
        if E("()=>!!document.querySelector('.lb-read')"):break
        pg.keyboard.press('Escape') if i%3==0 and E("()=>!document.querySelector('.lb-read')") else None;T(120)
    ok('a key hurries it along',E("()=>!!document.querySelector('.lb-read')"));T(500)
    for i in range(3):pg.keyboard.press('d');T(120);pg.wait_for_function("()=>!document.querySelector('.lb-leaf')",timeout=5000)
    shot('ghost');pg.keyboard.press('a');T(900);pg.keyboard.press('Escape');pg.wait_for_selector('.lb-bar',timeout=60000);ok('it remembers the page',E("()=>lbS().at.ghost")==4 and not E("()=>S.got.hlbghost"),E("()=>lbS().at"));pg.keyboard.press('Escape')
    pg.wait_for_function("()=>mode==='world'&&!LBR",timeout=20000);T(500);r=E("()=>[room.eye,$('hud').hidden,!!document.querySelector('.lb-bar,.lb-read'),room.solid[room.I(S.x,S.y)]]");ok('and you are standing in the shop again',r==[None,False,False,0],r);x=E("()=>[S.x,S.y]");pg.keyboard.down('s');T(700);pg.keyboard.up('s');ok('and can walk',E("()=>[S.x,S.y]")!=x);shot('after')
    r=E("()=>JSON.stringify(cleanSave({...JSON.parse(JSON.stringify(S)),lb:{at:{nap:5,evil:3,fight:'x'},fin:7}}).lb)");ok('rubbish in the save is thrown out','evil' not in r and '"nap":5' in r,r)
    E("()=>{hlShelfPanel()}");T(300);pg.click('#pbody .list button');T(600);ok('your own books open at home too',E("()=>!!document.querySelector('.lb-read')"));pg.keyboard.press('Escape');T(500);ok('no errors',not er,er[:4]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
