"""Weapons knocked out of the hand in the turn fights. python3 tests/weapondrop.py [folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:220]);v or bad.append(n)
SIM="""bm=>{const L=ARMS.filter(i=>!SWORDS[i].st.hp),pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),real=Math.random;let drops=0,backs=0,lost=0,turns=0,win=0,n=200,odd=0;try{for(let k=0;k<n;k++){const r=makeRng('wd'+k);Math.random=makeRng('wr'+k);const mk=()=>{const c=spawn(pool[Math.floor(r()*pool.length)],25,r);c.w=L[Math.floor(r()*L.length)];return c},P=[mk(),mk()],Q=[mk(),mk()],w=[...P,...Q].map(c=>c.w),b=new Battle(P,Q,{bm,trainer:1,foeName:'T',species:SP,rng:makeRng('f'+k)});let t=0;
  while(!b.over&&t++<90){if(b.clPlan)b.clPlan();const g=b.turnOf(b.ai(0));let q=g.next(),j=0;while(!q.done&&j++<300)q=g.next(specAct(q.value,.65));for(const e of b.flush()){if(e.k==='wdDrop'){drops++;if(!b.s[e.side].team.some(a=>a.wOff))odd++}if(e.k==='wdBack')backs++}if(b.needSwap&&!b.over){b.swap(0,b.s[0].team.findIndex(a=>a.c.hp>0),true);b.needSwap=false;b.flush()}}
  turns+=b.turn;win+=b.over==='win';[...P,...Q].forEach((c,i)=>{if(c.w!==w[i])lost++})}}finally{Math.random=real}return{fights:n,drops,backs,lost,odd,turns:+(turns/n).toFixed(1),win:win/n}}"""
with sync_playwright() as p:
    b,pg=start(p,960,540);er=[];pg.on('pageerror',lambda e:er.append((str(e)+(e.stack or ''))[:400]));E=pg.evaluate
    for bm in('classic','death'):
        r=E(SIM,bm);ok(bm+': now and then, never for good',20<r['drops']<320 and r['backs']>0 and r['lost']==0 and r['odd']==0,r)
    E("()=>{const L=ARMS.filter(i=>!SWORDS[i].far&&!SWORDS[i].st.hp),r=makeRng('q');S.bmode='classic';S.timing='auto';const a=spawn(SP[20],30,r),z=spawn(SP[41],30,r);a.w=L[0];z.w=L[1];S.party=[a];mode='talk';startBattle(S.party,[z],{biome:'meadow',trainer:1,foeName:'T'});0}");UP="()=>B&&B.wait&&document.querySelector('#acts .mv')";pg.wait_for_function(UP,timeout=90000)
    V="()=>arena.mon[1].sword&&arena.mon[1].sword.map(o=>o.visible)";v0=E(V);E("()=>{const D=B.b.a(1);D.wdRest=0;D.wdT=B.b.turn+1;D.wdLast=.6;D.wdNow=0;D.c.hp=maxHp(D.c)}")
    pg.keyboard.press('1');seen=0
    for i in range(120):
        pg.wait_for_timeout(120)
        if E("()=>B&&B.wdS&&B.wdS[1]") and not seen:
            seen=1;pg.wait_for_timeout(350);OUT and pg.screenshot(path=OUT+'/wdrop.png')
        if seen and E(UP):break
    ok('it is seen to fall',seen);ok('the hand is empty',v0 and any(v0) and not any(E(V)),(v0,E(V)));ok('no errors',not er,er[:1]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
