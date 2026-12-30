"""The night before (js/nightform.js): New island, film, creator, film, the morning.  python3 tests/nightform.py [picture folder]
ccOpen is replaced by a stand-in here, so this passes with and without the real creator."""
import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cbase import *
OUT=sys.argv[1] if len(sys.argv)>1 else None;bad=0
def check(ok,what,x=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',what,x,flush=True)
FAKE="()=>{window.CC=0;window.LOG=[];ccOpen=window.ccOpen=async()=>{CC++;LOG.push('creator '+mode+' '+!!film);await wait(200);if(window.CCBAD)throw Error('creator broke');S.hl=S.hl||{};S.hl.hero={hair:'#c8a040',hat:0};hlDress()};const o=morning;morning=n=>{LOG.push('morning '+S.hl?.hero?.hair);return o(n)}}"
ST="()=>[mode,film?film.shots.length:0,film?film.shots[Math.max(0,film.i)].say||'':'',LOG.join(','),room&&room.b.role]"
def run(p,name,intro=0,still=False,esc=True,broke=False,creator=True):
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':1280,'height':720},**({'reduced_motion':'reduce'} if still else {}));pg=c.new_page();er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200]));pg.route('**/three.min.js',R);pg.route('**fonts.g*/**',lambda r:r.abort())
    pg.add_init_script('window.GFX_LOW=1;window.SKIP_INTRO=%d'%intro);pg.goto('file://'+ROOT+'/index.html');pg.wait_for_timeout(900);pg.evaluate(FAKE)
    if not creator:pg.evaluate("()=>{ccOpen=undefined}")
    if broke:pg.evaluate("()=>{window.CCBAD=1}")
    pg.fill('#seed','demo');pg.click('#btnNew');t=time.time();said=[];n=0
    while time.time()-t<150:
        s=pg.evaluate(ST)
        if s[2] and s[2] not in said:
            said.append(s[2])
            if OUT and not esc:pg.wait_for_timeout(1500);n+=1;pg.screenshot(path=f'{OUT}/night{n:02d}.png')
        if s[1] and esc:pg.keyboard.press('Escape')
        if s[0]=='world' and not s[1] and s[4]!='lab' and time.time()-t>4:break
        if intro and s[0] in('talk',) and not s[1]:break
        pg.wait_for_timeout(120)
    s=pg.evaluate(ST);pg.wait_for_timeout(400);h=pg.evaluate("()=>[$('hud').hidden,!!document.getElementById('film'),S.x,S.y,S.coins,S.party.length,CC]");b.close();return s,h,said,er,time.time()-t
with sync_playwright() as p:
    s,h,said,er,d=run(p,'skip');check(s[0]=='world' and s[4]=='home' and not h[0] and not h[1],'skipped with Esc: you stand in the bedroom',[s,h,round(d)]);check('creator talk false,morning #c8a040' in s[3],'film, creator once, then the morning in your new look',s[3]);check(h[4]==250 and h[5]==0,'no coins and no monster given');check(not er or all('AudioContext' in e for e in er),'no errors',er[:2])
    s,h,said,er,d=run(p,'watch',esc=False);check(s[4]=='home' and len(said)>=12,'watched to the end',[len(said),round(d)]);check(all(len(q)<84 for q in said),'every line is short',[q for q in said if len(q)>=84])
    s,h,said,er,d=run(p,'still',still=True);check(s[4]=='home' and not er,'reduced motion',er[:2])
    s,h,said,er,d=run(p,'broke',broke=True);check(s[4]=='home','a broken creator does not lock the game',s)
    s,h,said,er,d=run(p,'none',creator=False);check(s[4]=='home' and h[6]==0 and not er,'without a creator',er[:2])
    s,h,said,er,d=run(p,'intro',intro=1);check(h[6]==0,'SKIP_INTRO skips all of it',s)
print(bad,'failed');sys.exit(bad)
