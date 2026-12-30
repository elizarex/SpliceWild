"""Ribbons and progress: opens from the corner, by key and from the pause, and counts while it is open. python3 tests/progress.py [picture]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:260],flush=True);v or bad.append(n)
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    E("()=>{S.party=[spawn(SP[20],24,makeRng('t'))];rib().won={b:1,c:1};S.visited={a:1,b:1,c:1,e:1};for(let i=0;i<40;i++)S.seen[i]=1;hud()}");pg.wait_for_timeout(900)
    ok('the corner counts ribbons',E("()=>$('pgmenu').textContent")=='2/7',E("()=>$('pgmenu').textContent"))
    r=E("()=>{const r=[...$('menu').children].map(b=>b.getBoundingClientRect()),p=document.querySelector('#place').parentNode.getBoundingClientRect();return[r[0].left,p.right,Math.max(...r.map(q=>q.top))-Math.min(...r.map(q=>q.top))<8?1:2]}");ok('it fits in one row',r[2]==1 and r[0]>r[1],r)
    if len(sys.argv)>1:pg.screenshot(path=sys.argv[1]+'_hud.png')
    pg.keyboard.press('j');pg.wait_for_timeout(700);ok('J opens it',E("()=>$('ptitle').textContent")=='Ribbons and progress')
    if len(sys.argv)>1:pg.screenshot(path=sys.argv[1]+'_page.png');E("()=>{$('pbody').scrollTop=9999}");pg.wait_for_timeout(200);pg.screenshot(path=sys.argv[1]+'_page2.png')
    ok('eight cities',E("()=>document.querySelectorAll('.pg-r').length")==8);ok('two of them won',E("()=>document.querySelectorAll('.pg-r.on').length")==2)
    a=E("()=>[document.querySelector('[data-pg=all]').textContent,document.querySelector('[data-pg-l=seen] .pg-n').textContent]");E("()=>{for(let i=40;i<200;i++)S.seen[i]=1;S.coins+=77}");pg.wait_for_timeout(800);c=E("()=>[document.querySelector('[data-pg=all]').textContent,document.querySelector('[data-pg-l=seen] .pg-n').textContent]");ok('it counts while it is open',a[1]!=c[1],[a,c])
    E("()=>{rib().won.e=1}");pg.wait_for_timeout(1200);ok('a new ribbon appears by itself',E("()=>document.querySelectorAll('.pg-r.on').length")==3 and E("()=>$('pgmenu').textContent")=='3/7')
    pg.keyboard.press('Escape');pg.wait_for_timeout(300);ok('Esc closes it',E("()=>$('sheet').hidden"));E("()=>skPause()");pg.wait_for_timeout(500);ok('it is in the pause menu',E("()=>[...document.querySelectorAll('#wpause button')].some(b=>/Ribbons/.test(b.textContent))"))
    E("()=>{const b=[...document.querySelectorAll('#wpause button')].find(b=>/Ribbons/.test(b.textContent));b.click()}");pg.wait_for_timeout(600);ok('and opens from there',E("()=>$('ptitle').textContent")=='Ribbons and progress' and not E("()=>$('sheet').hidden"))
    E("()=>{closePanel();for(const q of CITIES)rib().won[q]=1;rib().lg.n=1;pgPanel()}");ok('all of it works at the end too',E("()=>/Champion/.test($('pbody').textContent)"));E("()=>{closePanel();CT.enter('e');pgPanel()}");pg.wait_for_timeout(300);ok('and inside a city',E("()=>document.querySelectorAll('.pg-r').length")==8)
    ok('no errors',not er,er[:3]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
