"""Run with python3 tests/deathplus.py after installing the qa_all dependencies."""
from bloodrush import start,sync_playwright,FIGHT,CUT
with sync_playwright() as p:
    b,pg=start(p,1280,720)
    E=pg.evaluate
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    E(FIGHT)
    pg.wait_for_function('()=>B&&B.wait',timeout=90000)
    snapshot='()=>[B.b.turn,B.b.a(0).ap,B.b.a(0).rs,B.b.a(0).c.hp,B.b.a(1).c.hp,B.wait,dbQ.length]'
    before=E(snapshot)
    assert not E(CUT),E(CUT)
    pg.click('.dbpOpen')
    keys=E('()=>dbList(B.b.a(0).c)[0].s')
    assert not E(CUT),E(CUT)
    pg.keyboard.press('x' if keys[0]=='z' else 'z')
    assert 'another key' in pg.inner_text('#line')
    pg.click('#acts button:text-is("Reveal")')
    assert E("()=>document.querySelectorAll('#acts .dseq i').length") == len(keys)
    pg.click('#acts button:text-is("Retry")')
    for k in keys:
        pg.keyboard.press(k)
        pg.wait_for_timeout(300)
    print(pg.inner_text('#acts'),pg.inner_text('#line'))
    assert 'Score' in pg.inner_text('#line')
    assert E("()=>Object.keys(cleanSave(S).dbp.known).length") == 1
    assert E("""()=>{const d=cleanSave({...S,dbp:{known:{bad:1,'zc|Test':{used:-4,best:500}}}});
         return JSON.stringify(d.dbp.known)==='{"zc|Test":{"best":100,"used":0}}'}""")
    pg.click('#acts button:text-is("Back")')
    assert E(snapshot)==before
    assert '1/' in pg.inner_text('.dbpOpen')
    for k in keys:pg.keyboard.press(k)
    pg.wait_for_function("()=>Object.values(S.dbp.known).some(v=>v.used===1)",timeout=30000)
    assert not errors,errors
    print('PASS rehearsal, discovery, saved notes, battle isolation, live finisher')
    b.close()
