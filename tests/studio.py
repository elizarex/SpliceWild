"""The animation studio, by hand: open, change a pose, save, load, use it in a fight, film to clip, video, controller, close.
   python3 tests/studio.py [folder for pictures] [video.mp4]"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:200])
    if not v:bad.append(n)
def main():
  out=sys.argv[1] if len(sys.argv)>1 else ''
  with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;note=lambda:E("()=>document.querySelector('#axNote').textContent")
    E("()=>{S.party=[spawn(SP[20],20,makeRng('st'))];settingsPanel()}");pg.click('#axLaunch');pg.wait_for_timeout(1500);ok('it opens',pg.locator('#axStudio').count()==1,note())
    n=E("()=>document.querySelector('#axClip').options.length");ok('it lists every movement',n>60,n)
    pg.locator('#axTime').evaluate("e=>{e.value=.3;e.oninput()}");pg.locator('#axValue').evaluate("e=>{e.value=-2.5;e.oninput()}");pg.wait_for_timeout(300)
    if out:pg.screenshot(path=out+'/studio.png')
    with pg.expect_download() as d:pg.click('#axExport')
    f='/tmp/st.anim.json';d.value.save_as(f);j=json.load(open(f));ok('a saved clip has the change',any(abs(k[1]+2.5)<.01 for k in j['tracks']['aR']),d.value.suggested_filename)
    pg.click('#axUndo');pg.set_input_files('#axFile',f);pg.wait_for_timeout(600)
    with pg.expect_download() as d:pg.click('#axExport')
    d.value.save_as('/tmp/st2.json');ok('save, load, save is the same',json.load(open('/tmp/st2.json'))==j)
    pg.click('#axApply');ok('use in fights',E("()=>{const o=zeroPose();CLIPS.jab(.3,o,null);return Math.abs(o.aR+2.5)<.02}"),note())
    films=E("()=>axFilmNames()");r=[]
    for n in films:
        pg.select_option('#axClip','film:'+n);t=note()
        if 'is open' not in t:r.append((n,t))
    ok('every film opens as a clip',not r,(len(films),r[:4]))
    kinds=E("()=>Object.keys(CLIPS)");r=[]
    for n in kinds:
        pg.select_option('#axClip',n);t=note()
        if 'is open' not in t:r.append((n,t))
    ok('every movement opens',not r,(len(kinds),r[:4]))
    r=E("()=>{const s=document.querySelector('#axSpecies'),bad=[];for(let i=0;i<SP.length;i+=23){s.value=i;s.onchange();if(!!document.querySelector('#axNote').textContent.match(/rror|nvalid/))bad.push(i)}return bad}");ok('any monster can act',not r,r)
    open('/tmp/bad.json','w').write('{"v":1,"name":"x","len":5,"tracks":{"aR":[["a",1]]}}');pg.set_input_files('#axFile','/tmp/bad.json');pg.wait_for_timeout(300);ok('a broken file says so',note().startswith('Animation:'),note())
    E("()=>{window.GP_TEST=1;PZ.pad={};PZ.now=Array(16).fill(false)}");pg.wait_for_timeout(300);E("()=>{PZ.now[0]=true}");pg.wait_for_timeout(400);ok('controller A plays',E("()=>document.querySelector('#axPlay').textContent")=='Pause')
    E("()=>{PZ.now[0]=false}");pg.wait_for_timeout(200);E("()=>{PZ.now[1]=true}");pg.wait_for_timeout(400);ok('controller B closes',pg.locator('#axStudio').count()==0)
    ok('Options is still there',pg.locator('#axLaunch').count()==1)
    # a clip of your own: a new name, in place of an old move, remembered, and taken out again
    pg.click('#axLaunch');pg.wait_for_timeout(800);j['name']='My punch';j.pop('use',None);open('/tmp/mine.anim.json','w').write(json.dumps(j));pg.set_input_files('#axFile','/tmp/mine.anim.json');pg.wait_for_timeout(300);pg.click('#axApply');ok('it asks what to replace','instead of' in note(),note())
    AT="()=>{const o=zeroPose();CLIPS.cross(.3,o,null);return o.aR}";S0=E(AT);pg.select_option('#axFor','cross');pg.click('#axApply');s=E(AT);ok('it plays as the cross',abs(s+2.5)<.02 and abs(S0+2.5)>.05,(S0,s))
    ok('it is kept','My punch' in E("()=>localStorage.getItem('splicewild-anims')"));pg.reload();pg.wait_for_function("()=>typeof axStudioReady!=='undefined'||typeof axBlenderScript!=='undefined'");pg.wait_for_timeout(1500);ok('and back after a reload',abs(E(AT)+2.5)<.02)
    E("()=>{localStorage.removeItem('splicewild-anims')}")
    ok('no errors',not er,er[:3]);b.close()
  print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
main()
