"""Film strips of stunts. usage: python3 film.py OUT.png id[,id2] [a=20] [e=41] [step=0.1] [cols=6] [from=0] [to=99] [w=640]
frames are taken every STEP seconds of film time, drawn exactly (no dropped frames)."""
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cbase import *
from PIL import ImageDraw
A=[x for x in sys.argv[1:] if '=' not in x];O=dict(x.split('=') for x in sys.argv[1:] if '=' in x);G=lambda k,d:type(d)(O.get(k,d))
W=G('w',640)
def boot(p):
    b,pg=start(p,W,int(W*.6));bad=[];pg.on('pageerror',lambda e:bad.append(str(e)+(e.stack or '')[:400]));pg.on('console',lambda m:bad.append(m.text[:400]) if m.type=='error' and 'ERR_' not in m.text and 'Failed' not in m.text else 0)
    pg.evaluate("""()=>{S.got.momHug=S.got.dadCoins=S.got.labThanks=1;window.FT=(m,a,e,o={})=>{S.bmode=m;S.timing='normal';const r=makeRng('q'+a+e),A=spawn(SP[a],30,r),E=spawn(SP[e],30,r);A.b.hp=E.b.hp=900;A.hp=maxHp(A);E.hp=maxHp(E);if(o.w)A.w=o.w;mode='talk';startBattle([A],[E],{trainer:1,foeName:'T'});0};
     window.OFF=()=>{if(BW)bwEnd('run');else{B=null;arena.on=false;$('battle').hidden=true}mode='world'};
     const o=drawArena;window.CLK=0;window.STEP=null;drawArena=(n,dt)=>{if(STEP==null)return o(n,dt);if(STEP>0){let k=STEP;STEP=0;CLK=CLK||n;for(;k>0;k--){CLK+=1000/60;o(CLK,1/60)}window.DONE=1}}}""")
    return b,pg,bad
def step(pg,k):
    pg.evaluate("async k=>{DONE=0;STEP=k;while(!DONE)await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>requestAnimationFrame(r))}",k)
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;fr=[]
    for id in A[1].split(','):
        E("([a,e])=>FT('brawl',a,e)",[G('a',20),G('e',41)]);E("async()=>{const t=performance.now();while(!BW&&performance.now()-t<20000)await new Promise(r=>setTimeout(r,40))}");pg.wait_for_timeout(900)
        E("([id,MV])=>{bwThink=()=>{};document.querySelectorAll('.plate').forEach(e=>e.style.opacity=.0);STEP=0;const D=STUNTS[id];BW.f[0].x=-1;BW.f[1].x=1;BW.f[0].z=BW.f[1].z=0;const m=MV?baseMove(MV):(D.dl||D.t)?BASE_MOVES.find(m=>m.p>=70&&(!D.t||D.t.includes(m.t[0]))&&(!D.dl||D.dl.includes(m.d)))||BASE_MOVES.find(m=>m.p):undefined;bwFilm(id,0,{m,from:0,dmg:()=>B.b.hurt(1,60,'hit')})}",[id,G('mv','')])
        n=0
        while n<400:
            n+=1;t=E("()=>ST.on?ST.on.t:-1")
            if t<0:break
            if t<G('from',0.):step(pg,2);continue
            if t>G('to',99.):break
            im=shot(pg);ImageDraw.Draw(im).text((8,8),'%s %.2f'%(id,t),fill=(255,0,0));fr.append(im);tgt=t+G('step',.1)
            for _ in range(60):
                step(pg,2)
                if not (0<=E("()=>ST.on?ST.on.t:-1")<tgt):break
        E("()=>{STEP=null;OFF()}");pg.wait_for_timeout(300)
    print('frames',len(fr),'ERR',bad[:4]);sheet(fr,G('cols',6),A[0],G('s',2));b.close()
