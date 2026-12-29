import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cbase import *
import json
def boot(p,W=960,H=600):
    b,pg=start(p,W,H);bad=[];pg.on('pageerror',lambda e:bad.append(str(e)[:200]+(e.stack or '')[:300]));pg.on('console',lambda m:bad.append(m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and 'Failed' not in m.text and 'GL' not in m.text and 'GPU' not in m.text else 0)
    pg.evaluate("""()=>{for(const k of['momHug','dadCoins','labThanks'])S.got[k]=1;S.text='instant';S.coins=20000;S.fast=true;S.party.length=0;const r=makeRng('hl');for(const i of[20,41,61])S.party.push(spawn(SP[i],24,r));for(const c of S.party){c.hp=maxHp(c);c.love=60}S.story=9;S.T=0;sgS().T=1e9;S.bondT=1e9;
      window.SW=ms=>new Promise(r=>setTimeout(r,ms));
      window.GOTO=async(c,k,an)=>{CT.on&&CT.c===c||CT.enter(c,an||'gate');const A=an&&CT.at(c,an);if(A)CT.go(A.x,A.y+5);const b=W.buildings.filter(b=>b.k===k).sort((a,b)=>Math.hypot(a.dx-S.x,a.dy-S.y)-Math.hypot(b.dx-S.x,b.dy-S.y))[0];if(!b)return null;S.x=b.dx;S.y=b.dy+1;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});S.dir=3;hud();return[b.id,b.g,b.nn]};
      window.HOUR=h=>{S.clock+=((h-mtHour()+24)%24)/24*600};
      window.SAYS=()=>({who:$('who').textContent,said:$('said').textContent,ch:[...$('choices').querySelectorAll('button')].map(b=>b.textContent),open:!$('talk').hidden,sheet:!$('sheet').hidden,title:$('ptitle').textContent,mode,free:isFree()});
      window.WINALL=()=>{if(B&&B.b)for(const t of B.b.s[1].team)t.c.hp=Math.min(t.c.hp,1)}}""")
    return b,pg,bad
def upto(pg,js,t=20000):
    try:pg.wait_for_function(js,timeout=t);return True
    except Exception:return False
def drive(pg,pick=None,until=None,n=400,shots=None,lose=False,log=False):
    """plays by hand: clicks through talk, answers with pick(state), fights with the 1 key"""
    for i in range(n):
        s=pg.evaluate("()=>({...SAYS(),b:!!B,bw:!!BW,acts:$('acts').childElementCount,wait:!!(B&&B.wait)})")
        if until and pg.evaluate(until):return s
        if s['b']:
            pg.evaluate("l=>{if(B&&B.b){const T=B.b.s[l?0:1].team;for(const t of T)if(t.c.hp>1)t.c.hp=1}}",lose)
            if s['bw']:pg.evaluate("l=>{if(BW&&!BW.over)B.b.hurt(l?0:1,99,'hit')}",lose)
            elif s['acts']:[pg.keyboard.press(k) for k in ('1','c')]
            pg.wait_for_timeout(260);continue
        if s['open'] and s['ch']:
            k=pick(s) if pick else 0
            if log:print('   ',s['who'],'|',s['said'][:90],'|',s['ch'],'->',k)
            if k is None:return s
            pg.evaluate("k=>{const b=document.querySelectorAll('#choices button')[k];if(b)b.click()}",k);pg.wait_for_timeout(130);continue
        if s['open']:
            if log:print('   ',s['who'],'|',s['said'][:110])
            pg.click('#talk');pg.wait_for_timeout(110);continue
        if s['sheet'] or s['free']:return s
        pg.wait_for_timeout(200)
    return s
