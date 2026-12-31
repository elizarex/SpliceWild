"""Six save slots: the old save, new islands, copies, deleting, the account, a damaged save. python3 tests/slots.py [folder]"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
D=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,str(x)[:260],flush=True);v or bad.append(n)
# a pretend account that outlives a reload
CLOUD="""if(window.CLD){const G=()=>JSON.parse(localStorage.CLOUD||'{}');window.claude={use:async k=>k==='db'?{doc:p=>({get:async()=>{await new Promise(r=>setTimeout(r,window.CLD));const d=G()[p];return{exists:!!d,data:()=>d}},set:async v=>{const g=G();g[p]=v;localStorage.CLOUD=JSON.stringify(g)}})}:k==='user'?{id:async()=>'u1'}:null}}"""
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;W=pg.wait_for_timeout;0
    keys=lambda:E("()=>[1,2,3,4,5,6].map(n=>{const s=sltRead(n);return s?s.bad?'bad':s.d.seed+':'+s.d.coins:''})")
    linked=lambda:(pg.wait_for_function("()=>typeof cloudState==='string'&&cloudState==='ok'",timeout=30000),W(300))
    world=lambda:pg.wait_for_function("()=>mode==='world'&&!!S",timeout=60000)
    def title():E("()=>{const d=document.querySelector('dialog.slt');d&&d.querySelector('.slt-x').click();if(S){save(true);$('sheet').hidden=true;toTitle()}}");W(300)
    def begin(seed):
        E("()=>{window.SKIP_INTRO=1}");pg.fill('#seed',seed);pg.click('#btnNew')
        pg.wait_for_function("()=>S&&W&&document.querySelector('.pick')||S&&!$('talk').hidden",timeout=60000)
        for i in range(60):
            if pg.is_visible('.pick'):break
            pg.is_visible('#talk') and pg.click('#talk');W(100)
        pg.click('.pick >> nth=1')
        for i in range(40):
            W(100)
            if not pg.is_visible('#talk'):break
            pg.click('#talk')
    E("()=>{S.coins=111;save(true)}");W(200);ok('the first island is in slot 1, under the old name',json.loads(E("()=>localStorage.getItem('splicewild.save')"))['coins']==111 and keys()[1:]==['']*5,keys())
    E("()=>{const j=localStorage.getItem('splicewild.save');localStorage.clear();localStorage.setItem('splicewild.save',j)}");pg.reload();W(1200);pg.click('#btnContinue');world();ok('a save from before the slots opens with Continue',E("()=>[S.coins,SLOT]")==[111,1])
    title();begin('second');E("()=>{S.coins=222;save(true)}");k=keys();ok('a new island takes the next free slot, slot 1 is untouched',k[0]=='demo:111' and k[1]=='second:222',k)
    pg.wait_for_function("()=>localStorage.getItem('splicewild.pic.2')",timeout=45000);ok('a picture of where you were',E("()=>(localStorage.getItem('splicewild.pic.2')||'').length")>1500)
    E("()=>sltOpen('play')");W(1300);D and pg.screenshot(path=D+'/play.png');pg.click('[data-k=c4]');W(200);k=keys();ok('a copy into an empty slot while playing',k[3]=='second:222' and E('()=>SLOT')==2,k)
    pg.keyboard.press('Escape');W(200);ok('Escape goes back to the island',E("()=>mode")=='world' and pg.locator('dialog.slt').count()==0)
    E("()=>{S.coins=333;save(true)}");k=keys();ok('and only the slot you play in goes on changing',k[1]=='second:333' and k[3]=='second:222' and k[0]=='demo:111',k)
    E("()=>sltOpen('play')");W(500);pg.click('[data-k=c1]');W(150);n=E("()=>SLOT");pg.click('[data-k=c1]');world();ok('switching asks twice, then goes',n==2 and E("()=>[SLOT,S.coins]")==[1,111] and keys()[1]=='second:333')
    title();ok('Continue is the one you played last',E("()=>pending.coins")==111)
    pg.click('#btnSlots');W(1300);D and pg.screenshot(path=D+'/load.png')
    pg.click('[data-k=d4]');W(150);x=keys()[3];pg.click('[data-k=d4]');W(150);k=keys();ok('deleting asks twice',x!='' and k[3]=='' and k[1]!='',k);pg.click('.slt-undo');W(150);ok('and can be taken back',keys()[3]=='second:222')
    pg.click('[data-k=y2]');W(150);pg.click('[data-k=c1]');W(150);x=keys()[0];pg.click('[data-k=c1]');W(150);k=keys();ok('a copy over another one asks twice',x=='demo:111' and k[0]=='second:333',k);pg.click('.slt-undo');W(150);k=keys();ok('the one that was covered comes back in a free slot',k[2]=='demo:111',k)
    pg.keyboard.press('Escape');W(200)
    E("()=>{localStorage.setItem('splicewild.save.5','{half');const s=JSON.parse(localStorage.getItem('splicewild.save.2'));s.seed='six';localStorage.setItem('splicewild.save.6',JSON.stringify(s))}");pg.reload();W(1000)
    pg.click('#btnNew');W(900);ok('all six full: New island asks which one',pg.locator('dialog.slt').count()==1 and keys()[4]=='bad');D and pg.screenshot(path=D+'/new.png')
    before=keys();pg.click('[data-k=c6]');W(150);ok('one press replaces nothing',keys()==before);pg.keyboard.press('Escape');pg.keyboard.press('Escape');W(200);ok('and you can walk away',keys()==before and E("()=>mode")=='title')
    # the account
    E("()=>{const g=JSON.parse(localStorage.getItem('splicewild.save.2')),h=JSON.parse(localStorage.getItem('splicewild.save.3'));localStorage.clear();g.t=5e12;h.t=4e12;h.coins=777;localStorage.CLOUD=JSON.stringify({'data/users/u1/save':{json:JSON.stringify(h),t:h.t},'data/users/u1/save3':{json:JSON.stringify(g),t:g.t}})}");W(700);pg.add_init_script('window.CLD=30;'+CLOUD);pg.reload();linked();k=keys();ok('another computer finds every slot in the account',k==['demo:777','','second:333','','',''],k)
    pg.click('#btnSlots');W(600);pg.click('[data-k=d3]');W(120);pg.click('[data-k=d3]');W(300);pg.keyboard.press('Escape');pg.reload();linked();ok('what you deleted does not come back from the account',keys()[2]=='',keys())
    E("()=>{localStorage.removeItem('splicewild.save')}");W(700);pg.add_init_script('window.CLD=6000;'+CLOUD);pg.reload();W(700);begin('quick');E("()=>{S.coins=5;save(true)}");W(7500);k=keys();ok('quicker than the account: both islands are kept',k[0]=='demo:777' and k[1]=='quick:5' and E("()=>SLOT")==2,k)
    E("()=>{S.coins=6;save(true)}");W(400);c=E("()=>{const g=JSON.parse(localStorage.CLOUD);return[JSON.parse(g['data/users/u1/save'].json).coins,g['data/users/u1/save2']&&JSON.parse(g['data/users/u1/save2'].json).coins]}");ok('and each goes to its own place in the account',c==[777,6],c)
    ok('no errors',not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
