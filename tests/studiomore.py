"""The studio's three new uses, in real fights: a clip for one monster only, an edited scene, a brand new attack.
   python3 tests/studiomore.py"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:300],flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1100,640);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:400]));E=pg.evaluate;note=lambda:E("()=>document.querySelector('#axNote').textContent")
    AT="([n,sp,t])=>{const o=zeroPose(),q=spawn(SP[sp],20,makeRng('z')),r={axSp:sp,axBody:monBuild(q).f.torso,axOptions:{}};CLIPS[n](t,o,r);return +o.aR.toFixed(3)}"
    same=E("()=>{const t=monBuild(spawn(SP[20],20,makeRng('z'))).f.torso;return SP.findIndex((s,i)=>s&&i!==20&&monBuild(spawn(s,20,makeRng('z'))).f.torso===t)}")
    E("()=>{S.party=[spawn(SP[20],24,makeRng('st')),spawn(SP[60],24,makeRng('su'))];S.timing='auto';settingsPanel()}");pg.click('#axLaunch');pg.wait_for_timeout(1500)
    pg.select_option('#axRole','attacker');E("()=>{const s=document.querySelector('#axSpecies');s.value='20';s.onchange()}")
    pg.select_option('#axClip','jab');pg.locator('#axTime').evaluate("e=>{e.value=.3;e.oninput()}");pg.locator('#axValue').evaluate("e=>{e.value=-2.5;e.oninput()}")
    a=E(AT,['jab',20,.3]);o=E(AT,['jab',same,.3]);pg.select_option('#axWho','sp');pg.click('#axApply');a2=E(AT,['jab',20,.3]);o2=E(AT,['jab',same,.3])
    ok('a clip for one monster changes that one',abs(a2-a)>.2,[a,a2,note()]);ok('and nobody else, not even with the same body',o==o2,[o,o2,same])
    pg.select_option('#axClip','jab');pg.locator('#axTime').evaluate("e=>{e.value=.3;e.oninput()}");pg.locator('#axValue').evaluate("e=>{e.value=1.5;e.oninput()}");pg.select_option('#axWho','body');pg.click('#axApply')
    ok('one for the body reaches the others, the closest fit keeps its own',E(AT,['jab',same,.3])!=o and E(AT,['jab',20,.3])==a2,note())
    n=E("()=>[...document.querySelectorAll('#axClip option')].filter(o=>o.value.startsWith('mine:')).map(o=>o.textContent)");ok('both are in the list',len(n)==2,n)
    pg.click('#axMine button >> nth=0');ok('taking one out gives the old one back',E(AT,['jab',same,.3])==o,note())
    # a scene
    films=E("()=>axFilmNames()");sc=[f for f in films if E("f=>(STUNTS[f].tag||[]).includes('throw')&&!STUNTS[f].C",f)][0];pg.select_option('#axClip','film:'+sc);pg.locator('#axTime').evaluate("e=>{e.value=.5;e.oninput()}");pg.locator('#axValue').evaluate("e=>{e.value=-1.9;e.oninput()}");pg.locator('#axLen').evaluate("e=>{e.value=Math.round(e.value*1.25);e.onchange()}")
    ok('a scene offers to take its own place',E("()=>document.querySelector('#axKind').value")=='scene',note());pg.click('#axApply');ok('and is used',E("s=>auScenes.get(s)?.length===1",sc),[sc,note()])
    trio=[f for f in films if E("f=>!!STUNTS[f].C",f)];t3=trio[0] if trio else None
    if t3:pg.select_option('#axClip','film:'+t3);pg.click('#axApply');ok('a scene for three too',E("s=>auScenes.get(s)?.length===1",t3),[t3,note()])
    # every film can stand in for itself
    r=E("""()=>{const bad=[],models={};const m=['attacker','target','helper'];for(const[i,k]of m.entries())models[k]=monModel(spawn(SP[[20,7,60][i]],20,makeRng('ax')));for(const n of axFilmNames())try{const j=axBakeFilm(n,models);j.use={kind:'scene',of:n,who:null};const e=auPut(j),D=STUNTS[e.id],O=STUNTS[n];const h=q=>q.ev.filter(e=>e[1]==='hit'||e[1]==='clash').length;if(Math.abs(D.d-O.d)>.05||h(D)!==h(O)||D.ev.some(e=>!(e[0]>=-1))||[D.A,D.V].some(A=>A.p.some(k=>k.slice(0,4).some(x=>!Number.isFinite(x)))))bad.push([n,D.d,O.d,h(D),h(O)]);auDrop(e.key)}catch(x){bad.push([n,String(x)])}for(const k in models)freeModel(models[k]);return[axFilmNames().length,bad]}""");ok('every scene can be put back into a fight',not r[1],r)
    # an attack
    pg.select_option('#axClip','hook') if E("()=>'hook'in CLIPS") else pg.select_option('#axClip','jab')
    pg.fill('#axName','Toll Booth');pg.locator('#axName').evaluate("e=>e.onchange()");pg.select_option('#axKind','attack');pg.fill('#axAtk','Toll Booth');pg.select_option('#axType','Fire');pg.fill('#axPow','45');pg.select_option('#axFx','burn');pg.select_option('#axStyle','close');pg.click('#axChip')
    ok('a new attack, as a chip',E("()=>S.chips.some(c=>c.n==='Toll Booth'&&c.p===45&&c.t[0]==='Fire'&&c.fx[0][0]==='burn')"),note())
    ok('it says so when the name is missing',(pg.fill('#axAtk',''),pg.click('#axApply'),'name' in note())[2],note());pg.fill('#axAtk','Toll Booth')
    with pg.expect_download() as d:pg.click('#axExport')
    d.value.save_as('/tmp/tb.anim.json');j=json.load(open('/tmp/tb.anim.json'));ok('the file says what it is for',j.get('use',{}).get('n')=='Toll Booth',j.get('use'))
    pg.click('#axClose')
    # the real teaching page
    E("()=>{closePanel();S.party[0].mv.pop();const c=S.chips.find(c=>c.n==='Toll Booth');learn(S.party[0],cloneMove(c))}");ok('it can be learned',E("()=>S.party[0].mv.some(m=>m.n==='Toll Booth')"))
    r=E("()=>{const s=JSON.parse(JSON.stringify(S)),c=typeof cleanSave==='function'?cleanSave(s)||s:s;return c.party[0].mv.find(m=>m.n==='Toll Booth')}");ok('and survives a save',bool(r) and r['p']==45,r)
    # in fights
    E("()=>{window.LOG=[];const o=stStart;stStart=function(id,s,q){const r=o(id,s,q);LOG.push(ST.on?ST.on.D.id:'-');return r}}")
    def fight(mode):
        E("m=>{S.bmode=m;healAll();S.party[0].mv=[S.party[0].mv.find(m=>m.n==='Toll Booth'),...S.party[0].mv.filter(m=>m.n!=='Toll Booth')].slice(0,4);mode='talk';LOG.length=0;window.R=0;const f=spawn(SP[7],30,makeRng('f'));startBattle(S.party,[f],{biome:'meadow'}).then(()=>window.R=1)}",mode);pg.wait_for_function("()=>B&&(BW?BW.t>.4:B.wait)",timeout=60000)
    def end():
        E("()=>{if(BW){BW.cine=null;B.b.over='run';bwEnd('run')}else if(B)B.b.over='run'}")
        for i in range(120):
            if E("()=>R===1||!B"):break
            E("()=>{if(B&&B.wait){const b=[...$('acts').querySelectorAll('button')].find(b=>/Run/.test(b.textContent))||$('acts').querySelector('button:not(:disabled)');b&&b.click()}}");pg.wait_for_timeout(150)
        E("()=>{closePanel();for(let i=0;i<8&&!$('talk').hidden&&talkNext;i++)talkNext()}");pg.wait_for_timeout(500)
    aid=E("()=>auAttacks.get('Toll Booth')[0].id")
    # straight from the fight's own strike function: the menus differ, this is what they all end in
    for mode in('classic','death'):
        fight(mode);r=E("""async()=>{const m=S.party[0].mv[0],t0=performance.now();B.wait=null;const v=await Promise.race([stStrike({side:0,m,res:{},miss:false}),new Promise(q=>setTimeout(()=>q('stuck'),20000))]);return[v,LOG.slice(),!!ST.on,rigOf(0).clip?.n||'',Math.round(performance.now()-t0)]}""");ok(mode+': the new attack plays its own clip',r[0]!='stuck' and r[0] and aid in r[1] and not r[2],r)
        r=E("""async()=>{const m={...mk('Rubble Roll','Earth',60,95,'slam')};LOG.length=0;const v=await Promise.race([stStrike({side:0,m,res:{},miss:false}),new Promise(q=>setTimeout(()=>q('stuck'),20000))]);return[v,LOG.slice()]}""");ok(mode+': other attacks are as they were',aid not in r[1],r);end()
    fight('brawl')
    r=E("""async s=>{const out=[];const wait=async f=>{for(let i=0;i<400&&!f();i++)await new Promise(q=>setTimeout(q,50))};BW.f[1].ai={t:99,plan:[],gt:0,mx:0,mz:0};bwFilm(s,0,{dmg:()=>0});await wait(()=>ST.on);out.push(ST.on&&ST.on.D.id);let nan=0,far=0;const t0=performance.now();while(BW&&ST.on&&performance.now()-t0<25000){for(const q of[0,1]){const f=BW.f[q];if(![f.x,f.y,f.z,f.face].every(Number.isFinite))nan++;if(Math.hypot(f.x,f.z)>30||f.y<-1)far++}await new Promise(q=>setTimeout(q,60))}out.push(nan,far,!!ST.on,BW&&BW.f.map(f=>f.st));return out}""",sc);ok('Brawl: the edited throw plays, and lets go again',str(r[0]).startswith('ax:') and r[1]==0 and r[2]==0 and not r[3] and all(q!='cine' for q in r[4]),r)
    r=E("""async()=>{BW.f[0].x=-1;BW.f[1].x=1;BW.f[0].z=BW.f[1].z=0;for(const f of BW.f){f.st='idle';f.inv=0;f.y=0}const m=S.party[0].mv[0],id=stPick('super',0,m);LOG.length=0;bwFilm(id,0,{m,dmg:()=>0});await new Promise(q=>setTimeout(q,900));const c=rigOf(0).clip?.n;const t0=performance.now();while(BW&&ST.on&&performance.now()-t0<20000)await new Promise(q=>setTimeout(q,60));return[id,LOG.slice(),c,!!ST.on]}""");ok('Brawl: the new attack as a special',r[0]==aid and aid in r[1] and not r[3],r);end()
    # it is kept
    pg.reload();pg.wait_for_function("()=>typeof auAll!=='undefined'&&typeof settingsPanel!=='undefined'");pg.wait_for_timeout(1500);r=E("()=>[...auAll.values()].map(e=>[e.key,e.j.use.kind])");ok('all of it is still there after a reload',len(r)>=3 and any(q[1]=='attack' for q in r),r)
    E("()=>localStorage.removeItem('splicewild-anims')");ok('no errors',not er,er[:4]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
