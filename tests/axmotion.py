"""Run movers.py's exact checks with scene rendering suspended between batches."""
import movers
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser,page=movers.start(pw)
    n=page.evaluate('()=>{window.requestAnimationFrame=()=>0;return SP.length}')
    test='([a,b])=>{const run='+movers.JS+';const out=[];for(let i=a;i<b;i++)out.push(run(i));return out}'
    warnings=[]
    for i in range(0,n,16):
        results=page.evaluate(test,[i,min(i+16,n)])
        for j,q in enumerate(results):
            if q['bad']: warnings.append([i+j,q['bad']])
        if i%80==0:print(i,flush=True)
    print(n,'bodies;',len(warnings),'flagged')
    page.evaluate('()=>{for(const [name,fn] of axCore.original)CLIPS[name]=fn}')
    new=[]
    for i,flags in warnings:
        before=page.evaluate(movers.JS,i)['bad']
        delta=set(flags)-set(before)
        if delta:new.append((i,list(delta)[:2]))
    print('New warnings',new)
    browser.close()
    if new:raise SystemExit(1)
