import sys;sys.argv=['x','/tmp/BS.png','x']+sys.argv[1:]
from film import *
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;fr=[]
    E("([a,e])=>FT('brawl',a,e)",[G('a',20),G('e',41)]);E("async()=>{while(!BW)await new Promise(r=>setTimeout(r,40))}");pg.wait_for_timeout(600)
    E("""film=>{window.SPX=film;STEP=0;window.oI=bwInput;bwInput=()=>{};window.LOGB=[];const oa=bwAttack;bwAttack=(f,n,s)=>{LOGB.push([+BW.t.toFixed(2),f.s,n]);return oa(f,n,s)};const of=bwFilm;bwFilm=(id,s,o)=>{LOGB.push([+BW.t.toFixed(2),s,'FILM '+id]);return of(id,s,o)};
      const ot=bwTick;bwTick=dt=>{if(BW&&!BW.cine&&!BW.pause&&!(BW.stop>0)&&!(BW.wait>0))bwThink(BW.f[0],dt);ot(dt)};BW.skill=.8;if(window.NOSP)0;const os=bwSpecial;bwSpecial=(f,k)=>SPX?os(f,k):false;if(!film){bwTryClash=()=>false}}""",G('film',1))
    n=G('n',48);skip=G('skip',0);step(pg,skip+1)
    for i in range(n):
        t=E("()=>BW?BW.t:-1")
        if t<0:break
        im=shot(pg);ImageDraw.Draw(im).text((8,im.size[1]//3),'%.2f'%t,fill=(255,0,0));fr.append(im);step(pg,G('st',6))
    print('t',E("()=>BW?[BW.t,JSON.stringify(LOGB.slice(0,60)),BW.f.map(f=>B.b.a(f.s).c.hp)]:'over'"),bad[:4]);sheet(fr,8,'/tmp/BS.png',2);b.close()
