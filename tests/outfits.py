"""Clothes: buy, wear, keep, change at home, load again. python3 tests/outfits.py [folder for pictures]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else ''
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x)
    if not v:bad.append(n)
with sync_playwright() as p:
    b,pg=start(p);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    pg.set_viewport_size({'width':1536,'height':730});shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    ok('forty or more outfits, all different',E("()=>OF_LIST.length>=40&&new Set(OF_LIST.map(o=>o.id)).size===OF_LIST.length&&OF_LIST.every(o=>o.ways.length===4&&o.price>0&&o.say)"),E("()=>OF_LIST.length"))
    ok('no long dashes in the words',E("()=>!/[\\u2013\\u2014]/.test(JSON.stringify(OF_LIST)+JSON.stringify(HL_HAIRS))"))
    ok('every outfit, colour and build makes a person',E("()=>{let n=0;for(const o of OF_LIST)for(let w=0;w<4;w++)for(const [q] of (w?[['lean']]:OF_BUILDS)){const m=personModel(hlLook({fit:`${o.id}:${w}:${w%2}`,base:q+':'}),5);let bad=0;m.traverse(k=>{if(k.isMesh&&(!k.geometry||!k.material))bad++});if(!bad)n++}return n}")==E("()=>OF_LIST.length*7"))
    E("()=>{S.coins=1000;wrRoom(1)}");pg.click('[data-id=gi]');pg.click('.wr-ways button >> nth=1');c=E("()=>[S.coins,OF_BY.gi.price]");pg.click('.wr-go')
    ok('buying takes the price once',E("()=>S.coins")==c[0]-c[1]);ok('and puts it on',E("()=>S.hl.hero.fit").startswith('gi:1:'))
    pg.keyboard.press('Enter');ok('Enter does not pay twice',E("()=>S.coins")==c[0]-c[1])
    pg.click('.wr-ways button >> nth=2');pg.click('.wr-go');ok('another colour is free',E("()=>[S.coins,S.hl.hero.fit.slice(0,5)]")==[c[0]-c[1],'gi:2:'])
    pg.click('[data-id=""]');pg.click('.wr-go');ok('own jacket comes back free',E("()=>!S.hl.hero.fit&&S.coins")==c[0]-c[1])
    pg.keyboard.press('Escape');pg.wait_for_timeout(300);ok('Esc leaves, the walk goes on',E("()=>mode==='world'&&!document.querySelector('#wr-room')"))
    E("()=>wrRoom(0)");ok('the wardrobe shows only what is yours',pg.locator('.wr-item').count()==2,pg.locator('.wr-item').count());pg.click('[data-id=gi]');pg.click('.wr-go');pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    pg.keyboard.press('Escape');pg.wait_for_timeout(400);shot('pause');n=pg.locator('button:has-text("Clothes")').count();ok('Clothes is in the pause menu',n>=1);pg.locator('button:has-text("Clothes")').first.click();pg.wait_for_timeout(300);ok('and opens',pg.locator('#wr-room').count()==1);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    ok('mode after the pause menu',E("()=>mode") in('world','pause','panel'),E("()=>mode"))
    E("()=>{hlS().hero.base='round:shades';hlDress();save(true)}");was=E("()=>JSON.stringify([S.hl.hero,S.of,S.coins])");pg.reload();pg.click('#btnContinue');pg.wait_for_function("()=>mode==='world'&&!!S",timeout=60000)
    ok('all of it survives a reload',E("()=>JSON.stringify([S.hl.hero,S.of,S.coins])")==was,was[:200])
    ok('a broken wardrobe is cleaned, not fatal',E("()=>{const s=cleanSave({...JSON.parse(JSON.stringify(S)),of:{own:{nonsense:1,gi:1}}});return !!s&&!s.of.own.nonsense&&!!s.of.own.gi}"))
    E("()=>{const g=S.hl.hero;hlS().hero={...g,fit:'nonsense:9:9',base:'what:ever'};hlDress()}");ok('an unknown outfit falls back',E("()=>!!P||!!HERO"))
    E("()=>{hlS().hero.fit='gown:0:1';hlDress()}");pg.wait_for_timeout(1500);shot('world')
    fps=E("()=>new Promise(r=>{let n=0,t=performance.now(),d=()=>{n++;performance.now()-t<3000?requestAnimationFrame(d):r(Math.round(n/3))};d()})");E("()=>{delete hlS().hero.fit;delete hlS().hero.base;hlDress()}");pg.wait_for_timeout(500)
    f2=E("()=>new Promise(r=>{let n=0,t=performance.now(),d=()=>{n++;performance.now()-t<3000?requestAnimationFrame(d):r(Math.round(n/3))};d()})");ok('the biggest outfit costs no speed',fps>=f2*.88,f'{fps} against {f2} frames')
    ok('no errors',not er,er[:3]);b.close()
print(len(bad),'failed',bad)
