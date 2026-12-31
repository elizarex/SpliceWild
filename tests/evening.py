"""The bag, the pause in a Brawl, long names in the intro, the held breath before a K.O. python3 tests/evening.py [folder]"""
import sys,os
D=sys.argv[1] if len(sys.argv)>1 else '';sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.argv=['x','/tmp/x.png','x']
from film import *
import film;from cbase import start as st0
film.start=lambda p,W,H:st0(p,1280,720);no=[]
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,str(x)[:300],flush=True);v or no.append(n)
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;W=pg.wait_for_timeout;shot_=lambda n:D and pg.screenshot(path=f'{D}/{n}.png')
    E("()=>{mode='world';S.party=[20,60,90].map(i=>spawn(SP[i],20,makeRng('b'+i)));Object.assign(S.bag,{tonic:2,revive:1,mutagen:1,berry:2,ring:3,catalyst:1});S.party[0].hp=5;S.party[1].hp=0;S.party[2].scars=2;bagPanel()}");W(900);shot_('bag')
    use=lambda k,i:(pg.click(f'[data-use={k}]'),W(700),shot_('who_'+k),pg.click(f'#pbody .pick >> nth={i}'),W(700))
    use('tonic',0);ok('a Tonic from the bag heals',E("()=>S.party[0].hp>5&&S.bag.tonic===1"));E("()=>bagPanel()");W(600);use('revive',1);ok('Smelling Salts wake somebody',E("()=>S.party[1].hp>0&&!S.bag.revive"));E("()=>bagPanel()");W(600)
    use('mutagen',0);ok('Mutagen cuts out a scar',E("()=>S.party[2].scars===1&&!S.bag.mutagen"));E("()=>bagPanel()");W(600);l=E("()=>S.party[2].love||0");use('berry',2);ok('a berry can be given',E("()=>S.party[2].love||0")>l and E("()=>S.bag.berry")==1)
    [(E("()=>{$('sheet').hidden||$('pclose').click()}"),W(400)) for _ in range(3)]
    r=E("""()=>{const out=[];for(const n of['Al','Constable Pellow','The Dowager Countess Wilhelmina Featherstonehaugh','X'.repeat(70)]){vqCall(n,'FIGHT!');const c=vqFx.querySelector('.call'),[a,f]=c.querySelectorAll('b'),A=[a,f,c].flatMap(e=>e.getAnimations());A.forEach(x=>x.pause());const at=t=>{A.forEach(x=>x.currentTime=t);const p=c.getBoundingClientRect(),q=a.getBoundingClientRect(),g=f.getBoundingClientRect();return[q.left-p.left,p.right-q.right,q.right<p.left+1||q.left>p.right-1,g.left>p.right-1||g.right<p.left+1]};const m=at(300),e=at(1000);out.push([m[0]>=0&&m[1]>=0&&Math.abs(m[0]-m[1])<3&&m[3],e[2]])}vqFx.replaceChildren();return out}""");ok('a name of any length fits, is centred, and scrolls right out',all(a and b_ for a,b_ in r),r)
    E("()=>FT('brawl',20,41)");W(6000);E("()=>{S.bag.tonic=2;B.b.a(0).c.hp=9;bwPause()}");W(700);shot_('p0');ok('the pause is one short list',pg.locator('dialog.bzp-d button').count()<=6 and not pg.is_visible('#cmd'))
    for k in('Items','Controls'):pg.click(f'dialog.bzp-d button:has-text("{k}")');W(400);shot_('p_'+k);k=='Items' and (pg.click('dialog.bzp-d .bzp-b >> nth=0'),W(400),ok('an item works from there',E("()=>B.b.a(0).c.hp>9&&S.bag.tonic===1")));pg.click('dialog.bzp-d button:has-text("Back")');W(200)
    pg.keyboard.press('Escape');W(400);ok('Escape goes back to the fight',E("()=>!BW.pause&&!document.querySelector('dialog.bzp-d')"))
    for m in('brawl','classic'):
        if m=='classic':E("()=>FT('classic',20,41)");W(6500)
        E("()=>{window.VQ_TEST=1;window.LOG=[];new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)LOG.push([performance.now(),n.tagName])}).observe(vqFx,{childList:true});window.K0=0;const t=setInterval(()=>{if(bpHold&&!K0){K0=performance.now();clearInterval(t)}},8)}")
        E("m=>{if(m==='brawl')B.b.a(1).c.hp=0;else{B.b.a(1).c.hp=1;const k=document.querySelector('#acts .mv');k&&k.click()}}",m)
        for i in range(120):
            if E("()=>K0"):break
            pg.keyboard.press('z') if m=='classic' else 0;W(120)
        W(1700);shot_('hold_'+m);q=E("()=>[!!bpHold,vqFx.querySelectorAll('.big,canvas').length,dbGhosts.length]");W(2600);t=E("()=>{const c=LOG.find(q=>q[1]==='CANVAS');return c?Math.round(c[0]-K0):0}");ok(m+': three seconds of afterimages, then the K.O.',q[0] and q[1]==0 and q[2]>1 and 2700<t<4200,[q,t])
        W(3500);ok(m+': and the fight ends as before',E("()=>!bpHold&&(!B||B.b.over||!BW)"),E("()=>[!!B,mode]"));E("()=>{for(let i=0;i<5;i++)$('talk').hidden||$('talk').click()}");W(3500);E("()=>{if(B)try{OFF()}catch(e){}}");W(900)
    ok('no errors',not bad,bad[:3]);b.close()
print('ALL GOOD' if not no else no);sys.exit(bool(no))
