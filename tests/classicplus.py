"""Classic order costs, mode isolation and the actual turn menu."""
from cbase import start, sync_playwright

with sync_playwright() as p:
    browser, page = start(p,1280,720)
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.evaluate("""()=>{
      const mk=i=>spawn(SP[i],30,makeRng('order'+i));
      for(const [clOrder,cost,test] of [
        ['Aim',3,a=>a.focus===60],['Counter',4,a=>a.stance===50],
        ['Ward',4,a=>a.shield===Math.ceil(maxHp(a.c)*.18)],
        ['Shake off',5,a=>!a.status&&!a.seed]]){
        for(const bm of ['classic','death']){
          const b=new Battle([mk(20)],[mk(45)],{bm,rng:makeRng('fix')});
          const a=b.a(0);a.status='burn';a.seed={t:3};a.en=6;
          b.act(0,{a:'guard',clOrder}).next();
          if(bm==='classic'?(!test(a)||a.en!==6-cost||a.guard):!a.guard)throw Error(bm+' '+clOrder);
        }
      }
      S.bmode='classic';S.timing='auto';S.fast=true;
      S.party=[mk(20),mk(40)];startBattle(S.party,[mk(45)],{trainer:1,foeName:'Kit'});
    }""")
    page.wait_for_selector('#acts [data-key=T]')
    page.keyboard.press('t')
    page.wait_for_selector('.cl-report')
    assert 'Turn 1' in page.inner_text('.cl-report')
    page.click('button:text-is("Aim −3")')
    page.click('.cl-orders button:text-is("Back")')
    assert page.evaluate('B.b.turn===0 && B.b.a(0).en===6')
    page.click('button:text-is("Aim −3")')
    page.click('.cl-orders button:text-is("Confirm")')
    page.wait_for_function('()=>B?.b.turn===1 && B.wait')
    assert page.evaluate('B.b.a(0).focus===60')
    assert not errors,errors
    print('PASS Classic orders, costs, Deathblow isolation, back and confirm')
    browser.close()
