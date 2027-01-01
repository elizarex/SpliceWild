"""Brawl's combo rules with real key presses. python3 tests/brawlcombo.py [folder for pictures]   (BASE/ROOT as in cbase)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
import re
OUT=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:220]);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,960,540);er=[];pg.on('pageerror',lambda e:er.append((str(e)+(e.stack or ''))[:500]));E=pg.evaluate;K=pg.keyboard
    E("()=>{window.TH=bwThink;window.CALL=[];{const P=Array.prototype.push;let last=0;setInterval(()=>{for(const q of arena.txt||[])if(!q.seen&&q.s){q.seen=1;CALL.push(String(q.s))}},8)}window.GO=async(mv,o={})=>{if(BW){BW.pause=0;B.b.over='run';bwEnd('run')}await new Promise(r=>setTimeout(r,2600));closePanel();for(let i=0;i<8&&!$('talk').hidden&&talkNext;i++)talkNext();bwThink=o.ai?TH:()=>{BW.f[1].in.mx=BW.f[1].in.mz=0;BW.f[1].in.v=0};S.bmode='brawl';S.timing='normal';const r=makeRng('bc'),a=spawn(SP[20],40,r),z=spawn(SP[41],40,r);a.tr=[];z.tr=[];a.w=o.w0||null;z.w=o.w1||null;const M=BASE_MOVES.filter(m=>m.p>=60&&m.p<=85).slice(0,4);a.mv=M.map(cloneMove);z.mv=M.map(cloneMove);S.party=[a,spawn(SP[60],40,r)];mode='talk';startBattle(S.party,[z],{biome:'meadow',trainer:1,foeName:'T'});return 0};window.SET=(d=1.05)=>{for(const p of BW.props)bwDrop(p.o);BW.props=[];for(const i of BW.items)bwDrop(i.o);BW.items=[];BW.drop=99;const[f,o]=BW.f;for(const q of[f,o])Object.assign(q,{y:0,vx:0,vy:0,vz:0,st:'idle',t:0,atk:null,stun:0,inv:0,got:0,bcN:0,juggle:0,buf:null,gp:9,guard:0});f.x=-d/2;o.x=d/2;f.z=o.z=0;for(const s of[0,1]){const a=B.b.a(s);a.c.hp=maxHp(a.c);a.sp=100;a.gt=0;a.bk=0;a.status=null}CALL.length=0;BW.clT=1e9;BW.stop=0}}")
    def go(o='{}'):E("o=>GO(0,o)",eval(o) if isinstance(o,str) else o);pg.wait_for_function("()=>BW&&BW.t>.9&&!(BW.wait>0)",timeout=90000)
    def watch(ms,js):  # largest or last of something over a while
        return E("([ms,js])=>new Promise(r=>{const f=new Function('return '+js),L=[],t=performance.now();const g=()=>{if(!BW)return r(L);L.push(f());performance.now()-t<ms?requestAnimationFrame(g):r(L)};g()})",[ms,js])
    shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/bc_{n}.png')
    go({})
    # four lights and it bounces
    E("()=>SET()")
    # Observe the whole arc. On fast machines a screenshot after 500 ms misses its peak.
    E("()=>{window.bouncePeak=0;window.trackBounce=requestAnimationFrame(function sample(){if(!BW)return;bouncePeak=Math.max(bouncePeak,BW.f[1].y);window.trackBounce=requestAnimationFrame(sample)})}")
    for i in range(4):
        K.press('z')
        pg.wait_for_function("n=>BW.f[1].got>n||BW.cine",arg=i,timeout=8000) if i<3 else pg.wait_for_timeout(500)
    pg.wait_for_function("()=>CALL.includes('BOUNCE!')&&bouncePeak>.35",timeout=8000)
    c,y=E("()=>{cancelAnimationFrame(trackBounce);return [CALL.slice(),bouncePeak]}")
    ok('four lights bounce','BOUNCE!' in c,c);ok('  it goes up',y>.35,round(y,2));shot('bounce')
    # never more than two in a string
    r=E("()=>{SET();const o=BW.f[1];o.got=3;const a=[bcBounce(1,0),bcBounce(1,0),bcBounce(1,0)];return a}");ok('two bounces a string',r==[True,True,False],r)
    # a throw bounces, and can be followed
    E("()=>{SET();bwThrow(0)}");k=E("()=>[BW.cine.k,BW.cine.bcT]");pg.wait_for_function("()=>!BW.cine",timeout=30000);pg.wait_for_timeout(350);c=E("()=>[CALL.slice(),BW.f[1].st,BW.f[1].inv]");ok('a throw bounces','BOUNCE!' in c[0] and c[2]<=.1,[k,c])
    E("()=>{SET();bwThrow(0,2)}");pg.wait_for_function("()=>!BW.cine",timeout=30000);pg.wait_for_timeout(350);ok('  the old throws as well',E("()=>CALL.includes('BOUNCE!')"),E("()=>CALL"))
    # special out of a combo is EX
    E("()=>SET()");K.press('z');pg.wait_for_function("()=>BW.f[1].got>=1",timeout=8000);K.press('z');pg.wait_for_function("()=>BW.f[1].got>=2",timeout=8000);K.press('c');pg.wait_for_timeout(260);s=E("()=>[BW.cine&&BW.cine.ex,Math.round(B.b.a(0).sp),BW.cine&&BW.cine.m.p,BW.cine&&BW.cine.m0&&BW.cine.m0.p,arena.db&&arena.db.ex]");shot('ex');ok('special in a combo is EX',s[0]==1 and s[4]==1 and s[2]>s[3],s);T=watch(2500,"BW.bcTitle?1:0");ok('  the name slides away',max(T)==1 and T[-1]==0);pg.wait_for_function("()=>!BW.cine",timeout=40000);h=E("()=>[maxHp(B.b.a(1).c)-B.b.a(1).c.hp,B.b.a(0).c.mv.map(m=>m.p),CALL.slice()]");ok('  it hurts, and the move is unchanged',h[0]>0,h)
    # out of a throw
    E("()=>{SET();bwThrow(0)}");pg.wait_for_timeout(700);sp=E("()=>B.b.a(0).sp");K.press('c');pg.wait_for_timeout(200);s=E("()=>[BW.cine&&BW.cine.k,BW.cine&&BW.cine.ex,B.b.a(0).sp]");ok('special in a throw is EX',s[0]=='sup' and s[1]==1 and s[2]<sp,s);pg.wait_for_timeout(300);shot('ex2');pg.wait_for_function("()=>!BW.cine",timeout=40000);ok('  everybody is let go',E("()=>BW.f.every(f=>f.st!=='cine')"),E("()=>BW.f.map(f=>f.st)"))
    # no meter, no EX
    E("()=>{SET();B.b.a(0).sp=20;bwThrow(0)}");pg.wait_for_timeout(700);K.press('c');pg.wait_for_timeout(150);ok('not without the bar',E("()=>BW.cine&&BW.cine.k!=='sup'"));pg.wait_for_function("()=>!BW.cine",timeout=30000)
    # break
    HIT="()=>{const f=BW.f[1];f.face=Math.atan2(BW.f[0].x-f.x,BW.f[0].z-f.z);bwLand(1,{...BW_ATK.l1,n:'l1'})}"
    E("()=>SET()")
    E("()=>{const h="+HIT[4:]+";for(let i=0;i<4;i++)h()}" if 0 else "()=>{const f=BW.f[1];f.face=-Math.PI/2;for(let i=0;i<4;i++)bwLand(1,{...BW_ATK.l1,n:'l1'});BW.f[0].stun=1.5}");shot('break');K.press('q');pg.wait_for_timeout(120);s=E("()=>[CALL.slice(),BW.f[0].got,BW.f[0].inv,Math.round(B.b.a(0).sp),BW.f[1].st]");ok('Q breaks a string',s[1]==0 and s[3]<=52,s)
    E("()=>SET()");E(HIT);pg.wait_for_timeout(60);K.press('q');pg.wait_for_timeout(100);ok('but not after one hit',E('()=>B.b.a(0).sp')>=99)
    # recover in the air
    E("()=>{SET();Object.assign(BW.f[0],{st:'air',y:2.6,vy:.5,stun:.05,got:2})}");pg.wait_for_timeout(200);K.press('Shift');pg.wait_for_timeout(80);ok('recovers in the air',E("()=>CALL.includes('RECOVER')"),E("()=>[CALL,BW.f[0].st,BW.f[0].y]"))
    # how long the floor keeps you
    d=E("()=>new Promise(r=>{SET();const f=BW.f[0];Object.assign(f,{st:'air',y:.3,vy:-3,stun:.6,got:3});const t0=BW.t;let q=0;const g=()=>{if(f.st==='idle'&&f.stun<=0||BW.t-t0>4)return r(+(BW.t-t0).toFixed(2));requestAnimationFrame(g)};g()})");ok('back in hand soon after the floor',d<.75,d)
    # the freeze ignores slow motion
    z=E("()=>new Promise(r=>{SET();BW.slow={t:.6,r:.2};BW.stop=.1;let dt=0,l=performance.now();const o=bwRate(.016);r(o)})");ok('a freeze runs in real time',z==1,z)
    # clash: presses count
    E("()=>{SET();BW.clT=0;BW.f[1].st='atk';BW.f[1].atk={...BW_ATK.h,n:'h'};BW.f[1].t=0;BW.f[1].hit=0;bwTryClash(0,BW_ATK.h)}");m=E("()=>[BW.mashOn,BW.need]")
    for i in range(8):K.press('z');pg.wait_for_timeout(45)
    shot('mash');n=E("()=>BW.mash");ok('mashing Z counts',m[0]==1 and n>=8,[m,n]);
    for i in range(8):K.press('z');pg.wait_for_timeout(45)
    pg.wait_for_function("()=>!BW.mashOn",timeout=20000);pg.wait_for_timeout(80);ok('  and wins the clash',E("()=>CALL.includes('OVERPOWERED!')"),E("()=>CALL"));pg.wait_for_function("()=>!BW.cine",timeout=30000)
    # weapons
    w=E("()=>ARMS.filter(i=>!SWORDS[i].far&&SWORDS[i].fam!=='auto')[0]");go({'w1':w,'w0':w});E("()=>SET()");E("()=>{bwHurt(1,maxHp(B.b.a(1).c)*.15)}");pg.wait_for_timeout(150);s=E("()=>[B.b.a(1).c.w||null,BW.items.map(i=>[i.id,i.bcOwn]),BW.f[1].own,CALL.slice()]");shot('drop');ok('a big hit drops the weapon',s[0] is None and s[1] and s[1][0]==[w,1] and s[2]==w,s)
    E("()=>{const i=BW.items[0];i.t=1;Object.assign(BW.f[1],{x:i.x,z:i.z,y:0,st:'idle',stun:0})}");pg.wait_for_timeout(250);ok('  it picks it up again',E("()=>B.b.a(1).c.w")==w and E("()=>BW.f[1].own===undefined"),E("()=>[B.b.a(1).c.w,BW.items.length]"))
    E("()=>{SET();BW.f[0].bcW=0;for(let i=0;i<8;i++)bwHurt(0,maxHp(B.b.a(0).c)*.036)}");pg.wait_for_timeout(120);ok('many small ones quickly do too',not E("()=>B.b.a(0).c.w"),E("()=>BW.f[0].own"));me=E("()=>{window.ME=B.b.s[0].team[0].c;return 1}")
    E("()=>{BW.pause=0;B.b.over='run';bwEnd('run')}");pg.wait_for_timeout(2500);ok('and it is yours after the fight',E("()=>ME.w")==w,E("()=>ME.w"))
    # and a whole fight between two computers: it ends, nobody gets stuck
    for k in range(2):
        go({'ai':1,'w1':w});r=E("()=>new Promise(r=>{const t0=performance.now(),w=BW,seen={};let last=0,stuck=0,n=0;const o=bwThink;const g=()=>{if(BW!==w||w.over)return r(['end',+w.t.toFixed(1),n,+stuck.toFixed(2),CALL.filter(c=>/BOUNCE|BREAK|DROPPED|RECOVER/.test(c)).length]);if(w.t-last>.12){last=w.t;if(Math.random()<.7)bwPress(w.f[0],['z','z','z','x','c0','jump'][Math.floor(Math.random()*6)]);w.f[0].in.mx=Math.sign(w.f[1].x-w.f[0].x);const f=w.f[0];if(f.st==='air')stuck=Math.max(stuck,f.t)}n++;if(performance.now()-t0>70000)return r(['time',+w.t.toFixed(1),n,+stuck.toFixed(2),CALL.filter(c=>/BOUNCE|BREAK|DROPPED|RECOVER/.test(c)).length,w.f.map(f=>f.st),B.b.a(0).c.hp,B.b.a(1).c.hp]);requestAnimationFrame(g)};g()})");print('  fight',r);ok('a fight goes on',r[3]<4,r)
    ok('no errors',not er,er[:2]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
