"""Classic's three rules, for you and for them, then the menu with keys and with a pretend controller.
   python3 tests/clash.py [folder for pictures]   |   python3 tests/clash.py sim [fights]   (ROOT=another copy of the game to compare)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,x if x!='' else '')
    if not v:bad.append(n)
RULES=r"""()=>{
 const out=[],T=(n,v,x)=>out.push([n,!!v,x===undefined?'':JSON.stringify(x)]),mv=(n,p,c,fx=[],t=['Normie'])=>({n,p,c,t,fx,acc:100,d:'slam'});
 const Q=mv('Tap',40,3),M=mv('Hit',60,4),H=mv('Wallop',90,5),U=mv('Puff up',0,3,[['atkUp',1]]),GUARD={a:'guard'};
 const fight=(o={},k=1)=>{const team=a=>Array.from({length:k},(_,i)=>{const c={...spawn(SP[a+i*7],30,makeRng('cl'+a+i)),tr:[],w:null,love:0};c.mv=[Q,M,H,U].map(m=>({...m,fx:m.fx.slice(),t:m.t.slice()}));c.hp=maxHp(c);return c});
   const b=new Battle(team(20),team(41),{bm:'classic',foeName:'T',species:SP,rng:makeRng('dice'),...o,...(o.tf?{tf:tfClean({style:o.tf})}:{})});b.turn=1;for(const s of[0,1])for(const a of b.s[s].team)a.en=8;return b};
 /* the other side does exactly this */
 const plan=(b,x)=>{const m=x.a==='move'?b.a(1).c.mv[x.i]:null;b.clPl={t:b.turn,A:b.a(1),D:b.a(0),x,m,k:x.a==='guard'?'guard':clKind(m),tf:false}};
 const full={atk:{hits:3,n:3,perfect:1},sup:{hits:2,n:2,perfect:1},def:{block:0,k:1},cxfol:{k:'z'},qtBreak:{break:false}};
 const turn=(b,p,x,ans={})=>{if(x)plan(b,x);const g=b.turnOf(p);let r=g.next();while(!r.done)r=g.next({...full,...ans}[r.value.kind]);return b.flush()};
 const order=e=>e.filter(q=>q.k==='attack').map(q=>q.side).join(''),lost=(e,s)=>-e.filter(q=>q.k==='hp'&&q.side===s&&q.amt<0&&q.why==='hit').reduce((a,q)=>a+q.amt,0),has_=(e,k,s)=>e.some(q=>q.k===k&&q.side===s);
 const mine=i=>({a:'move',i});
 /* order */
 for(const s of[0,1]){const w=s?'they':'you',go=(a,z,ans)=>{const b=fight();b.a(1-s).c.hp=maxHp(b.a(1-s).c);return[b,s?turn(b,mine(z),mine(a),ans):turn(b,mine(a),mine(z),ans)]};
   let[b,e]=go(0,2);T(w+' quick goes before heavy',order(e)===(s?'10':'01'),order(e));T(w+' quick spoils heavy',has_(e,'clCut',s));const soft=lost(e,s);
   [b,e]=go(1,2);T(w+' plain hit does not spoil',!has_(e,'clCut',s)&&soft<lost(e,s)*.85,[soft,lost(e,s)]);
   [b,e]=go(0,3);T(w+' quick stops a set-up',has_(e,'clFizz',1-s)&&b.a(1-s).st.atk===0);[b,e]=go(1,3);T(w+' plain hit does not stop it',!has_(e,'clFizz',1-s));
   const miss=s?{def:{block:2}}:{atk:{hits:2,n:3,perfect:0}};[b,e]=go(0,3,miss);T(w+' only a clean one counts',!has_(e,'clFizz',1-s));
   /* guard */
   const hold=i=>{const b=fight();return[b,s?turn(b,mine(i),GUARD):turn(b,GUARD,mine(i))]};[b,e]=hold(2);const A=b.a(1-s);T(w+' guard holds a heavy',has_(e,'clHold',s)&&A.qtOpen>=b.turn+1&&A.gt>40,[A.qtOpen,Math.round(A.gt)]);const h=lost(e,s);[b,e]=hold(1);T(w+' guard on a plain hit is the old one',!has_(e,'clHold',s)&&h<lost(e,s)*.8,[h,lost(e,s)])}
 /* borrow */
 for(const s of[0,1]){const w=s?'they':'you',x={a:'move',i:2,owe:1},go=(b,y)=>s?turn(b,GUARD,y):turn(b,y,{a:'move',i:0});let b=fight();b.a(s).en=3;let e=go(b,x),a=b.a(s);T(w+' borrow 2 and hit',has_(e,'clOwe',s)&&has_(e,'attack',s)&&a.en===1,a.en);T(w+' guard is down next turn',clDown(b,a)&&!clCanOwe(b,a));
   const f=fight();f.a(s).en=3;f.a(s).qtCrush=9;e=go(f,x);T(w+' no loan without a guard',!has_(e,'clOwe',s)&&!has_(e,'attack',s));const g=fight();g.a(s).en=1;e=go(g,x);T(w+' four is too much',!has_(e,'clOwe',s));
   e=turn(b,s?{a:'move',i:0}:GUARD,s?GUARD:{a:'move',i:0});b=null}
 /* splice */
 for(const s of[0,1])for(const tf of[null,'tag','strikers']){const w=(s?'they':'you')+' splice '+(tf||'plain'),b=fight(tf?{tf}:{trainer:1},2);b.a(s).c.g.type=['Normie','Normie'];b.s[s].team[1].c.g.type=['Fire','Fire'];const calls=b.s[s].tfCalls,raw=b.raw(b.a(s),b.a(1-s),clFuse(b,s,H,1));
   if(s)plan(b,{a:'move',i:2,sp:1});else b.s[0].clSp=1;b.turn=3;if(b.clPl)b.clPl.t=3;const e=turn(b,s?GUARD:mine(2),null),at=e.find(q=>q.k==='attack'&&q.side===s);
   T(w,has_(e,'clSplice',s)&&at&&at.m.t[0]==='Fire'&&at.m.fx.some(f=>f[0]==='burn'),at&&at.m.t);T(w+' is paid for',tf==='strikers'?b.s[s].tfCalls===calls-1:b.s[s].ac===3,[b.s[s].ac,b.s[s].tfCalls]);T(w+' leaves the move alone',b.a(s).c.mv[2].t.join()==='Normie'&&!b.a(s).c.mv[2].cl&&!b.a(s).c.mv[2].fx.length);T(w+' once',b.s[s].clSp==null)}
 /* the word is true */
 {let n=0,bad=0;const pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),K={};for(let i=0;i<150;i++){const r=makeRng('true'+i),t=r.shuffle(pool).slice(0,4).map(q=>spawn(q,20,r)),tf=i%3?null:tfClean({style:i%2?'tag':'strikers'}),b=new Battle(t.slice(0,2),t.slice(2),{bm:'classic',trainer:1,smart:i%2,foeName:'T',species:SP,rng:r,tf});let k=0;
   while(!b.over&&k++<60){const q=b.clPlan(),D=b.a(1),p=b.ai(0),t0=b.turn;if(b.clPlan()!==q)bad++;const g=b.turnOf(p);let v=g.next();while(!v.done)v=g.next(specAct(v.value,.6));const e=b.flush(),D1=b.a(1);if(b.needSwap&&!b.over){b.swap(0,b.s[0].team.findIndex(z=>z.c.hp>0),true);b.needSwap=false;b.flush()}if(b.turn===t0)continue;K[q.k]=(K[q.k]||0)+1;n++;
     const at=e.find(z=>z.k==='attack'&&z.side===1&&!z.boom),gd=e.some(z=>z.k==='guard'&&z.side===1),as=e.some(z=>z.k==='cxAssist'&&z.side===1);if(q.k==='guard'?!gd&&D.c.hp>0&&!b.over&&b.a(1)===D:at&&!q.tf&&at.m.n!==q.m?.n&&D===b.a(1))bad++}}
  T('the word is always true',!bad&&n>400,[n,bad,K]);T('they use every kind',['quick','hit','heavy','setup','guard'].every(k=>K[k]>5))}
 /* and nowhere else */
 for(const o of[{bm:'death'},{spectate:1}]){const b=fight(o);b.a(0).en=3;T('nothing of it in '+JSON.stringify(o),b.clPlan()===null&&b.clPace(0,mine(0))===0&&!clCanSp(b,0))}
 return out}"""
SIM=r"""n=>{const pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),random=Math.random,out=[],on=!!CXP.clPlan;
 const KINDS=[['wild 1v1',1,1,{}],['trainer 2v2',2,2,{trainer:1,foeName:'R'}],['smart 3v3',3,3,{trainer:1,smart:1,foeName:'R'}],['tag 2v2',2,2,{trainer:1,foeName:'R',tf:1}]];
 const acts={'computer':b=>b.ai(0),'strongest':b=>{const A=b.a(0),D=b.a(1);let v=0,p={a:'guard'};A.c.mv.forEach((m,i)=>{if(costOf(A,m)<=A.en){const d=b.raw(A,D,m).d;if(d>v){v=d;p={a:'move',i}}}});return p}};
 /* the computer, plus the three sentences from the help */
 if(on)acts.attentive=b=>{const p=b.ai(0);if(p.a!=='move'&&p.a!=='guard'||p.i<0)return p;const A=b.a(0),D=b.a(1),q=b.clPlan(),k=q?q.k:'hit',M=A.c.mv,sp=clCanSp(b,0)?ixBench(b,0):[];let v=0,o=null,qv=0,qo=null;
  M.forEach((m,i)=>{const n=costOf(A,m)-A.en;if(!m.p||n>3||n>0&&!clCanOwe(b,A))return;for(const j of[null,...sp]){const d=b.raw(A,D,j==null?m:clFuse(b,0,m,j)).d*.95*(k==='guard'&&!clPierce(A,m)?.45:1),x={a:'move',i,...(n>0?{owe:1}:{}),...(j!=null?{sp:j}:{})};if(n>0&&d<D.c.hp)continue;if(d*(j!=null?.93:1)>v){v=d;o=x}if(clKind(m)==='quick'&&d>qv){qv=d;qo=x}}});
  const inc=q&&q.m&&q.m.p?b.raw(D,A,q.m).d*q.m.acc/100*.85:0;if(o&&v>=D.c.hp)return qv>=D.c.hp?qo:o;if(k==='heavy'&&!clDown(b,A)&&(inc>maxHp(A.c)*.22||inc>=A.c.hp))return{a:'guard'};if(/setup|heavy/.test(k)&&qo&&qv>v*.55)return qo;
  if(k==='guard'){const j=M.findIndex(m=>!m.p&&costOf(A,m)<=A.en&&m.fx.some(f=>f[0].endsWith('Up')&&A.st[f[0].slice(0,3)]<1||f[0]==='heal'&&A.c.hp<maxHp(A.c)*.7));if(j>=0)return{a:'move',i:j};if(A.en<7)return{a:'guard'}}if(p.a==='move'&&o&&(M[p.i].p||k==='quick'))return o;return p};
 try{for(const pol in acts)for(const[name,a,e,o]of KINDS){let win=0,turns=0;for(let s=0;s<n;s++){const rng=makeRng('clash/'+name+s);Math.random=makeRng('btn/'+name+s);const lv=6+(s%5)*7,M=rng.shuffle(pool).slice(0,a+e).map(q=>spawn(q,lv,rng)),b=new Battle(M.slice(0,a),M.slice(a),{...o,bm:'classic',species:SP,rng,...(o.tf?{tf:Object.freeze(tfClean({style:'tag'}))}:{})});let t=0;
   while(!b.over&&t++<150){if(on)b.clPlan();const g=b.turnOf(acts[pol](b));let r=g.next(),j=0;while(!r.done&&j++<200)r=g.next(specAct(r.value,.65));b.flush();if(b.needSwap&&!b.over){b.swap(0,b.s[0].team.findIndex(q=>q.c.hp>0),true);b.needSwap=false;b.flush()}}win+=b.over==='win';turns+=b.turn}out.push([pol,name,+(100*win/n).toFixed(1),+(turns/n).toFixed(2)])}}finally{Math.random=random}return out}"""
GO="([a,e,lv,o,na,ne])=>{const r=makeRng('q'+a+e),A=[],F=[];for(let i=0;i<na;i++)A.push(spawn(SP[a+i*7],lv,r));for(let i=0;i<ne;i++)F.push(spawn(SP[e+i*9],lv,r));mode='talk';startBattle(A,F,{biome:'meadow',...o});0}"
UP="()=>B&&B.wait&&document.querySelector('#acts .mv')"
CUT="""()=>{const out=[];for(const e of document.querySelectorAll('#acts button *,#line,#hktip,#cltell *,.plate .tag,.plate .ty')){if(!e.offsetParent||!e.textContent.trim()||e.childElementCount)continue;const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),z=(e.closest('button')||e).getBoundingClientRect();if(q.right>z.right+1.5||q.bottom>z.bottom+2||q.left<-1||q.right>innerWidth||q.bottom>innerHeight)out.push(e.textContent.slice(0,40))}return out}"""
def main():
  out=sys.argv[1] if len(sys.argv)>1 else ''
  with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    if out=='sim':
        for r in E(SIM,int(sys.argv[2]) if len(sys.argv)>2 else 200):print('%-10s %-12s win %5.1f%%  turns %5.2f'%tuple(r))
        b.close();return
    shot=lambda n:out and pg.screenshot(path=f'{out}/{n}.png')
    for n,v,x in E(RULES):ok(n,v,x)
    d=E("()=>{const s=JSON.parse(JSON.stringify(S));const a=cleanSave(JSON.parse(JSON.stringify(s)));delete s.cx;const o=cleanSave(s);const c=cleanSave({...JSON.parse(JSON.stringify(S)),cx:{tip:{clTell:1,rubbish:1}}});return[!!a.party.length,!!o.party.length,c.cx.tip]}");ok('saves load, tips are kept',d[0] and d[1] and d[2]=={'clTell':1},d)
    # the menu, by hand
    E("()=>{S.bmode='classic';S.fast=true;S.timing='auto'}");E(GO,[20,41,14,{'trainer':1,'foeName':'Bruno'},3,2]);pg.wait_for_function(UP,timeout=90000);pg.wait_for_timeout(600)
    ok('the word is up on the first turn',E("()=>!clEl.hidden&&+clEl.style.opacity===1&&!!clEl.textContent"),E("()=>clEl.textContent"));ok('guard points on both plates',E("()=>document.querySelectorAll('.cl-g i').length")==6)
    w=E("()=>clEl.dataset.k");pg.keyboard.press('ArrowDown');pg.wait_for_timeout(80);ok('the lit attack shows its bite',E("()=>!!document.querySelector('.cl-pv')&&/About/.test($('hktip').textContent)"),E("()=>$('hktip').textContent"));shot('tell')
    pg.keyboard.press('c');pg.wait_for_timeout(250);ok('C splices',E("()=>B.b.s[0].clSp!=null&&!!document.querySelector('.cl-sp')"),E("()=>$('line').textContent"));shot('splice');ok('and the word stays the same',E("()=>clEl.dataset.k")==w)
    pg.keyboard.press('c');pg.wait_for_timeout(150);pg.keyboard.press('c');pg.wait_for_timeout(150);ok('twice more lets go',E("()=>B.b.s[0].clSp==null&&!document.querySelector('.cl-sp')"))
    E("()=>{const b=B.b,A=b.a(0),L=[...BASE_MOVES].sort((x,y)=>y.n.length-x.n.length);A.c.mv=[L[0],L.find(m=>m.t.length>1&&m.p)||L[1],BASE_MOVES.find(m=>m.c===5&&m.p),L.find(m=>!m.p)].map(cloneMove);A.en=2;A.sp=100;A.status='shock';A.st={atk:2,def:-1,spd:1};A.c.nick='Professor Wobble';plates();b.clPl=null;menuBack()}")
    for W,H in((1280,720),(1920,1080)):pg.set_viewport_size({'width':W,'height':H});pg.wait_for_timeout(700);c=E(CUT);ok(f'nothing cut off at {W}x{H}',not c,c);shot(f'long_{H}')
    pg.set_viewport_size({'width':1280,'height':720});ok('short of energy is not greyed out',E("()=>[...document.querySelectorAll('.cl-owe')].length")>=2)
    t=E("()=>B.b.turn");pg.keyboard.press('3');pg.wait_for_function("t=>B.b.turn>t",arg=t,timeout=9000);pg.wait_for_function("()=>B&&B.wait",timeout=120000);pg.wait_for_timeout(500);ok('the loan went through',E("()=>B.b.clLast[0].w==='heavy'&&clDown(B.b,B.b.a(0))"));ok('Guard says Rest',E("()=>[...document.querySelectorAll('.cmds button')].some(b=>/^Rest/.test(b.textContent))"));shot('loan')
    # a pretend controller
    E("()=>{window.GP_TEST=1;window.FP={id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[FP]}");pg.wait_for_timeout(300)
    def tap(i):
        E("i=>{FP.buttons[i]={pressed:true,value:1};FP.timestamp++}",i);pg.wait_for_timeout(150);E("i=>{FP.buttons[i]={pressed:false,value:0};FP.timestamp++}",i);pg.wait_for_timeout(200)
    E("()=>{B.b.s[0].ac=0;B.b.a(0).sp=0;menuBack()}");pg.wait_for_timeout(400)
    way=[]
    for i in range(9):
        c=E("()=>document.querySelector('#acts .cur')?.textContent||''")
        way.append(c[:12])
        if c.startswith('Splice'):break
        tap(15 if c.startswith('Striker') else 13)
    tap(0);ok('the controller reaches Splice and presses it',E("()=>B.b.s[0].clSp!=null"),way)
    ok('the guide has it',E("()=>{const t=cxGuide().textContent;return/Borrow/.test(t)&&/Splice/.test(t)&&!/[\\u2013\\u2014]/.test(t)}"))
    E("()=>bpPause()");pg.wait_for_timeout(300);E("()=>bpMenu('help')");pg.wait_for_timeout(300);ok('and so has the pause menu',E("()=>/Borrow and splice/.test(document.querySelector('.bp-help').textContent)"));shot('help');E("()=>bpResume()")
    # not in the other modes
    ok('no page errors',not er,er);b.close()
  print('FAILED '+', '.join(bad) if bad else 'ALL PASS');sys.exit(bool(bad))
main()
