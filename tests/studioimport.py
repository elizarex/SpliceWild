"""One punch, three ways in: .fbx, .glb and .blend through the converter must agree. python3 tests/studioimport.py folder_with_punch.* [folder for pictures]"""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from cbase import *
D=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else '';bad=[]
def ok(n,v,x=''):
    print('PASS' if v else 'FAIL',n,str(x)[:300]);v or bad.append(n)
at=lambda tr,k,t:next((a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]) for a,b in zip(tr[k],tr[k][1:]) if a[0]<=t<=b[0]),0) if k in tr else 0
with sync_playwright() as p:
    b,pg=start(p,1280,720);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    pg.route('**/three@0.128.0/examples/js/**',lambda r:r.fulfill(path=H+'/node_modules/three/examples/js/'+r.request.url.split('/examples/js/')[1],content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
    E("()=>{S.party=[spawn(SP[20],20,makeRng('st'))];settingsPanel()}");pg.click('#axLaunch');pg.wait_for_timeout(1200);J={}
    for f in('punch.fbx','punch.glb','punch.smd','punch.anim.json'):
        if not os.path.exists(D+'/'+f):print('SKIP',f);continue
        pg.set_input_files('#axFile',D+'/'+f);pg.wait_for_timeout(2500);n=E("()=>document.querySelector('#axNote').textContent")
        with pg.expect_download() as d:pg.click('#axExport')
        d.value.save_as('/tmp/imp.json');j=J[f]=json.load(open('/tmp/imp.json'));t=j['tracks'];c={k:round(at(t,k,.5),2) for k in('rx','aR','aL','eR','eL','lA','lB','kB','oL','oR','ry')};keys=sum(map(len,t.values()))
        ok(f+' punches',c['aR']<-1.6 and c['eR']<.2 and c['rx']>.2 and abs(c['oL'])<.1 and abs(at(t,'aL',0))<.1 and at(t,'eL',.5)>1.4 and c['lB']<-.6,(n,j['len'],keys,c))
        if out:
            for u in(0,.5):pg.locator('#axTime').evaluate("(e,u)=>{e.value=u;e.oninput()}",u);pg.wait_for_timeout(300);pg.screenshot(path=f'{out}/imp_{f}_{int(u*10)}.png')
    if 'punch.anim.json' in J:
        A=J['punch.anim.json']['tracks'];w=max((abs(at(J[f]['tracks'],k,u)-at(A,k,u)),f,k,u) for f in J for k in('rx','ry','rz','aR','aL','eR','eL','oR','oL','lA','lB','kA','kB','hx') for u in(.02,.25,.5,.75,.98));ok('all of them agree',w[0]<.2,w)
    s=E("()=>axBlenderScript()");open('/tmp/splicewild_blender.py','w').write(s);ok('the Blender script stands alone','RIG = json.loads(' in s and 'handL' in s)
    pg.set_input_files('#axFile',{'name':'scene.blend','mimeType':'application/octet-stream','buffer':b'BLENDER'});pg.wait_for_timeout(300);ok('a .blend gets an explanation','script' in E("()=>document.querySelector('#axNote').textContent"))
    ok('no errors',not er,er[:2]);b.close()
print('ALL GOOD' if not bad else bad);sys.exit(bool(bad))
