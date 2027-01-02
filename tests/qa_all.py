import os
"""One quick regression for the whole game.  python3 qa_all.py [game folder] [section ...]
Sections: opening bonds dread forms ring bad good old.  Prints PASS, FAIL or SKIP (a feature that is not there yet); exit code is the number of FAILs."""
import sys,time,json
from pathlib import Path
from playwright.sync_api import Error as BrowserError
from playwright.sync_api import sync_playwright
from cbase import R
a=sys.argv[1:];ROOT=a.pop(0) if a and '/' in a[0] else os.path.dirname(os.path.dirname(os.path.abspath(__file__)));ONLY=set(a);T0=time.time();LIMIT=int(os.environ.get("LIMIT","900"))
bad=0;cur=[''];counts={}
if ONLY-set('opening bonds dread forms ring bad good old'.split()):sys.exit('UNKNOWN section')
def launch(p,**kw):
    return p.chromium.launch(channel=os.getenv('QA_BROWSER') or None, **kw)

def out(k,name,info=''):
    global bad;k='INCOMPLETE' if k=='SKIP' else k;counts[k]=counts.get(k,0)+1;bad+=k!='PASS';print(f'{k} [{time.time()-T0:3.0f}s] {cur[0]}: {name}',str(info)[:600] if info!='' else '',flush=True)
def check(ok,name,info=''):out('PASS' if ok else 'FAIL',name,info);return ok
class Game:
    def __init__(s,p,skip=True,W=960,H=600,save=None):
        s.b=launch(p,args=['--autoplay-policy=no-user-gesture-required']);s.pg=pg=s.b.new_context(viewport={'width':W,'height':H}).new_page();pg.route('**/three.min.js',R);pg.route('**fonts.g*/**',lambda r:r.abort());s.errs=[]
        pg.add_init_script('window.GFX_LOW=1;window.SKIP_INTRO='+('1' if skip else '0'))
        pg.on('pageerror',lambda e:s.errs.append(str(e)[:200]+' '+' '.join(str(getattr(e,'stack','')).split())[:300]));pg.on('console',lambda m:s.errs.append('console: '+m.text[:250]) if m.type=='error' and 'ERR_' not in m.text else None)
        pg.goto(Path(ROOT,'index.html').resolve().as_uri());pg.wait_for_timeout(500);s.E=pg.evaluate
        if save:s.E('j=>localStorage.setItem(KEY,j)',save);s.cont()
        else:pg.fill('#seed','demo');pg.click('#btnNew')
    def cont(s):
        s.pg.reload();s.pg.wait_for_timeout(500);s.pg.click('#btnContinue');s.pg.wait_for_function("()=>mode==='world'||!$('talk').hidden",timeout=20000);s.quick()
    def quick(s):s.E("()=>{S.text='instant';S.timing='auto';S.fast=true;0}")
    def drive(s,stop,pick=0,lim=60,win=True):
        """play on: talk, choose, fight, skip films, until stop is true"""
        t=time.time()
        while time.time()-t<lim and time.time()-T0<LIMIT:
            s.pg.wait_for_timeout(50)
            if s.pg.is_visible('.pick') and s.E("()=>!!S&&!S.party.length"):s.pg.click('.pick >> nth=1');continue
            if s.E("()=>typeof ccPending!=='undefined'&&!!ccPending"):s.pg.fill('#cc-name','Robin');s.pg.click('.cc-done');s.films=getattr(s,'films',0);continue
            r=s.E("""([k,win])=>{const v=$('talk');if(!v.hidden){const q=[...document.querySelectorAll('#choices button')];q.length?q[Math.min(k,q.length-1)].click():v.click();return 1}
              if(mode==='battle'&&B&&B.b){if(!B.b.over){if(win)B.b.s[1].team.forEach(t=>t.c.hp=Math.min(t.c.hp,1));const q=[...document.querySelectorAll('#acts button')].filter(x=>!x.disabled&&x.offsetParent);if(q.length)q[0].click()}return 1}
              if(film&&film.skip!=null)return 2;return 0}""",[pick,win])
            if r==2:s.films=getattr(s,'films',0)+1;s.pg.keyboard.press('Escape')
            if r!=1 and s.E(stop):return True
        return False
    def where(s):return s.E("()=>[mode,!!film,$('sheet').hidden?'':$('ptitle').textContent,$('talk').hidden?'':$('said').textContent,room&&room.n]")
    def team(s):s.quick();s.E("()=>{S.party=[0,1,2].map(i=>spawn(SP[20+i],50));S.goals.x=1;hud();0}")
    def clean(s,name='no errors'):
        check(not s.errs,name,s.errs[:3] if s.errs else '');s.errs.clear()
    def close(s):s.b.close()
    def ribbons(s,n):s.E("n=>{rib().won={};W.towns.slice(0,n).forEach(t=>rib().won[t.id]=1);S.omen=0;dreadK=dread();if(typeof thinOut==='function')thinOut();hud();0}",n)
FREE="()=>mode==='world'&&!!S&&!film&&$('talk').hidden"
SIG="()=>JSON.stringify([S.x,S.y,S.coins,S.party.map(c=>[nameOf(c),c.lv,c.hp,c.scars||0,c.love||0]),S.box.length,S.rib,S.end||0,S.bad||0,S.bond||0,S.verses||0,S.made,S.got,S.bag])"
def reload(g,name):
    g.E("()=>{if(room)closeRoom();save(true)}");x=g.E(SIG);g.cont();g.pg.wait_for_timeout(300);y=g.E(SIG)
    d=next((i for i,(p,q) in enumerate(zip(x,y)) if p!=q),None);check(x==y,name,'' if x==y else f'before ..{x[max(0,(d or 0)-60):(d or 0)+80]} after ..{y[max(0,(d or 0)-60):(d or 0)+80]}')

_sh=[None]
def shared(p):
    if not _sh[0]:_sh[0]=Game(p);_sh[0].drive(FREE)
    g=_sh[0];g.errs.clear();g.team();g.ribbons(0);g.E("()=>{closePanel();if(room)closeRoom();0}");return g
def opening(p):
    g=Game(p,skip=False);E=g.E
    try:g.pg.wait_for_function('()=>!!film',timeout=20000);n=E('()=>[film.shots.length,Math.round(film.end)]');check(n[0]>5,'morning film plays',n)
    except Exception as e:out('FAIL','morning film plays',g.where())
    g.pg.wait_for_timeout(2500);g.quick();check(g.drive(FREE,lim=60),'film ends and hands over control',g.where());check(E("()=>typeof ccOpen!=='function'||S.hl.hero.name==='Robin'"),'the creator came in between and kept the name')
    x=E("()=>S.x");y=E("()=>S.y");g.pg.keyboard.down('ArrowRight');g.pg.wait_for_timeout(500);g.pg.keyboard.up('ArrowRight');g.pg.keyboard.down('ArrowDown');g.pg.wait_for_timeout(600);g.pg.keyboard.up('ArrowDown');check(E("([x,y])=>S.x!==x||S.y!==y",[x,y]),'player can walk')
    g.drive(FREE,lim=20);E("()=>{if(room)closeRoom();const l=storyB('lab');let y=l.dy+4;while(y>l.dy+1&&!(W.dist[W.I(l.dx,y)]>=0))y--;place(l.dx,y);ambush();0}");ok=g.drive("()=>S.story===2&&mode==='world'",lim=80);check(ok and E("()=>S.party.length===1"),'first battle won, first monster kept',g.where())
    g.clean();reload(g,'save and reload after the opening');g.clean();g.close()

def bonds(p):
    g=shared(p);E=g.E
    if not E("()=>typeof LORE!=='undefined'&&typeof bdScene==='function'"):out('SKIP','bond scenes are not there yet');return
    print('   shape:',E("""()=>{const b=[],W0=new Set(['','mom','dad','tansy','pim','otto','gus','ilse','rook','hob','crust','vale','lead','pal','linnet','first','wren','you',...Object.keys(RIVAL)]),st=(s,w)=>{for(const q of s||[]){if(!Array.isArray(q)||!Array.isArray(q[1])||q[1].some(t=>typeof t!=='string'||!t))b.push(w+' bad step');else if(!W0.has(q[0]))b.push(w+' who '+q[0]);for(const t of q[1]||[])for(const m of String(t).match(/\\{[^}]*\\}/g)||[])if(!['{lead}','{pal}','{lost}','{hearts}'].includes(m))b.push(w+' token '+m)}};
      const ids=new Set();for(const q of LORE.bonds){if(ids.has(q.id))b.push('twice '+q.id);ids.add(q.id);st(q.steps,q.id);if(q.ask){st([q.ask.q],q.id);q.ask.opts.forEach(o=>st(o[1],q.id))}}const F=LORE.finale;for(const k of['reveal','tansy','release'])st(F[k],k);F.tell.forEach((t,i)=>{if(t.opts.length!==3||!(t.right in t.opts))b.push('tell '+i);st(t.after,'tell'+i)});window.shapeBad=b;return[LORE.bonds.length+' scenes',b]}"""))
    check(not E("()=>shapeBad.length"),'the script fits the contract')
    kinds=E("()=>{const m={};for(const b of LORE.bonds){const k=b.who+'/'+b.where;if(!m[k]||b.ask&&!m[k].ask)m[k]=b}return Object.entries(m).map(([k,b])=>[k,b.id,b.at,b.where])}");left=[]
    E("()=>{const o=say;window.said=[];say=(w,l,k,q)=>{for(const t of[].concat(l))said.push(t);return o(w,l,k,q)};0}")
    for k,i,at,wh in kinds:
        if time.time()-T0>LIMIT:break
        g.ribbons(at);E("w=>{if(room)closeRoom();const b=w==='home'?storyB('home'):w==='lab'?storyB('lab'):w==='stadium'?W.buildings.find(b=>b.k==='stadium'):null;if(b){place(b.dx,b.dy+1);room=null;S.bondT=S.steps;enter(b)}else place(W.start.x,W.start.y);0}",wh);g.pg.wait_for_timeout(380);g.drive(FREE,lim=6)
        E("i=>{window.bd=0;bdScene(LORE.bonds.find(b=>b.id===i)).then(()=>bd=1,e=>bd='threw '+e.message);0}",i);g.drive("()=>!!bd",lim=12)
        r=E("i=>[bd,!!(S.bond||{})[i],mode,LORE.bonds.find(b=>b.id===i).gives||0,S.verses||0]",i)
        if r[0]!=1 or not r[1] or r[2]!='world' or r[3] and not(r[4] and r[4].get(r[3])):left.append([k,i,r])
    check(not left,f'one scene of each kind ({len(kinds)})',left or '');raw=E("()=>said.filter(t=>/[{}]|undefined|NaN|\\[object/.test(t)).slice(0,3)");check(not raw,'no raw tokens on screen',raw or '')
    # one reached the way a player reaches it: by walking through the door
    E("()=>{if(room)closeRoom();rib().won={};S.bond={};S.bondT=-99;S.got.momHug=1;S.goals.x=1;const b=storyB('home');place(b.dx,b.dy+1);enter(b);0}");g.pg.wait_for_function("()=>room&&room.b.role==='home'&&mode==='world'",timeout=15000);E("()=>{window.mt=0;momTalk().then(()=>mt=1);0}");g.drive("()=>!!mt",lim=15);n=E("()=>Object.keys(S.bond||{})");check(n,'talking to Mom starts one by itself',n)
    g.drive(FREE,lim=10);g.clean();reload(g,'bonds and verses survive a reload')

def dread_(p):
    g=shared(p);E=g.E
    for d,n in enumerate((3,4,5,6,7)):
        g.ribbons(n);E("()=>{if(room)closeRoom();S.bondT=S.steps+999;0}");fail=[]
        for w,f in(('mom','momTalk'),('dad','dadTalk'),('tansy','labTalk')):
            E("([f,w])=>{Object.assign(S.got,{momHug:1,dadCoins:1,labThanks:1});const b=storyB(w==='tansy'?'lab':'home');if(!room||room.b!==b){place(b.dx,b.dy+1);enter(b)}0}",[f,w]);g.pg.wait_for_timeout(380);g.drive(FREE,lim=8)
            E("f=>{window.mt=0;eval(f)().then(()=>mt=1,e=>mt='threw '+e.message);0}",f);g.drive("()=>!!mt",lim=15)
            if E("()=>mt")!=1:fail.append([w,E("()=>mt"),g.where()])
        # a neighbour outside, with the real key
        E("()=>{if(room)closeRoom();const t=W.towns[0],n=W.npcs.find(n=>n.town===t.id&&!n.act&&!n.q&&!n.trainer&&DIRS.some(([a,b])=>!solidAt(n.x-a,n.y-b)));window.nb_=n;if(n){n.wander=0;const i=DIRS.findIndex(([a,b])=>!solidAt(n.x-a,n.y-b));place(n.x-DIRS[i][0],n.y-DIRS[i][1]);S.dir=i}0}");g.pg.wait_for_timeout(200)
        if E("()=>!!nb_"):
            g.drive(FREE,lim=8);E("()=>{interact();0}");g.pg.wait_for_timeout(120)
            if not g.pg.is_visible('#talk'):fail.append(['neighbour said nothing',g.where()])
            g.drive(FREE,lim=12)
        g.pg.wait_for_timeout(300);check(not fail and E("()=>dread()")==d,f'talk at dread {d}',fail or E("()=>[dread(),(W.gone||[]).length+' gone']"))
    g.clean()

def forms(p):
    g=shared(p);E=g.E
    if not E("()=>typeof monForm==='function'"):out('SKIP','monForm() is not there yet, checking plain models')
    for f in range(4):
        r=E("""f=>{window.FORM_TEST=f;const bad=[];let v=0,n=0;for(let k=0;k<30;k++){const i=Math.floor(k*SP.length/30);let m;try{m=monModel(spawn(SP[i],30,makeRng('q'+k)));for(const t of[.1,.7,1.9])m.userData.tick(t,k%2,1);m.updateMatrixWorld(true);if(!(m.userData.top>0))bad.push(i+' top '+m.userData.top);
          m.traverse(o=>{if(o.matrixWorld.elements.some(q=>!Number.isFinite(q)))bad.push(i+' NaN pose '+(o.name||''));const a=o.geometry&&o.geometry.attributes;if(a){v+=a.position.count;for(const q in a){const z=a[q].array;for(let j=0;j<z.length;j++)if(!Number.isFinite(z[j])){bad.push(i+' NaN '+q);break}}}});
          if(typeof monFace==='function')monFace(spawn(SP[i],30,makeRng('q'+k)));n++;freeModel(m)}catch(e){bad.push(i+' threw '+e.message)}}delete window.FORM_TEST;return{n,v:Math.round(v/30),bad:bad.slice(0,6),count:bad.length}}""",f);check(not r['bad'] and r['n']==30,f'form {f}, 30 species',r)
    if E("()=>typeof monForm==='function'"):
        w=E("()=>{const o=[];const s=[S.rib,S.end,S.made.brutal];const set=n=>{S.rib={...s[0],won:{}};W.towns.slice(0,n).forEach(t=>S.rib.won[t.id]=1)};for(const n of[0,4,5,6,7]){set(n);o.push(monForm())}S.made.brutal=1;o.push(monForm());S.end='hold';o.push(monForm());S.rib=s[0];S.end=s[1];if(!S.end)delete S.end;delete S.made.brutal;return o}");check(w==[0,1,1,2,2,3,0],'form follows the story: ribbons 0,4,5,6,7, brutal, after the good ending',w)
    g.clean()

def ring(p):
    g=shared(p);E=g.E;E("()=>{const b=W.buildings.find(b=>b.town==='b'&&b.k==='stadium');S.bondT=S.steps+999;place(b.dx,b.dy+1);enter(b);0}");g.pg.wait_for_timeout(600);g.drive(FREE,lim=8)
    for i in range(4):
        E("()=>stadiumPanel()");g.pg.wait_for_timeout(200);E("()=>{window.rd=0;0}");E("()=>{const o=document.querySelector('#pbody button.big.coral');o.click();0}");g.pg.wait_for_timeout(300);g.drive("()=>mode==='world'&&!$('sheet').hidden",lim=50)
        if E("()=>ribN()"):break
    check(E("()=>ribN()")==1,'a stadium won round by round',[E("()=>ribN()"),i+1,g.where()]);E("()=>{closePanel();0}");g.clean();reload(g,'ribbon survives a reload')

def league(p,pick,save=None):
    g=Game(p,save=save);E=g.E
    if not save:g.drive(FREE);g.team();g.ribbons(7);E("()=>{S.party[0].scars=2;const v=typeof LORE!=='undefined'&&LORE.verses?{verse1:1,verse3:1}:null;if(v)S.verses=v;0}")
    else:g.drive(FREE,lim=8)
    E("()=>{const b=W.buildings.find(b=>b.k==='league');place(b.dx,b.dy+1);enter(b);rib().lg={n:0,run:{done:4}};window.lr=0;0}");g.pg.wait_for_timeout(700);g.drive(FREE,lim=8);E("()=>{S.party.forEach(c=>c.hp=maxHp(c));leagueRound().then(()=>lr=1,e=>lr='threw '+e.message);0}")
    return g
def bad_(p):
    g=league(p,1);E=g.E;ok=g.drive("()=>mode==='title'",1,150);check(ok,'let it go: film, then the title screen',g.where() if not ok else f'{getattr(g,"films",0)} films skipped');g.clean()
    if ok:
        g.cont();r=E("()=>[S.bad,S.end||0,rib().lg.run,ribN(),S.made.brutal||0]");check(r[0]==1 and not r[1] and r[2] and r[2]['done']==4,'you may try again afterwards',r);reload(g,'save and reload after the bad ending')
    else:g.keep=None
    j=E("()=>localStorage.getItem(KEY)");g.close();return j
def good_(p,save=None):
    g=league(p,0,save);E=g.E;ok=g.drive("()=>S&&S.end==='hold'&&!!lr&&!film",0,190);check(ok and E("()=>lr")==1,'the good ending runs to the end',[E("()=>lr"),g.where()] if not ok or E("()=>lr")!=1 else f'{getattr(g,"films",0)} films skipped')
    r=E("()=>({dread:dread(),scars:S.party.some(c=>c.scars),gone:(W.gone||[]).length,team:S.party.length,brutal:S.made.brutal||0,form:typeof monForm==='function'?monForm():0,omen:S.omen||0})");check(r=={'dread':0,'scars':False,'gone':0,'team':3,'brutal':0,'form':0,'omen':0},'the world is healed and the team is kept',r)
    E("()=>{closePanel();0}");g.pg.wait_for_timeout(300);E("()=>{if(room)closeRoom();0}");g.pg.wait_for_timeout(1200);check(E("()=>isFree()&&!document.querySelector('#film')&&!$('hud').hidden"),'the player has control again',g.where());g.clean();reload(g,'save and reload after the good ending');g.clean('no errors after reload');g.close()

def old(p):
    import os
    J="()=>{for(let i=0;i<8;i++)S.box.push(spawn(SP[i*2],9));if(typeof SLOTS==='undefined')S.box.push(fuse(spawn(SP[2],9),spawn(SP[9],9),live,1).c);S.eggs.push({c:spawn(SP[4],4),steps:3,need:70,label:'x'});S.chips.push(chipOf(BASE_MOVES[5]),chipOf(fuseMoves(chipOf(BASE_MOVES[1]),chipOf(BASE_MOVES[14]),live,1).move));S.react={'Ember+Tide':1};S.coins=777;S.visited.c=1;save(true);return localStorage.getItem(KEY)}"
    base=os.getenv('QA_LEGACY')
    versions=('legacy-353c941','legacy-53bebeb','legacy-691aa92','legacy-cccf2d3','legacy-f3aae00') if base else ('game_v1','game_v2','game_v3','game_v5')
    for name in versions:
        ver=str(Path(base,name).resolve()) if base else name
        if not os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'old',ver)):out('SKIP',ver);continue
        b=launch(p);pg=b.new_page();pg.route('**/three.min.js',R);pg.add_init_script('window.GFX_LOW=1;window.SKIP_INTRO=1');pg.goto(Path(__file__).resolve().parent.joinpath('old',ver,'index.html').as_uri());pg.wait_for_timeout(400);pg.fill('#seed','old-one');pg.click('#btnNew');t=time.time()
        while time.time()-t<25:
            pg.wait_for_timeout(70)
            if pg.is_visible('.pick'):pg.click('.pick >> nth=1')
            elif pg.is_visible('#talk'):pg.click('#talk')
            elif pg.evaluate("()=>!!S&&S.party.length>0"):break
        j=pg.evaluate(J);b.close();g=Game(p,save=j);g.drive(FREE,lim=12)
        r=g.E("()=>[S.party.length,S.box.length>=8,S.eggs.length,S.coins,S.party.concat(S.box).every(c=>c.g.torso&&c.g.type.every(t=>TYPES[t])&&c.mv.every(m=>m.t.every(t=>TYPES[t]))),ribN()>=0,dread()]")
        g.E("()=>{teamPanel();0}");g.pg.wait_for_timeout(250);g.E("()=>{closePanel();0}");check(r[:6]==[1,True,1,777,True,True] and not g.errs,f'{ver} save loads',[r,g.errs[:2]]);g.close()

if __name__=='__main__':
    with sync_playwright() as p:
        keep=[None]
        def B():keep[0]=bad_(p)
        for name,f in(('opening',lambda:opening(p)),('bonds',lambda:bonds(p)),('dread',lambda:dread_(p)),('forms',lambda:forms(p)),('ring',lambda:ring(p)),('bad',B),('good',lambda:good_(p,keep[0])),('old',lambda:old(p))):
            if ONLY and name not in ONLY:continue
            cur[0]=name
            if name=='bad' and _sh[0]:_sh[0].close();_sh[0]=None
            if time.time()-T0>LIMIT:out('SKIP','out of time');continue
            before=sum(counts.values())
            try:
                f()
                if sum(counts.values())==before:out('SKIP','no checks executed')
            except BrowserError as e:out('INFRA','browser error',str(e)[:300])
            except Exception as e:out('FAIL','the test itself stopped',repr(e)[:500])
    print(counts);print(f'{bad} failed, {time.time()-T0:.0f} seconds');sys.exit(min(bad,99))
