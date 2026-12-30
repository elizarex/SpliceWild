"""Deathblow: openings, Hold and the last string, for you and for them.  python3 tests/bloodrush.py
First the rules without the picture, then the same on the screen with the keyboard and a controller."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=0
def ok(v,n,i=''):
    global bad;bad+=not v;print('PASS' if v else 'FAIL',n,i,flush=True)
RULES=r"""()=>{const out=[],ok=(v,n,i)=>out.push([!!v,n,i===undefined?'':JSON.stringify(i)]);
const mv=['Rubble Roll','Cold Snap','Faultline','Glacier Crush'],mk=(i,l=30)=>{const c=spawn(SP[i],l,makeRng('br'+i));c.tr=[];c.w=null;c.mv=mv.map(n=>({...baseMove(n),acc:100}));c.hp=maxHp(c);return c};
const mkB=(o={},n=1)=>{const b=new Battle([mk(20),mk(33)].slice(0,n),[mk(58),mk(71)].slice(0,n),{bm:'death',trainer:1,foeName:'R',species:SP,rng:makeRng('fix'),...o});b.brRng=()=>.99;return b};
const run=(b,p,keys='',def={k:0,block:2})=>{let i=0;const asks=[];const g=b.turnOf(p);let q=g.next();while(!q.done){const v=q.value;let r;if(v.kind==='chain'){asks.push({...v});const k=keys[i++];r={k:k==='v'?'hold':k||'end'}}else r=v.kind==='def'?def:v.kind==='qtBreak'?{break:false}:specAct(v,.9);q=g.next(r)}return{asks,ev:b.flush()}};
const L=dbList(mk(20)),str=L.map(d=>d.s),z=L.find(d=>/^z+c$/.test(d.s)),x=L.find(d=>/^x+c$/.test(d.s));ok(z&&x,'the fixture has a light and a medium string',str);
/* openings */
{let b=mkB();b.a(1).brG={cov:'x',open:'z'};b.dbReset(0);const a0=b.a(0).ap,r=run(b,{a:'chain'},z.s);const B1=r.ev.filter(e=>e.k==='blow');ok(B1[0].ap===a0&&B1[0].mark==='back','an open key gives its AP back',[a0,B1.map(e=>e.ap)]);ok(B1.filter(e=>e.mark==='back').length<=2,'twice a turn at the most',B1.map(e=>e.mark));
 ok(brMarks((b=mkB(),b.a(1).brG={cov:'x',open:'z'},b),z.s)>1&&brMarks(b,x.s)<1,'open strings are worth more, covered ones less',[brMarks(b,z.s),brMarks(b,x.s)]);
 const hit=(g,s)=>{const b=mkB();b.a(1).brG=g;const h=b.a(1).c.hp;b.raw=()=>({d:20,x:1});const e=run(b,{a:'chain'},s).ev.find(e=>e.k==='hp'&&e.side===1&&e.why==='hit');return -e.amt};ok(hit({cov:'x',open:'z'},z.s)>hit({cov:'z',open:'x'},z.s),'and the damage says so',[hit({cov:'x',open:'z'},z.s),hit({cov:'z',open:'x'},z.s)]);
 b=mkB();run(b,{a:'chain'},z.s);ok(b.a(1).brG.cov==='z'&&b.a(1).brG.open==='x','a trainer covers what you leaned on',b.a(1).brG);run(b,{a:'chain'},x.s);ok(b.a(1).brG.cov==='x'&&b.a(1).brG.open==='z','and changes when you change',b.a(1).brG);
 b=mkB({trainer:0});ok(brRead(b).cov&&brRead(b).open&&brRead(b).cov!==brRead(b).open,'a wild one guesses',brRead(b))}
/* Hold, yours */
{let b=mkB();b.a(0).rs=10;const h=z.s.slice(0,-1),r=run(b,{a:'chain'},h+'v');ok(b.a(0).brH===h,'V keeps the string',b.a(0).brH);ok(!r.ev.some(e=>e.k==='deathblow'&&!e.side),'and nothing is let go yet');const rs=b.a(0).rs;ok(r.ev.find(e=>e.k==='brHold'),'it is announced');
 ok(b.a(1).brG.cov==='c','a trainer covers the key that you need',b.a(1).brG);
 const q=run(b,{a:'chain'},'c'+x.s);const D=q.ev.filter(e=>e.k==='deathblow'&&!e.side);ok(q.asks[0].seq===h&&q.asks[0].held,'next turn starts where you left off',q.asks[0]);ok(D[0].held&&D[0].m.n===z.m.n,'the held deathblow comes out',D.map(e=>e.m.n));ok(D.length===2,'and runs on into another',D.map(e=>e.m.n));ok(q.ev.some(e=>e.k==='ap'&&e.pour===6),'with 6 AP out of the reserve');
 b=mkB({smart:1});b.a(1).en=9;run(b,{a:'chain'},'zv');const w=run(b,{a:'chain'},z.s.slice(1));ok(!w.ev.some(e=>e.k==='qtPush')&&w.ev.some(e=>e.k==='deathblow'&&!e.side),'nobody breaks a held string');
 b=mkB({smart:1});b.a(1).en=9;ok(brCuts(b),'Break ready can be read off the plate');ok(run(b,{a:'chain'},z.s).ev.some(e=>e.k==='qtPush'),'and it is true');
 b=mkB();run(b,{a:'chain'},'zv',{k:1,block:0});const lost=b.a(0).brH==='';ok(lost,'a clean hit shakes it loose');b=mkB();run(b,{a:'chain'},'zv',{k:0,block:2});ok(b.a(0).brH==='z','a dodge keeps it');
 b=mkB();run(b,{a:'chain'},'zv');run(b,{a:'chain'},'');ok(b.a(0).brH==='z','starting and stopping does not drop it');b=mkB({},2);run(b,{a:'chain'},'zv');b.swap(0,1);b.swap(0,0);ok(!b.a(0).brH,'changing fighters does');
 b=mkB();b.a(0).brH='';ok(run(b,{a:'chain'},'v').asks.length===2&&!b.a(0).brH,'there is nothing to hold before the first key')}
/* Hold, theirs */
{const wind=()=>{const b=mkB();b.turn=3;b.brRng=()=>0;const r=run(b,{a:'guard'});b.brRng=()=>.99;return[b,r]};let[b,r]=wind();ok(b.a(1).brW&&r.ev.some(e=>e.k==='brHold'&&e.side===1)&&!r.ev.some(e=>e.k==='attack'&&e.side===1),'they hold a blow for a turn, and say so',b.a(1).brW&&b.a(1).brW.m.n);
 const n=b.a(1).brW.m.n,q=run(b,{a:'guard'},'',{k:1,block:0});ok(q.ev.some(e=>e.k==='attack'&&e.side===1&&e.m.n===n)&&!b.a(1).brW,'then that very blow comes');
 const dm=f=>{const b=mkB();b.turn=3;b.raw=(A,D,m)=>({d:10*(1+(A.focus||0)/100),x:1});if(f){b.a(1).brW={i:2,m:b.a(1).c.mv[2]};b.a(1).focus=75}else b.a(1).c.mv=[b.a(1).c.mv[2]];b.a(1).en=10;for(const m of b.a(1).c.mv)m.acc=100;return-run(b,{a:'chain'},'',{k:1,block:0}).ev.find(e=>e.k==='hp'&&!e.side).amt};ok(dm(1)>dm(0),'and it is harder than usual',[dm(1),dm(0)]);
 [b]=wind();b.a(1).brG={cov:'z',open:'x'};let s=run(b,{a:'chain'},x.s);ok(s.ev.some(e=>e.k==='brShake'&&e.side===1),'a deathblow with the open key shakes it loose');[b]=wind();b.a(1).brG={cov:'z',open:'x'};s=run(b,{a:'chain'},z.s);ok(!s.ev.some(e=>e.k==='brShake'),'one without does not')}
/* the last string */
{let b=mkB();const A=b.a(0);A.rs=14;ok(!brLastOn(b,0),'no last string while you are well');A.c.hp=Math.floor(maxHp(A.c)*.3);ok(brLastOn(b,0),'it is there when you are nearly beaten');const r=run(b,{a:'chain'},'cxz'),d=r.ev.find(e=>e.k==='deathblow'&&!e.side);ok(d&&d.last&&d.m.p===160,'C X Z sets it off, and the reserve feeds it',d&&d.m.p);ok(A.rs<14,'the reserve is gone',A.rs);A.c.hp=5;ok(!brLastOn(b,0),'once a fight');
 b=mkB();b.a(0).c.lv=5;b.a(0).c.hp=1;b.dbReset(0);ok(b.a(0).ap>=6,'there is always AP enough for it',b.a(0).ap);
 b=mkB();const F=b.a(1);F.c.hp=Math.floor(maxHp(F.c)*.3);let q=run(b,{a:'guard'});ok(q.ev.some(e=>e.k==='brLast')&&F.brW&&F.brW.last,'a trainer says that it is down to its last string');const n=F.brW.m.n;q=run(b,{a:'guard'});ok(q.ev.some(e=>e.k==='attack'&&e.side===1&&e.m.n===n),'and uses it the turn after');q=run(b,{a:'guard'});ok(!q.ev.some(e=>e.k==='brLast'),'once a fight as well')}
/* everybody else */
{const f=bm=>{const b=new Battle([mk(20)],[mk(58)],{bm,trainer:1,smart:1,foeName:'R',species:SP,rng:makeRng('same')});b.a(1).c.hp=9;let n=0;for(let i=0;i<4&&!b.over;i++){const g=b.turnOf({a:'move',i:0});let q=g.next();while(!q.done)q=g.next(q.value.kind==='qtBreak'?{break:false}:{hits:3,n:3,perfect:1,k:1,block:0});}return b.flush().some(e=>/^br/.test(e.k))||!!b.a(1).brG||!!b.a(1).brW};ok(!f('classic'),'Classic never sees any of it')}
{const d=JSON.parse(JSON.stringify(S));d.cx={tip:{brHold:1,nonsense:1}};const c=cleanSave(d);ok(c.cx.tip.brHold&&!c.cx.tip.nonsense,'only the tips are remembered');delete d.cx;ok(cleanSave(d),'a save without them loads')}
return out}"""
FIGHT="""()=>{S.text='instant';S.bmode='death';S.timing='normal';S.fast=true;const mk=(i,l)=>{const c=spawn(SP[i],l,makeRng('ui'+i));c.tr=[];c.w=null;c.mv=['Rubble Roll','Cold Snap','Faultline','Glacier Crush'].map(baseMove);c.hp=maxHp(c);return c};S.party=[mk(20,30),mk(33,30)];startBattle(S.party,[mk(58,30)],{trainer:1,foeName:'Rook'});0}"""
CUT="""()=>[...document.querySelectorAll('#acts button,#acts .dbr,#acts .apb,#brtray,#plate1 .brs>*,#line')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().left<0||e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().bottom>innerHeight||e.getBoundingClientRect().top<0)).map(e=>[e.className,e.textContent.slice(0,40),e.scrollWidth,e.clientWidth])"""
ASK="()=>!!dbAsk"
def ui(p):
    for W,H in((1280,720),(1920,1080)):
        b,pg=start(p,W,H);E=pg.evaluate;errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));wait=lambda:pg.wait_for_function('()=>B&&B.wait',timeout=90000);ask=lambda:pg.wait_for_function(ASK,timeout=60000)
        E(FIGHT);wait();E("()=>{B.b.brRng=()=>.99;const b=B.b,A=b.a(0);A.rs=28;A.sp=100;A.c.hp=Math.floor(maxHp(A.c)*.3);b.a(1).brG={cov:'z',open:'x'};b.a(1).brW={i:2,m:b.a(1).c.mv[2]};A.brH='x';menuBack();0}");pg.wait_for_timeout(500)
        r=E(CUT);ok(not r,f'{W}: nothing is cut off in the fullest menu',r);ok(E("()=>$('battle').dataset.bropen==='x'&&/Open/.test($('plate1').textContent)&&/Holding/.test($('plate1').textContent)&&/holding/.test($('line').textContent)&&!!document.querySelector('.brlast')"),f'{W}: open key, their hold and the last string can be read')
        E("()=>{document.querySelector('#acts .dbgo').click();0}");pg.wait_for_timeout(200);r=E(CUT);ok(not r,f'{W}: nothing is cut off in the line-up',r)
        E("()=>{const b=B.b;b.a(0).c.hp=maxHp(b.a(0).c);b.a(1).brW=null;b.a(0).brH='';b.a(0).rs=0;menuBack();0}");pg.wait_for_timeout(200)
        pg.keyboard.press('x');ask();pg.wait_for_timeout(80);r=E(CUT);ok(not r,f'{W}: nothing is cut off while typing',r);ok(E("()=>!$('brtray').hidden&&$('brtray').querySelectorAll('.in').length===1&&$('brtray').querySelectorAll('.to').length>=1"),f'{W}: the string stands in the middle with what is missing')
        if W==1280:pg.keyboard.press('v')
        else:E("()=>{gpPadUse();pzHit('v');0}")
        pg.wait_for_function("()=>B.b.a(0).brH==='x'",timeout=20000);ok(True,f'{W}: V holds it')
        for i in range(400):
            if E("()=>!B||B.wait"):break
            E("()=>{if(defAsk&&defAsk.want!=='?')defAsk.hit(defAsk.want,bpNow())}");pg.wait_for_timeout(60)
        E("()=>{B.b.a(0).brH='x';B.b.a(0).rs=9;B.b.a(1).c.hp=maxHp(B.b.a(1).c);menuBack();0}");pg.wait_for_timeout(100)
        ok(E("()=>!$('brtray').hidden&&/Held/.test($('brtray').textContent)"),f'{W}: the menu shows what is held')
        pg.keyboard.press('c');pg.wait_for_function("()=>dbAsk&&!B.brSeq",timeout=60000);ok(E("()=>document.querySelectorAll('.apb>.on').length>=6"),f'{W}: the held deathblow went out and the bar is full again');r=E(CUT);ok(not r,f'{W}: nothing is cut off on the run',r);pg.keyboard.press('Enter')
        ok(not errs,f'{W}: no errors',errs[:2]);b.close()
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=start(p)
        for v,n,i in pg.evaluate(RULES):ok(v,n,i)
        b.close();ui(p)
    print('FAILED' if bad else 'ALL GOOD',bad);sys.exit(bad)
