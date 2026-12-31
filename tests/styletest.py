"""Tailor and HUD: every outfit builds on both builds; walking (pad) and Brawl HUD boxes do not overlap at 720p and 1080p. About 90 s."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from film import *
from playwright.sync_api._generated import Page
_g=Page.goto;Page.goto=lambda s,u,**k:_g(s,u,timeout=150000,wait_until='domcontentloaded')
BOX="""q=>{const L=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.id||e.textContent.trim().slice(0,16),e.getBoundingClientRect()]).filter(a=>a[1].width);
 const hit=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)hit.push(L[i][0]+' x '+L[j][0])}
 for(const e of L){const r=e[1];if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)hit.push(e[0]+' off screen')}return[L.length,hit]}"""
LAB="""()=>[...document.querySelectorAll('#menu button[data-key]')].filter(b=>b.getClientRects().length).map(b=>[b.textContent.trim(),getComputedStyle(b,'::after').position,b.scrollWidth-b.clientWidth]).filter(a=>a[1]!=='static'||a[2]>1)"""
fails=[]
def check(what,ok):
    print(('PASS ' if ok else 'FAIL ')+what,flush=True);ok or fails.append(what)
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate
    n,ids,broke=E("""()=>{const broke=[];for(const o of OF_LIST)for(const base of['slim','round']){try{const m=personModel(hlLook({...hlS().hero,base,fit:o.id+':0:1'}),5);if(!m)broke.push(o.id)}catch(e){broke.push(o.id+' '+e.message)}
      for(const [k,p]of[['t','t'],['a','a'],['f','f'],['h','h'],['s','s'],['b','b'],['k','k']])if(o[k]&&o[k]!=='none'&&!OUTFIT_MESH[p+'_'+o[k]])broke.push(o.id+' lacks '+p+'_'+o[k])}return[OF_LIST.length,new Set(OF_LIST.map(o=>o.id)).size,broke]}""")
    check('%d outfits build on both builds %s'%(n,broke[:4]),n>=58 and ids==n and not broke)
    E("()=>{for(const i of[20,41,7])S.party.push(spawn(SP[i],30,makeRng('z'+i)));mode='world';gpPadUse();hud()}")
    for w,h in((1280,720),(1920,1080)):
        pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(1500)
        c,hit=E(BOX,'#where,#menu button,#mini,#goal,#hkteam,#ix-notes')
        check('walking HUD %d: %d boxes %s'%(w,c,hit[:4]),c>8 and not hit)
        E("()=>gpPadUse()");pg.wait_for_timeout(600);lab=E(LAB);check('pad labels beside the words %d %s'%(w,lab[:3]),not lab)
    E("()=>FT('brawl',20,41)");pg.wait_for_function("()=>!!BW",timeout=90000);pg.wait_for_timeout(2500);E("()=>{bwThink=()=>{};BW.f[1].gg=80}")
    for w,h in((1280,720),(1920,1080)):
        pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(2500)
        E("()=>{htTip('RS ↓ DUCK · ↔ WEAVE')}")
        c,hit=E(BOX,'#plate0,#plate1,#ht .ht-g,#ht .ht-p,#acts')
        check('Brawl HUD %d: %d boxes %s'%(w,c,hit[:4]),c>=5 and not hit)
        pg.screenshot(path="/tmp/brawl%d.png"%w)
    check('old save gets S.ht',E("()=>JSON.stringify(cleanSave(JSON.parse(JSON.stringify({...S,ht:undefined}))).ht)")=='{"n":{}}')
    check('no errors %s'%bad[:3],not bad);b.close()
print('FAILED' if fails else 'ALL PASS',fails)
