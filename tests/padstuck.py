"""Nothing may lock the player in a fight: a ghost controller with a button held down, a real one with a stuck button, and a long
   clumsy fight on the pad that leans on the guard. python3 tests/padstuck.py [fights]   ROOT=another copy to compare"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 10;bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:300],flush=True);v or bad.append(n)
SET="""()=>{window.GP_TEST=1;const mk=(id,map,n,ax)=>({id,index:n,connected:true,mapping:map,timestamp:1,axes:ax,buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
 window.P0=mk('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)','standard',0,[0,0,0,0]);window.P1=mk('HID-compliant game controller (Vendor: 1234 Product: bead)','',1,[0,0,0,0,0,0]);
 window.PADS=[P0];navigator.getGamepads=()=>PADS;window.BT=(p,i,v)=>{p.buttons[i]={pressed:!!v,value:v?1:0};p.timestamp++};
 /* our own clock, so that a minute takes a second */
 window.CLK=0;{const N=performance.now.bind(performance),R=window.requestAnimationFrame.bind(window);performance.now=()=>N()+CLK;window.requestAnimationFrame=f=>window.HUSH?0:R(()=>f(performance.now()))}
 window.RUN=(f,ms)=>{window.HUSH=1;const t0=performance.now();try{for(let t=0;t<ms;t+=1000/60){CLK=Math.max(CLK,CLK+t0+t-performance.now());f(t);pzTick(performance.now());if(BW&&!BW.pause)bwTick(1/60)}}finally{window.HUSH=0}}}"""
FIGHT="""async([k,n])=>{const r=makeRng('ps'+k),pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),mk=()=>spawn(pool[Math.floor(r()*pool.length)],25,r),T=()=>Array.from({length:n},mk);S.bmode='brawl';S.party=T();mode='talk';for(const p of[P0,P1])for(let i=0;i<17;i++)BT(p,i,0);window.R=0;startBattle(S.party,T(),{biome:'meadow',bmode:'brawl'}).then(()=>window.R=1,()=>window.R=1);for(let i=0;i<200&&!BW;i++)await new Promise(q=>setTimeout(q,50));if(!BW)return null;BW.wait=0;return 1}"""
OVER="""async()=>{if(BW&&!BW.over){BW.pause=0;BW.ko=0;BW.cine=null;B.b.over='run';bwEnd('run')}for(let i=0;i<400&&!window.R;i++){if(!$('talk').hidden&&talkNext)talkNext();closePanel();await new Promise(q=>setTimeout(q,50))}await new Promise(q=>setTimeout(q,500));return[mode,!!B,window.R]}"""
with sync_playwright() as p:
    b,pg=start(p,320,200);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;E("()=>{S.timing='normal'}");E(SET)
    # a second controller that is not there, with RB held
    if E(FIGHT,['g',1]):
        r=E("()=>{const f=BW.f[0];BW.hard=0;RUN(()=>{},400);BT(P0,0,1);RUN(()=>{},100);BT(P0,0,0);PADS=[P0,P1];BT(P1,5,1);RUN(()=>{BW.f[1].x=6},1600);const g=f.st,id=PZ.id,x=[f.x,f.z];P0.axes[0]=-1;RUN(()=>{},900);const y=[f.x,f.z],st=f.st;P0.axes[0]=0;return[g,id.slice(0,20),st,Math.hypot(y[0]-x[0],y[1]-x[1])]}")
        ok('a ghost with a held button does not take over',r[0]!='guard' and r[3]>1,r)
        r=E("()=>{PADS=[P0,P1];BT(P1,5,0);RUN(()=>{},500);BT(P1,2,1);RUN(()=>{},300);BT(P1,2,0);RUN(()=>{},500);return PZ.id}");ok('but a press on a second controller does',r.startswith('HID'),r)
        r=E("()=>{BT(P0,3,1);RUN(()=>{},300);BT(P0,3,0);RUN(()=>{},100);return PZ.id}");ok('and back again',r.startswith('Xbox'),r)
        r=E("()=>{const w=[];PADS=[P0,P1];PZ.ix=1;PZ.id=P1.id;for(let i=0;i<6;i++){BT(P1,3,1);RUN(()=>{},20);BT(P0,2,1);RUN(()=>{},200);w.push(PZ.id[0]);BT(P1,3,0);RUN(()=>{},20);BT(P0,2,0);RUN(()=>{},900)}return w.join('')}");ok('one controller shown twice becomes the sorted one and stays it',r=='XXXXXX',r)
    E(OVER)
    # the same controller, with a button that is down from the first moment and never comes up
    E("()=>{PADS=[];RUN(()=>{},200)}")
    if E(FIGHT,['h',1]):
        r=E("()=>{const f=BW.f[0];BT(P0,5,1);PADS=[P0];RUN(()=>{BW.f[1].x=6},2600);const a=f.st;P0.axes[1]=1;const z=[f.x,f.z];RUN(()=>{},800);P0.axes[1]=0;const d=Math.hypot(f.x-z[0],f.z-z[1]);BT(P0,5,0);RUN(()=>{},300);BT(P0,5,1);RUN(()=>{},400);const g=f.st;BT(P0,5,0);RUN(()=>{},200);return[a,d,g,f.st]}")
        ok('a button stuck since the start is let go of',r[0]!='guard' and r[1]>1,r);ok('and guards again once it really works',r[2]=='guard' and r[3]!='guard',r)
    E(OVER)
    # long fights, clumsy, much guard, everything on the pad
    LONG="""k=>{const r=makeRng('pl'+k),f0=BW.f[0];let until={},stuck=[],st='',since=0,t=0,n=0,log={};PADS=[P0];const B_=[2,2,2,3,3,1,0,5,5,5,7,4,6,15,13,12];
     RUN(ms=>{t=ms;if(!BW||BW.over||BW.ko)return;if(BW.pause)return;for(const i in until)if(ms>until[i]){BT(P0,+i,0);delete until[i]}if(r()<.14){const i=B_[Math.floor(r()*B_.length)];if(!(i in until)){BT(P0,i,1);until[i]=ms+60+r()*(i===5?1500:220)}}if(r()<.05){const a=r()*7,l=r()<.3?0:1;P0.axes[0]=Math.cos(a)*l;P0.axes[1]=Math.sin(a)*l}
      for(const s of[0,1]){const A=B.b.a(s);if(A.c.hp<maxHp(A.c)*.3&&r()<.02&&t<70000)A.c.hp=maxHp(A.c)}
      const f=BW.f[0],free=['idle','run'].includes(f.st),key=f.st+(BW.cine?':'+BW.cine.k:'')+(BWK.down.has('v')?':v':'');log[f.st]=(log[f.st]||0)+1;if(free||!!BWK.down.has('v')&&!!P0.buttons[5].pressed){since=ms}if(ms-since>(BW.cine?14000:4000)){stuck.push([key,Math.round(ms),Object.keys(PZ.keys).join(),PZ.ctx,mode]);since=ms}
      if(BWK.down.has('v')&&!P0.buttons[5].pressed&&!PZ.keys.v){n++;if(n===20)stuck.push(['guard held by nobody',Math.round(ms)])}else n=0},90000);for(let i=0;i<17;i++)BT(P0,i,0);P0.axes=[0,0,0,0];return[stuck,log,Math.round(t)]}"""
    b.close()
    for k in range(N):
        b,pg=start(p,320,200);pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;E("()=>{S.timing='normal'}");E(SET)
        if not E(FIGHT,[k,1+k%3]):ok('fight %d starts'%k,0);continue
        r=E(LONG,k);ok('long fight %d never locks'%k,not r[0],r)
        ok('  and it was a fight',sum(r[1].values())>60,sum(r[1].values()));b.close()
    ok('no errors',not er,er[:3])
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
