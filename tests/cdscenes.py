"""Pictures of the Brawl throws and Chalk Debt, and the rules round them. python3 tests/cdscenes.py OUT.png"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from film import *
WAIT="async()=>{const t=performance.now();while(!BW&&performance.now()-t<90000)await new Promise(r=>setTimeout(r,40));BW.wait=0;bwThink=()=>{};const o=draw;window.RD=o;STEP=0}"
GO="n=>{const o=draw;draw=()=>{};for(let i=0;i<n&&BW;i++){CLK=(CLK||performance.now())+1000/60;drawBrawl(CLK,1/60)}draw=o}"
SET="()=>{BW.cine=null;for(const s of[0,1]){const c=B.b.a(s).c;c.hp=maxHp(c);Object.assign(BW.f[s],{x:s?1.1:0,z:0,y:0,vx:0,vy:0,vz:0,st:'idle',t:0,stun:0,inv:0,atk:null,buf:null})}for(const p of BW.props)bwDrop(p.o);BW.props=[]}"
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate;fr=[];E("()=>FT('brawl',20,41)");E(WAIT);ck=[]
    def snap(t):step(pg,1);im=shot(pg);ImageDraw.Draw(im).text((8,40),t,fill=(255,60,60));fr.append(im)
    def film(id,at,n):
        last=0
        for k in at:E(GO,int(k*60)-last);last=int(k*60);snap(n+' %.2f'%k)
    for id,at in (('cdSlam',(.7,1.0,1.4)),('cdOver',(.4,.6,.95)),('cdFence',(.5,.95,1.6)),('cdSpin',(.8,1.2,1.7))):
        E(SET);E("id=>{bwFilm(id,0,{dmg:()=>B.b.hurt(1,20,'hit')});ST.on.o.sp=1}",id);film(id,at,id);E(GO,240)
    E(SET);E("()=>{bwFilm('cdLock',1,{dmg:()=>B.b.hurt(0,40,'hit')})}");E(GO,24);h=E("()=>B.b.a(0).c.hp");E("()=>{for(let i=0;i<14;i++)if(BW.cine)bwPress(BW.f[0],'z')}");ck.append(('mash gets out',E("h=>!BW.cine&&!ST.on&&B.b.a(0).c.hp===h",h)))
    E(GO,60);E(SET);E("()=>{BW.f[0].x=-BWR+1.2;BW.f[1].x=-BWR+2.3;BW.cdChalk=0;bwHold(0,false)}");ck.append(('chalk on',E("()=>cdtChalk.on&&BW.cine.id==='chalkDebt'")));film('chalk',(.3,1.13,1.3,2.0,2.75),'chalk');E(GO,40);ck.append(('chalk put away',E("()=>!cdtChalk.on&&!cdtChalk.mesh.parent&&!BW.cine&&cam.k==='brawl'")))
    E(SET);E("()=>{bwFilm('cdSlam',0,{});}");E(GO,30);E("()=>bwKO(1)");E(GO,3);ck.append(('film cut by a K.O. is put away',E("()=>!ST.on&&!rigOf(0).xo")))
    E("()=>{BW.ko=0;BW.f[1].st='idle';BW.koCam=0}");E(SET);E("()=>{B.b.a(0).sp=100;bwSpecial(BW.f[0],0)}");E(GO,20);E("()=>bwPause()");step(pg,3);snap('paused in a title');ck.append(('wide while paused',E("()=>CDT.wide===1")));E("()=>bwResume()")
    E(SET);E("()=>{BW.cine=null;BW.f[1].x=2.1;const f=BW.f[0];f.face=Math.PI/2;f.st='grab';f.t=0}");E(GO,40);ck.append(('no grab from far',E("()=>!BW.cine")))
    E(SET);E("()=>{BW.f[1].x=1.3;const f=BW.f[0];f.face=Math.PI/2;f.st='grab';f.t=0}");E(GO,16);ck.append(('a near grab catches',E("()=>!!BW.cine")))
    print(ck,'ERR',bad[:3]);sheet(fr,5,sys.argv[1],2);b.close()
